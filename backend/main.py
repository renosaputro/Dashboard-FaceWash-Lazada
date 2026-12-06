import os
import sys
from typing import Dict, Any, Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
import pandas as pd

sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'src'))

from src.data_loader import DataLoader
from src.preprocessing import PreprocessingStudio
from src.model import ModelTrainer
from src.explain import Explainer
from src.chatbot import Chatbot
from src.utils import log_step, logger

load_dotenv()

app = FastAPI(title="Face Wash Lazada ML API", version="1.0.0")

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


class TrainRequest(BaseModel):
    target_column: str = "kelas_kelarisan"
    test_size: float = 0.2
    random_state: int = 42
    use_smote: bool = True
    rf_param_grid: Optional[Dict] = None
    svm_param_grid: Optional[Dict] = None


class PredictRequest(BaseModel):
    model_name: str = "random_forest"
    features: Dict[str, Any]


class ChatRequest(BaseModel):
    message: str


@app.on_event("startup")
async def startup():
    global data_loader
    df, log = data_loader.load()
    if not df.empty:
        data_loader.parse_columns()
    log_step("Backend startup complete")


@app.post("/preprocess")
async def preprocess_data(request: TrainRequest):
    df, _ = data_loader.load()
    if df.empty:
        raise HTTPException(status_code=400, detail="No data loaded")
    data_loader.parse_columns()
    result = preprocessor.prepare_data(
        df,
        target_column=request.target_column,
        test_size=request.test_size,
        random_state=request.random_state,
        scale_for_svm=True
    )
    return result


@app.post("/train")
async def train_models(request: TrainRequest):
    if preprocessor.X_train is None:
        raise HTTPException(status_code=400, detail="Data not preprocessed yet")
    comparison = model_trainer.train_both(
        preprocessor.X_train_scaled,
        preprocessor.y_train,
        preprocessor.X_test_scaled,
        preprocessor.y_test,
        use_smote=request.use_smote
    )
    global chatbot, explainer
    chatbot.set_context(
        model_results=comparison,
        data_stats=data_loader.get_statistics(),
    )
    best_model = model_trainer.best_model
    if best_model:
        explainer = Explainer(best_model, preprocessor.feature_columns)
        explainer.build_explainer(preprocessor.X_train_scaled)
    return comparison


@app.get("/metrics")
async def get_metrics():
    if not model_trainer.results:
        raise HTTPException(status_code=400, detail="Models not trained yet")
    return model_trainer.results


@app.get("/metrics/compare")
async def compare_models():
    if not model_trainer.results:
        raise HTTPException(status_code=400, detail="Models not trained yet")
    rf = model_trainer.results.get('random_forest', {})
    svm = model_trainer.results.get('svm', {})
    winner = model_trainer.best_model_name or 'none'
    return {
        "random_forest": {k: v for k, v in rf.items() if k != 'model_object'},
        "svm": {k: v for k, v in svm.items() if k != 'model_object'},
        "winner": winner,
    }


@app.get("/explain/feature-importance")
async def get_feature_importance():
    if not model_trainer.models:
        raise HTTPException(status_code=400, detail="Models not trained yet")
    rf_importance = model_trainer.get_feature_importance(
        'random_forest', preprocessor.feature_columns
    )
    return {
        "random_forest": rf_importance,
        "svm": None,
    }


@app.get("/explain/shap")
async def get_shap_values():
    if explainer is None:
        raise HTTPException(status_code=400, detail="Explainer not initialized")
    result = explainer.compute_shap_values(preprocessor.X_test_scaled)
    return result


@app.post("/predict")
async def predict(request: PredictRequest):
    if request.model_name not in model_trainer.models:
        raise HTTPException(status_code=400, detail=f"Model {request.model_name} not found")
    X = pd.DataFrame([request.features])
    for col in preprocessor.feature_columns:
        if col not in X.columns:
            X[col] = 0
    X = X[preprocessor.feature_columns]
    if request.model_name == 'svm':
        X = preprocessor.scaler.transform(X)
        X = pd.DataFrame(X, columns=preprocessor.feature_columns)
    pred, proba = model_trainer.predict(request.model_name, X)
    return {
        "prediction": int(pred[0]),
        "probabilities": proba[0].tolist(),
        "model": request.model_name,
    }


@app.post("/chat")
async def chat(request: ChatRequest):
    response = chatbot.get_response(request.message)
    return {"response": response}


@app.get("/chat/context")
async def get_chat_context():
    return {
        "model_results": chatbot.model_results,
        "data_stats": chatbot.data_stats,
        "feature_importance": chatbot.feature_importance,
        "quick_questions": chatbot.get_quick_questions(),
    }


@app.get("/models/status")
async def get_models_status():
    return {
        "random_forest_trained": 'random_forest' in model_trainer.models,
        "svm_trained": 'svm' in model_trainer.models,
        "best_model": model_trainer.best_model_name,
    }


if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("BACKEND_PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)