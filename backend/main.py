import json
import os
import sys
from typing import Dict, Any, Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
import pandas as pd

BACKEND_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.dirname(BACKEND_DIR)
sys.path.insert(0, BACKEND_DIR)

from src.data_loader import DataLoader
from src.feature_engineering import enrich_dataset, ML_FEATURE_COLUMNS
from src.preprocessing import PreprocessingStudio
from src.model import ModelTrainer
from src.explain import Explainer
from src.chatbot import Chatbot
from src.utils import log_step

load_dotenv()

app = FastAPI(title="FaceWash Lazada ML API", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

data_loader = DataLoader()
preprocessor = PreprocessingStudio()
model_trainer = ModelTrainer()
explainer = None
chatbot = Chatbot()
enriched_df: Optional[pd.DataFrame] = None


class TrainRequest(BaseModel):
    target_column: str = "kelas_kelarisan"
    test_size: float = 0.2
    random_state: int = 42
    use_smote: bool = True
    fast_mode: bool = True


class PredictRequest(BaseModel):
    model_name: str = "random_forest"
    features: Dict[str, Any]


class ChatRequest(BaseModel):
    message: str


@app.on_event("startup")
async def startup():
    global enriched_df
    df, _ = data_loader.load()
    if not df.empty:
        data_loader.parse_columns()
        enriched_df, _ = enrich_dataset(data_loader.df)
        ml_df = enriched_df[ML_FEATURE_COLUMNS + ["kelas_kelarisan"]].copy()
        preprocessor.prepare_data(ml_df, target_column="kelas_kelarisan", test_size=0.2, random_state=42, scale_for_svm=True)
        chatbot.set_context(data_stats=data_loader.get_statistics())
    log_step("Backend startup complete")


@app.get("/health")
async def health():
    return {
        "status": "ok",
        "rows": int(len(enriched_df)) if enriched_df is not None else 0,
        "models_loaded": list(model_trainer.models.keys()),
    }


@app.get("/api/snapshot")
async def get_snapshot():
    snap_path = os.path.join(PROJECT_ROOT, "frontend", "public", "data", "snapshot.json")
    if os.path.exists(snap_path):
        with open(snap_path, "r", encoding="utf-8") as f:
            return json.load(f)
    raise HTTPException(status_code=404, detail="Snapshot belum digenerate.")


@app.post("/train")
async def train_models(request: TrainRequest):
    global explainer
    if enriched_df is None or enriched_df.empty:
        raise HTTPException(status_code=400, detail="Dataset belum dimuat")
    ml_df = enriched_df[ML_FEATURE_COLUMNS + [request.target_column]].copy()
    prep_res = preprocessor.prepare_data(
        ml_df,
        target_column=request.target_column,
        test_size=request.test_size,
        random_state=request.random_state,
        scale_for_svm=True,
    )
    comparison = model_trainer.train_both(
        preprocessor.X_train_scaled,
        preprocessor.y_train,
        preprocessor.X_test_scaled,
        preprocessor.y_test,
        use_smote=request.use_smote,
        fast_mode=request.fast_mode,
    )
    chatbot.set_context(
        model_results=comparison,
        data_stats=data_loader.get_statistics(),
    )
    if model_trainer.best_model:
        explainer = Explainer(model_trainer.best_model, preprocessor.feature_columns)
        explainer.build_explainer(preprocessor.X_train_scaled)

    def sanitize(m: dict) -> dict:
        return {k: v for k, v in m.items() if k != "model_object"}

    return {
        "winner": comparison.get("winner"),
        "winner_name": comparison.get("winner_name"),
        "class_labels": prep_res["encoders"]["kelas_kelarisan"],
        "random_forest": sanitize(comparison["random_forest"]),
        "svm": sanitize(comparison["svm"]),
    }


@app.post("/predict")
async def predict(request: PredictRequest):
    if request.model_name not in model_trainer.models:
        raise HTTPException(status_code=400, detail=f"Model {request.model_name} belum dilatih di sesi ini")
    row = dict(request.features)
    for col, encoder in preprocessor.encoders.items():
        if col == "kelas_kelarisan":
            continue
        if col in row:
            val = str(row[col])
            row[col] = int(encoder.transform([val])[0]) if val in encoder.classes_ else 0
    X = pd.DataFrame([row])
    for col in preprocessor.feature_columns:
        if col not in X.columns:
            X[col] = 0
    X = X[preprocessor.feature_columns]
    X_scaled = pd.DataFrame(preprocessor.scaler.transform(X), columns=preprocessor.feature_columns)
    pred, proba = model_trainer.predict(request.model_name, X_scaled)
    labels = preprocessor.encoders["kelas_kelarisan"].classes_.tolist()
    pred_idx = int(pred[0])
    return {
        "prediction": labels[pred_idx] if pred_idx < len(labels) else str(pred_idx),
        "probabilities": {labels[i]: round(float(proba[0][i]), 4) for i in range(len(labels))},
        "model": request.model_name,
    }


@app.post("/chat")
async def chat(request: ChatRequest):
    response = chatbot.get_response(request.message)
    return {"response": response}


@app.get("/models/status")
async def get_models_status():
    return {
        "random_forest_trained": "random_forest" in model_trainer.models,
        "svm_trained": "svm" in model_trainer.models,
        "best_model": model_trainer.best_model_name,
    }


if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("BACKEND_PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)
