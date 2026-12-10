import json
import os
import sys
import numpy as np
import pandas as pd

BACKEND_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.dirname(BACKEND_DIR)
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

from src.data_loader import DataLoader
from src.feature_engineering import enrich_dataset, ML_FEATURE_COLUMNS
from src.preprocessing import PreprocessingStudio
from src.model import ModelTrainer


def build_snapshot() -> dict:
    loader = DataLoader()
    df, _ = loader.load()
    if df.empty:
        raise RuntimeError("Dataset tidak ditemukan atau kosong.")
    loader.parse_columns()
    enriched, meta = enrich_dataset(loader.df)

    # Overview stats
    total_products = int(len(enriched))
    total_sold = int(enriched["Terjual"].sum())
    avg_price = float(enriched["Harga"].mean())
    median_price = float(enriched["Harga"].median())
    min_price = float(enriched["Harga"].min())
    max_price = float(enriched["Harga"].max())
    class_dist = enriched["kelas_kelarisan"].value_counts().to_dict()

    # Brand aggregations
    brand_grp = (
        enriched.groupby("Brand")
        .agg(
            count=("Nama_Produk", "count"),
            total_sold=("Terjual", "sum"),
            avg_sold=("Terjual", "mean"),
            avg_price=("Harga", "mean"),
            median_price=("Harga", "median"),
            high_tier_pct=("kelas_kelarisan", lambda s: float((s == "Tinggi").mean() * 100)),
        )
        .reset_index()
        .sort_values("total_sold", ascending=False)
    )
    brands = [
        {
            "name": row["Brand"],
            "count": int(row["count"]),
            "total_sold": int(row["total_sold"]),
            "avg_sold": round(float(row["avg_sold"]), 1),
            "avg_price": int(round(row["avg_price"])),
            "median_price": int(round(row["median_price"])),
            "high_tier_pct": round(float(row["high_tier_pct"]), 1),
        }
        for _, row in brand_grp.iterrows()
    ]

    # Ingredient aggregations
    ing_grp = (
        enriched.groupby("Kandungan_Utama")
        .agg(
            count=("Nama_Produk", "count"),
            total_sold=("Terjual", "sum"),
            avg_sold=("Terjual", "mean"),
            avg_price=("Harga", "mean"),
            high_tier_pct=("kelas_kelarisan", lambda s: float((s == "Tinggi").mean() * 100)),
        )
        .reset_index()
        .sort_values("total_sold", ascending=False)
    )
    ingredients = [
        {
            "name": row["Kandungan_Utama"],
            "count": int(row["count"]),
            "total_sold": int(row["total_sold"]),
            "avg_sold": round(float(row["avg_sold"]), 1),
            "avg_price": int(round(row["avg_price"])),
            "high_tier_pct": round(float(row["high_tier_pct"]), 1),
        }
        for _, row in ing_grp.iterrows()
    ]

    # Skin concern aggregations
    skin_grp = (
        enriched.groupby("Target_Kulit")
        .agg(
            count=("Nama_Produk", "count"),
            total_sold=("Terjual", "sum"),
            avg_price=("Harga", "mean"),
        )
        .reset_index()
        .sort_values("total_sold", ascending=False)
    )
    skin_concerns = [
        {
            "name": row["Target_Kulit"],
            "count": int(row["count"]),
            "total_sold": int(row["total_sold"]),
            "avg_price": int(round(row["avg_price"])),
        }
        for _, row in skin_grp.iterrows()
    ]

    # Region aggregations
    reg_grp = (
        enriched.groupby("Wilayah")
        .agg(
            count=("Nama_Produk", "count"),
            total_sold=("Terjual", "sum"),
            avg_price=("Harga", "mean"),
        )
        .reset_index()
        .sort_values("count", ascending=False)
    )
    regions = [
        {
            "name": row["Wilayah"],
            "count": int(row["count"]),
            "total_sold": int(row["total_sold"]),
            "avg_price": int(round(row["avg_price"])),
        }
        for _, row in reg_grp.iterrows()
    ]

    # Price buckets
    bins = [0, 25000, 40000, 60000, 90000, 150000, 10_000_000]
    labels = ["< 25rb", "25rb-40rb", "40rb-60rb", "60rb-90rb", "90rb-150rb", "> 150rb"]
    enriched["price_bucket"] = pd.cut(enriched["Harga"], bins=bins, labels=labels, include_lowest=True)
    pb_grp = (
        enriched.groupby("price_bucket", observed=False)
        .agg(
            count=("Nama_Produk", "count"),
            avg_sold=("Terjual", "mean"),
            high_tier_count=("kelas_kelarisan", lambda s: int((s == "Tinggi").sum())),
        )
        .reset_index()
    )
    price_buckets = [
        {
            "range": str(row["price_bucket"]),
            "count": int(row["count"]),
            "avg_sold": round(float(row["avg_sold"] if pd.notna(row["avg_sold"]) else 0), 1),
            "high_tier_count": int(row["high_tier_count"]),
        }
        for _, row in pb_grp.iterrows()
    ]

    # Train RF vs SVM on real ML features
    ml_df = enriched[ML_FEATURE_COLUMNS + ["kelas_kelarisan"]].copy()
    prep = PreprocessingStudio()
    prep_res = prep.prepare_data(ml_df, target_column="kelas_kelarisan", test_size=0.2, random_state=42, scale_for_svm=True)
    trainer = ModelTrainer()
    comparison = trainer.train_both(
        prep.X_train_scaled,
        prep.y_train,
        prep.X_test_scaled,
        prep.y_test,
        use_smote=True,
        fast_mode=True,
    )

    class_labels = prep_res["encoders"]["kelas_kelarisan"]
    rf_raw = comparison["random_forest"]
    svm_raw = comparison["svm"]

    def clean_metrics(m: dict) -> dict:
        return {
            "model_name": m.get("model_name"),
            "accuracy": round(float(m.get("accuracy", 0)), 4),
            "precision_macro": round(float(m.get("precision_macro", 0)), 4),
            "recall_macro": round(float(m.get("recall_macro", 0)), 4),
            "f1_macro": round(float(m.get("f1_macro", 0)), 4),
            "roc_auc": round(float(m.get("roc_auc", 0) or 0), 4),
            "cv_mean": round(float(m.get("cv_mean", 0)), 4),
            "cv_std": round(float(m.get("cv_std", 0)), 4),
            "training_time": round(float(m.get("training_time", 0)), 2),
            "confusion_matrix": m.get("confusion_matrix", []),
            "best_params": {str(k): (v if v is not None else "None") for k, v in (m.get("best_params") or {}).items()},
        }

    rf_importances = rf_raw.get("feature_importance") or []
    feature_importance = sorted(
        [
            {"feature": col, "importance": round(float(val), 4)}
            for col, val in zip(prep.feature_columns, rf_importances)
        ],
        key=lambda x: x["importance"],
        reverse=True,
    )

    # Compact products list (all rows, sorted by Terjual desc)
    sorted_df = enriched.sort_values("Terjual", ascending=False).reset_index(drop=True)
    products = [
        {
            "id": int(idx + 1),
            "name": str(row["Nama_Produk"]),
            "brand": str(row["Brand"]),
            "price": int(round(float(row["Harga"]))),
            "sold": int(row["Terjual"]),
            "tier": str(row["kelas_kelarisan"]),
            "ingredient": str(row["Kandungan_Utama"]),
            "skin": str(row["Target_Kulit"]),
            "region": str(row["Wilayah"]),
            "location": str(row["Lokasi"]),
            "volume": int(round(float(row["Volume_ml"]))),
            "official": bool(row["Is_Official_Store"]),
            "bundle": bool(row["Is_Bundle"]),
            "promo": bool(row["Has_Promo_Tag"]),
        }
        for idx, row in sorted_df.iterrows()
    ]

    snapshot = {
        "overview": {
            "total_products": total_products,
            "total_sold": total_sold,
            "avg_price": int(round(avg_price)),
            "median_price": int(round(median_price)),
            "min_price": int(round(min_price)),
            "max_price": int(round(max_price)),
            "unique_brands": int(enriched["Brand"].nunique()),
            "unique_locations": int(enriched["Lokasi"].nunique()),
            "class_distribution": {k: int(v) for k, v in class_dist.items()},
            "thresholds": {"low": meta["low_thresh"], "high": meta["high_thresh"]},
            "train_samples": int(len(prep.X_train)),
            "test_samples": int(len(prep.X_test)),
        },
        "brands": brands,
        "ingredients": ingredients,
        "skin_concerns": skin_concerns,
        "regions": regions,
        "price_buckets": price_buckets,
        "models": {
            "winner": comparison.get("winner"),
            "winner_name": comparison.get("winner_name"),
            "class_labels": class_labels,
            "random_forest": clean_metrics(rf_raw),
            "svm": clean_metrics(svm_raw),
            "feature_importance": feature_importance,
        },
        "products": products,
    }
    return snapshot


if __name__ == "__main__":
    snap = build_snapshot()
    out_path = os.path.join(PROJECT_ROOT, "frontend", "public", "data", "snapshot.json")
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(snap, f, ensure_ascii=False)
    size_kb = os.path.getsize(out_path) / 1024
    print(f"Snapshot written to {out_path} ({size_kb:.1f} KB)")
    print("RF Accuracy:", snap["models"]["random_forest"]["accuracy"], "F1:", snap["models"]["random_forest"]["f1_macro"])
    print("SVM Accuracy:", snap["models"]["svm"]["accuracy"], "F1:", snap["models"]["svm"]["f1_macro"])
    print("Winner:", snap["models"]["winner_name"])
