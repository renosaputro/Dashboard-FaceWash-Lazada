import time
import joblib
import os
import numpy as np
import pandas as pd
from typing import Dict, Any, Tuple, Optional
from sklearn.ensemble import RandomForestClassifier # type: ignore
from sklearn.svm import SVC
from sklearn.model_selection import GridSearchCV, cross_val_score, StratifiedKFold
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score,
    confusion_matrix, classification_report, roc_auc_score, roc_curve
)
from imblearn.over_sampling import SMOTE
from .utils import log_step, logger


class ModelTrainer:
    def __init__(self, model_dir: str = None, random_state: int = 42):
        if model_dir is None:
            backend_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
            project_root = os.path.dirname(backend_dir)
            self.model_dir = os.path.join(project_root, 'models')
        else:
            self.model_dir = model_dir
        os.makedirs(self.model_dir, exist_ok=True)
        self.random_state = random_state
        self.models = {}
        self.results = {}
        self.best_model = None
        self.best_model_name = None

    def get_rf_param_grid(self, fast_mode: bool = False) -> Dict[str, list]:
        if fast_mode:
            return {
                'n_estimators': [80],
                'max_depth': [12, None],
                'min_samples_split': [2, 5],
            }
        return {
            'n_estimators': [100, 200],
            'max_depth': [10, 20, None],
            'min_samples_split': [2, 5],
            'min_samples_leaf': [1, 2],
        }

    def get_svm_param_grid(self, fast_mode: bool = False) -> Dict[str, list]:
        if fast_mode:
            return {
                'C': [1, 10],
                'kernel': ['rbf'],
                'gamma': ['scale'],
            }
        return {
            'C': [1, 10],
            'kernel': ['rbf', 'linear'],
            'gamma': ['scale', 'auto'],
        }

    def train_random_forest(self, X_train: pd.DataFrame, y_train: pd.Series,
                            X_test: pd.DataFrame, y_test: pd.Series,
                            use_smote: bool = True,
                            param_grid: Optional[Dict] = None,
                            cv_folds: int = 5) -> Dict[str, Any]:
        start_time = time.time()
        log_step("Training Random Forest...")
        if param_grid is None:
            param_grid = self.get_rf_param_grid()
        rf = RandomForestClassifier(random_state=self.random_state, n_jobs=1)
        if use_smote:
            try:
                smote = SMOTE(random_state=self.random_state)
                X_train_res, y_train_res = smote.fit_resample(X_train, y_train)
                log_step(f"SMOTE applied: {len(X_train)} -> {len(X_train_res)} samples")
            except Exception as e:
                log_step(f"SMOTE failed: {e}. Using original data.")
                X_train_res, y_train_res = X_train, y_train
        else:
            X_train_res, y_train_res = X_train, y_train
        cv = StratifiedKFold(n_splits=cv_folds, shuffle=True, random_state=self.random_state)
        grid_search = GridSearchCV(
            rf, param_grid, cv=cv, scoring='f1_macro',
            n_jobs=1, verbose=0
        )
        grid_search.fit(X_train_res, y_train_res)
        best_rf = grid_search.best_estimator_
        training_time = time.time() - start_time
        y_pred = best_rf.predict(X_test)
        y_pred_proba = best_rf.predict_proba(X_test)
        best_idx = grid_search.best_index_
        cv_scores = np.array([
            grid_search.cv_results_[f"split{i}_test_score"][best_idx]
            for i in range(cv_folds)
        ])
        metrics = self._compute_metrics(y_test, y_pred, y_pred_proba, cv_scores, training_time)
        metrics.update({
            "model_name": "Random Forest",
            "best_params": grid_search.best_params_,
            "best_cv_score": float(grid_search.best_score_),
            "cv_mean": float(cv_scores.mean()),
            "cv_std": float(cv_scores.std()),
            "training_time": training_time,
            "feature_importance": best_rf.feature_importances_.tolist(),
            "model_object": best_rf,
        })
        self.models['random_forest'] = best_rf
        self.results['random_forest'] = metrics
        model_path = os.path.join(self.model_dir, 'random_forest.joblib')
        joblib.dump(best_rf, model_path)
        log_step(f"Random Forest saved to {model_path}")
        return metrics

    def train_svm(self, X_train: pd.DataFrame, y_train: pd.Series,
                  X_test: pd.DataFrame, y_test: pd.Series,
                  use_smote: bool = True,
                  param_grid: Optional[Dict] = None,
                  cv_folds: int = 5) -> Dict[str, Any]:
        start_time = time.time()
        log_step("Training SVM...")
        if param_grid is None:
            param_grid = self.get_svm_param_grid()
        svm = SVC(probability=True, random_state=self.random_state)
        if use_smote:
            try:
                smote = SMOTE(random_state=self.random_state)
                X_train_res, y_train_res = smote.fit_resample(X_train, y_train)
                log_step(f"SMOTE applied: {len(X_train)} -> {len(X_train_res)} samples")
            except Exception as e:
                log_step(f"SMOTE failed: {e}. Using original data.")
                X_train_res, y_train_res = X_train, y_train
        else:
            X_train_res, y_train_res = X_train, y_train
        cv = StratifiedKFold(n_splits=cv_folds, shuffle=True, random_state=self.random_state)
        grid_search = GridSearchCV(
            svm, param_grid, cv=cv, scoring='f1_macro',
            n_jobs=1, verbose=0
        )
        grid_search.fit(X_train_res, y_train_res)
        best_svm = grid_search.best_estimator_
        training_time = time.time() - start_time
        y_pred = best_svm.predict(X_test)
        y_pred_proba = best_svm.predict_proba(X_test)
        best_idx = grid_search.best_index_
        cv_scores = np.array([
            grid_search.cv_results_[f"split{i}_test_score"][best_idx]
            for i in range(cv_folds)
        ])
        metrics = self._compute_metrics(y_test, y_pred, y_pred_proba, cv_scores, training_time)
        metrics.update({
            "model_name": "SVM",
            "best_params": grid_search.best_params_,
            "best_cv_score": float(grid_search.best_score_),
            "cv_mean": float(cv_scores.mean()),
            "cv_std": float(cv_scores.std()),
            "training_time": training_time,
            "feature_importance": None,
            "model_object": best_svm,
        })
        self.models['svm'] = best_svm
        self.results['svm'] = metrics
        model_path = os.path.join(self.model_dir, 'svm.joblib')
        joblib.dump(best_svm, model_path)
        log_step(f"SVM saved to {model_path}")
        return metrics

    def _compute_metrics(self, y_true, y_pred, y_pred_proba, cv_scores, training_time) -> Dict[str, Any]:
        classes = np.unique(y_true)
        try:
            roc_auc = roc_auc_score(y_true, y_pred_proba, multi_class='ovr', average='macro')
        except Exception:
            roc_auc = 0.0
        metrics = {
            "accuracy": float(accuracy_score(y_true, y_pred)),
            "precision_macro": float(precision_score(y_true, y_pred, average='macro', zero_division=0)),
            "recall_macro": float(recall_score(y_true, y_pred, average='macro', zero_division=0)),
            "f1_macro": float(f1_score(y_true, y_pred, average='macro', zero_division=0)),
            "precision_weighted": float(precision_score(y_true, y_pred, average='weighted', zero_division=0)),
            "recall_weighted": float(recall_score(y_true, y_pred, average='weighted', zero_division=0)),
            "f1_weighted": float(f1_score(y_true, y_pred, average='weighted', zero_division=0)),
            "roc_auc_ovr": float(roc_auc),
            "cv_mean": float(cv_scores.mean()),
            "cv_std": float(cv_scores.std()),
            "training_time": float(training_time),
            "confusion_matrix": confusion_matrix(y_true, y_pred).tolist(),
            "classes": [int(c) for c in classes],
            "classification_report": classification_report(y_true, y_pred, zero_division=0, output_dict=True),
        }
        return metrics

    def train_both(self, X_train: pd.DataFrame, y_train: pd.Series,
                   X_test: pd.DataFrame, y_test: pd.Series,
                   use_smote: bool = True,
                   fast_mode: bool = False) -> Dict[str, Any]:
        cv_folds = 3 if fast_mode else 5
        rf_grid = self.get_rf_param_grid(fast_mode=fast_mode)
        svm_grid = self.get_svm_param_grid(fast_mode=fast_mode)
        rf_result = self.train_random_forest(X_train, y_train, X_test, y_test, use_smote, param_grid=rf_grid, cv_folds=cv_folds)
        svm_result = self.train_svm(X_train, y_train, X_test, y_test, use_smote, param_grid=svm_grid, cv_folds=cv_folds)
        if rf_result['f1_macro'] > svm_result['f1_macro']:
            self.best_model = rf_result['model_object']
            self.best_model_name = 'random_forest'
            winner = 'random_forest'
        else:
            self.best_model = svm_result['model_object']
            self.best_model_name = 'svm'
            winner = 'svm'
        best_path = os.path.join(self.model_dir, 'best_model.joblib')
        joblib.dump(self.best_model, best_path)
        log_step(f"Best model ({winner}) saved to {best_path}")
        comparison = {
            "random_forest": {k: v for k, v in rf_result.items() if k != 'model_object'},
            "svm": {k: v for k, v in svm_result.items() if k != 'model_object'},
            "winner": winner,
            "winner_name": "Random Forest" if winner == 'random_forest' else "SVM",
        }
        return comparison

    def predict(self, model_name: str, X: pd.DataFrame) -> Tuple[np.ndarray, np.ndarray]:
        if model_name not in self.models:
            raise ValueError(f"Model {model_name} not found")
        model = self.models[model_name]
        pred = model.predict(X)
        proba = model.predict_proba(X)
        return pred, proba

    def load_model(self, model_name: str) -> bool:
        model_path = os.path.join(self.model_dir, f'{model_name}.joblib')
        if os.path.exists(model_path):
            self.models[model_name] = joblib.load(model_path)
            self.best_model = self.models[model_name]
            self.best_model_name = model_name
            log_step(f"Model {model_name} loaded from {model_path}")
            return True
        return False

    def load_and_evaluate_saved(self, X_train: pd.DataFrame, y_train: pd.Series,
                                  X_test: pd.DataFrame, y_test: pd.Series) -> Optional[Dict[str, Any]]:
        """Load pre-trained random_forest.joblib and svm.joblib if present and evaluate on test split."""
        rf_path = os.path.join(self.model_dir, 'random_forest.joblib')
        svm_path = os.path.join(self.model_dir, 'svm.joblib')
        if not (os.path.exists(rf_path) and os.path.exists(svm_path)):
            return None

        try:
            rf_model = joblib.load(rf_path)
            svm_model = joblib.load(svm_path)
        except Exception as e:
            log_step(f"Saved models incompatible or failed to load: {e}")
            return None

        # Verify feature count matches current preprocessing output
        if getattr(rf_model, 'n_features_in_', None) != X_test.shape[1]:
            return None
        if getattr(svm_model, 'n_features_in_', None) != X_test.shape[1]:
            return None

        self.models['random_forest'] = rf_model
        self.models['svm'] = svm_model

        try:
            rf_pred = rf_model.predict(X_test)
            rf_proba = rf_model.predict_proba(X_test)
            rf_dummy_cv = np.array([accuracy_score(y_test, rf_pred)])
            rf_metrics = self._compute_metrics(y_test, rf_pred, rf_proba, rf_dummy_cv, 0.0)
            rf_metrics.update({
                "model_name": "Random Forest",
                "best_params": {k: rf_model.get_params().get(k) for k in ['n_estimators', 'max_depth', 'min_samples_split', 'min_samples_leaf']},
                "feature_importance": rf_model.feature_importances_.tolist() if hasattr(rf_model, 'feature_importances_') else None,
            })

            svm_pred = svm_model.predict(X_test)
            svm_proba = svm_model.predict_proba(X_test)
            svm_dummy_cv = np.array([accuracy_score(y_test, svm_pred)])
            svm_metrics = self._compute_metrics(y_test, svm_pred, svm_proba, svm_dummy_cv, 0.0)
            svm_metrics.update({
                "model_name": "SVM",
                "best_params": {k: svm_model.get_params().get(k) for k in ['C', 'kernel', 'gamma']},
                "feature_importance": None,
            })
        except Exception as e:
            log_step(f"Saved model evaluation failed: {e}")
            return None

        self.results['random_forest'] = rf_metrics
        self.results['svm'] = svm_metrics

        if rf_metrics['f1_macro'] >= svm_metrics['f1_macro']:
            self.best_model = rf_model
            self.best_model_name = 'random_forest'
            winner = 'random_forest'
        else:
            self.best_model = svm_model
            self.best_model_name = 'svm'
            winner = 'svm'

        return {
            "random_forest": rf_metrics,
            "svm": svm_metrics,
            "winner": winner,
            "winner_name": "Random Forest" if winner == 'random_forest' else "SVM",
            "loaded_from_disk": True,
        }

    def get_feature_importance(self, model_name: str, feature_names: list) -> Optional[list]:
        if model_name not in self.models:
            return None
        model = self.models[model_name]
        if hasattr(model, 'feature_importances_'):
            importances = model.feature_importances_
            return [
                {"feature": name, "importance": float(imp)}
                for name, imp in zip(feature_names, importances)
            ]
        return None