import numpy as np
import pandas as pd
import shap
from typing import Dict, Any, List, Optional
from .utils import log_step, logger


class Explainer:
    """SHAP and feature importance explanations"""

    def __init__(self, model, feature_names: List[str]):
        self.model = model
        self.feature_names = feature_names
        self.explainer = None
        self.shap_values = None

    def build_explainer(self, X_background: pd.DataFrame) -> Dict[str, Any]:
        """Build SHAP explainer"""
        try:
            log_step("Building SHAP explainer...")
            if hasattr(self.model, 'feature_importances_'):
                # Tree-based model - use TreeExplainer
                self.explainer = shap.TreeExplainer(self.model)
            else:
                # Use KernelExplainer for other models
                self.explainer = shap.KernelExplainer(
                    self.model.predict_proba, X_background.sample(min(100, len(X_background)))
                )
            log_step("SHAP explainer built successfully")
            return {"status": "success", "explainer_type": type(self.explainer).__name__}
        except Exception as e:
            log_step(f"SHAP explainer failed: {e}")
            return {"status": "error", "message": str(e)}

    def compute_shap_values(self, X: pd.DataFrame) -> Dict[str, Any]:
        """Compute SHAP values for given data"""
        if self.explainer is None:
            return {"status": "error", "message": "Explainer not built"}
        try:
            log_step("Computing SHAP values...")
            X_sample = X.sample(min(150, len(X)), random_state=42) if len(X) > 150 else X
            self.shap_values = self.explainer.shap_values(X_sample)
            # For multi-class, shap_values can be a list of arrays or a 3D array
            if isinstance(self.shap_values, list):
                mean_abs = np.mean([np.abs(sv).mean(axis=0) for sv in self.shap_values], axis=0)
            elif getattr(self.shap_values, 'ndim', 2) == 3:
                mean_abs = np.abs(self.shap_values).mean(axis=(0, 2))
            else:
                mean_abs = np.abs(self.shap_values).mean(axis=0)
            feature_importance = [
                {"feature": name, "importance": float(imp)}
                for name, imp in zip(self.feature_names, mean_abs)
            ]
            feature_importance.sort(key=lambda x: x['importance'], reverse=True)
            log_step(f"SHAP values computed for {len(X_sample)} samples")
            return {
                "status": "success",
                "feature_importance": feature_importance,
                "shap_values": self.shap_values.tolist() if not isinstance(self.shap_values, list) else [sv.tolist() for sv in self.shap_values],
            }
        except Exception as e:
            log_step(f"SHAP computation failed: {e}")
            return {"status": "error", "message": str(e)}

    def get_feature_importance_from_model(self) -> Optional[List[Dict[str, Any]]]:
        """Get built-in feature importance from model"""
        if hasattr(self.model, 'feature_importances_'):
            importances = self.model.feature_importances_
            feature_importance = [
                {"feature": name, "importance": float(imp)}
                for name, imp in zip(self.feature_names, importances)
            ]
            feature_importance.sort(key=lambda x: x['importance'], reverse=True)
            return feature_importance
        return None

    def get_permutation_importance(self, X: pd.DataFrame, y: pd.Series,
                                   n_repeats: int = 10) -> List[Dict[str, Any]]:
        """Compute permutation importance"""
        from sklearn.inspection import permutation_importance
        try:
            log_step("Computing permutation importance...")
            result = permutation_importance(
                self.model, X, y, n_repeats=n_repeats,
                random_state=42, n_jobs=-1
            )
            importance = [
                {"feature": name, "importance": float(imp), "std": float(std)}
                for name, imp, std in zip(
                    self.feature_names, result.importances_mean, result.importances_std
                )
            ]
            importance.sort(key=lambda x: x['importance'], reverse=True)
            log_step("Permutation importance computed")
            return importance
        except Exception as e:
            log_step(f"Permutation importance failed: {e}")
            return []