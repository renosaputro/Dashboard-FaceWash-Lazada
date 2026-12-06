import pandas as pd
import numpy as np
from typing import Tuple, Dict, Any, List
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.impute import SimpleImputer
from .utils import log_step, logger


class PreprocessingStudio:
    def __init__(self):
        self.log = []
        self.encoders = {}
        self.scaler = StandardScaler()
        self.imputer = SimpleImputer(strategy='median')
        self.feature_columns = []
        self.target_column = None
        self.processed_df = None
        self.X_train = None
        self.X_test = None
        self.y_train = None
        self.y_test = None
        self.X_train_scaled = None
        self.X_test_scaled = None

    def remove_duplicates(self, df: pd.DataFrame) -> pd.DataFrame:
        before = len(df)
        df = df.drop_duplicates()
        after = len(df)
        removed = before - after
        msg = f"Remove duplicates: {before} -> {after} (removed {removed})"
        log_step(msg)
        self.log.append(msg)
        return df

    def handle_missing(self, df: pd.DataFrame) -> pd.DataFrame:
        null_before = df.isnull().sum().sum()
        df = df.copy()

        numeric_cols = df.select_dtypes(include=[np.number]).columns
        for col in numeric_cols:
            if df[col].isnull().any():
                df[col] = df[col].fillna(df[col].median())

        cat_cols = df.select_dtypes(include=['object', 'category']).columns
        for col in cat_cols:
            if df[col].isnull().any():
                mode_val = df[col].mode()
                if len(mode_val) > 0:
                    df[col] = df[col].fillna(mode_val[0])

        null_after = df.isnull().sum().sum()
        msg = f"Handle missing values: {null_before} nulls -> {null_after} nulls"
        log_step(msg)
        self.log.append(msg)
        return df

    def remove_outliers_iqr(self, df: pd.DataFrame, columns: List[str] = None) -> pd.DataFrame:
        df = df.copy()
        if columns is None:
            columns = df.select_dtypes(include=[np.number]).columns.tolist()
        total_removed = 0
        for col in columns:
            if col not in df.columns:
                continue
            # Skip binary or near-constant columns where IQR would wipe valid rows
            if df[col].nunique() <= 2:
                continue
            Q1 = df[col].quantile(0.25)
            Q3 = df[col].quantile(0.75)
            IQR = Q3 - Q1
            if IQR <= 0:
                continue
            lower = Q1 - 1.5 * IQR
            upper = Q3 + 1.5 * IQR
            before = len(df)
            df = df[(df[col] >= lower) & (df[col] <= upper)]
            after = len(df)
            removed = before - after
            total_removed += removed
            if removed > 0:
                msg = f"Remove outliers '{col}': {before} -> {after} (removed {removed})"
                log_step(msg)
                self.log.append(msg)
        msg = f"Total outliers removed: {total_removed}"
        log_step(msg)
        self.log.append(msg)
        return df

    def encode_categorical(self, df: pd.DataFrame, columns: List[str] = None) -> pd.DataFrame:
        df = df.copy()
        if columns is None:
            columns = df.select_dtypes(include=['object', 'category']).columns.tolist()
        for col in columns:
            if col not in df.columns:
                continue
            le = LabelEncoder()
            df[col] = le.fit_transform(df[col].astype(str))
            self.encoders[col] = le
            msg = f"Encoded '{col}': {len(le.classes_)} classes -> {le.classes_.tolist()}"
            log_step(msg)
            self.log.append(msg)
        return df

    def scale_features(self, X_train: pd.DataFrame, X_test: pd.DataFrame) -> Tuple[pd.DataFrame, pd.DataFrame]:
        X_train_scaled = self.scaler.fit_transform(X_train)
        X_test_scaled = self.scaler.transform(X_test)
        X_train_scaled = pd.DataFrame(X_train_scaled, columns=X_train.columns, index=X_train.index)
        X_test_scaled = pd.DataFrame(X_test_scaled, columns=X_test.columns, index=X_test.index)
        msg = f"Features scaled using StandardScaler: {X_train.shape[1]} features"
        log_step(msg)
        self.log.append(msg)
        return X_train_scaled, X_test_scaled

    def prepare_data(self, df: pd.DataFrame, target_column: str,
                     test_size: float = 0.2, random_state: int = 42,
                     scale_for_svm: bool = True) -> Dict[str, Any]:
        self.log = []
        self.target_column = target_column
        df = df.copy()
        msg = f"Starting preprocessing. Shape: {df.shape}"
        log_step(msg)
        self.log.append(msg)
        df = self.remove_duplicates(df)
        df = self.handle_missing(df)
        numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
        if target_column in numeric_cols:
            numeric_cols.remove(target_column)
        df = self.remove_outliers_iqr(df, columns=numeric_cols)
        cat_cols = df.select_dtypes(include=['object', 'category']).columns.tolist()
        if target_column in cat_cols:
            cat_cols.remove(target_column)
        df = self.encode_categorical(df, columns=cat_cols)
        if df[target_column].dtype == 'object' or df[target_column].dtype.name == 'category':
            le_target = LabelEncoder()
            df[target_column] = le_target.fit_transform(df[target_column].astype(str))
            self.encoders[target_column] = le_target
            msg = f"Encoded target '{target_column}': {le_target.classes_.tolist()}"
            log_step(msg)
            self.log.append(msg)
        self.feature_columns = [col for col in df.columns if col != target_column]
        X = df[self.feature_columns]
        y = df[target_column]
        from sklearn.model_selection import train_test_split
        self.X_train, self.X_test, self.y_train, self.y_test = train_test_split(
            X, y, test_size=test_size, random_state=random_state, stratify=y
        )
        msg = f"Train-test split: train={len(self.X_train)}, test={len(self.X_test)}"
        log_step(msg)
        self.log.append(msg)
        if scale_for_svm:
            self.X_train_scaled, self.X_test_scaled = self.scale_features(self.X_train, self.X_test)
        else:
            self.X_train_scaled = self.X_train
            self.X_test_scaled = self.X_test
        self.processed_df = df
        result = {
            "log": self.log,
            "X_train_shape": self.X_train.shape,
            "X_test_shape": self.X_test.shape,
            "y_train_distribution": self.y_train.value_counts().to_dict(),
            "y_test_distribution": self.y_test.value_counts().to_dict(),
            "feature_columns": self.feature_columns,
            "target_column": self.target_column,
            "encoders": {k: v.classes_.tolist() for k, v in self.encoders.items()},
        }
        return result