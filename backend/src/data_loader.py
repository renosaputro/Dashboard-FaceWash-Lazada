import os
import pandas as pd
from typing import Tuple, Dict, Any, List
from .utils import log_step, parse_price, parse_sold, parse_rating, logger


class DataLoader:
    def __init__(self, data_path: str = None):
        if data_path is None:
            backend_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
            project_root = os.path.dirname(backend_dir)
            candidate_data = os.path.join(project_root, 'data', 'data_FachWash Pria_Lazada.xlsx')
            candidate_root = os.path.join(project_root, 'data_FachWash Pria_Lazada.xlsx')
            if os.path.exists(candidate_data):
                self.data_path = candidate_data
            else:
                self.data_path = candidate_root
        else:
            self.data_path = data_path
        self.df = None
        self.original_df = None
        self.load_log = []

    def load(self) -> Tuple[pd.DataFrame, List[str]]:
        self.load_log = []
        if not os.path.exists(self.data_path):
            error_msg = f"File not found: {self.data_path}"
            log_step(error_msg)
            self.load_log.append(error_msg)
            return pd.DataFrame(), self.load_log
        try:
            log_step(f"Loading data from: {self.data_path}")
            df = pd.read_excel(self.data_path)
            self.original_df = df.copy()
            self.df = df.copy()
            msg = f"Data loaded successfully: {df.shape[0]} rows, {df.shape[1]} columns"
            log_step(msg)
            self.load_log.append(msg)
            for col in df.columns:
                dtype = str(df[col].dtype)
                non_null = int(df[col].notna().sum())
                msg = f"  Column '{col}': dtype={dtype}, non_null={non_null}"
                log_step(msg)
                self.load_log.append(msg)
        except Exception as e:
            error_msg = f"Error loading data: {str(e)}"
            log_step(error_msg)
            self.load_log.append(error_msg)
            return pd.DataFrame(), self.load_log
        return self.df, self.load_log

    def parse_columns(self) -> List[str]:
        self.load_log = []
        if self.df is None or self.df.empty:
            self.load_log.append("No data to parse")
            return self.load_log
        log_step("Starting column parsing...")
        price_cols = [col for col in self.df.columns if 'price' in col.lower() or 'harga' in col.lower()]
        for col in price_cols:
            before = self.df[col].head(3).tolist()
            self.df[col] = self.df[col].apply(parse_price)
            after = self.df[col].head(3).tolist()
            msg = f"Parsed price column '{col}': {before} -> {after}"
            log_step(msg)
            self.load_log.append(msg)
        sold_cols = [col for col in self.df.columns if 'sold' in col.lower() or 'terjual' in col.lower()]
        for col in sold_cols:
            before = self.df[col].head(3).tolist()
            self.df[col] = self.df[col].apply(parse_sold)
            after = self.df[col].head(3).tolist()
            msg = f"Parsed sold column '{col}': {before} -> {after}"
            log_step(msg)
            self.load_log.append(msg)
        rating_cols = [col for col in self.df.columns if 'rating' in col.lower() or 'bintang' in col.lower()]
        for col in rating_cols:
            before = self.df[col].head(3).tolist()
            self.df[col] = self.df[col].apply(parse_rating)
            after = self.df[col].head(3).tolist()
            msg = f"Parsed rating column '{col}': {before} -> {after}"
            log_step(msg)
            self.load_log.append(msg)
        return self.load_log

    def get_info(self) -> Dict[str, Any]:
        if self.df is None or self.df.empty:
            return {"error": "No data loaded"}
        return {
            "shape": self.df.shape,
            "columns": self.df.columns.tolist(),
            "dtypes": {col: str(dtype) for col, dtype in self.df.dtypes.items()},
            "null_counts": {col: int(count) for col, count in self.df.isnull().sum().items()},
            "memory_usage": float(self.df.memory_usage(deep=True).sum() / 1024 / 1024),
        }

    def get_preview(self, page: int = 1, page_size: int = 10) -> Dict[str, Any]:
        if self.df is None or self.df.empty:
            return {"data": [], "total": 0, "page": page, "page_size": page_size}
        total = len(self.df)
        start = (page - 1) * page_size
        end = start + page_size
        data = self.df.iloc[start:end].to_dict('records')
        for record in data:
            for key in record:
                if pd.isna(record[key]):
                    record[key] = None
        return {
            "data": data,
            "total": total,
            "page": page,
            "page_size": page_size,
            "total_pages": (total + page_size - 1) // page_size,
        }

    def get_statistics(self) -> Dict[str, Any]:
        if self.df is None or self.df.empty:
            return {}
        stats = {}
        numeric_cols = self.df.select_dtypes(include=['number']).columns
        for col in numeric_cols:
            stats[col] = {
                "mean": float(self.df[col].mean()),
                "median": float(self.df[col].median()),
                "std": float(self.df[col].std()),
                "min": float(self.df[col].min()),
                "max": float(self.df[col].max()),
                "q1": float(self.df[col].quantile(0.25)),
                "q3": float(self.df[col].quantile(0.75)),
            }
        cat_cols = self.df.select_dtypes(include=['object', 'category']).columns
        for col in cat_cols:
            stats[col] = {
                "unique_count": int(self.df[col].nunique()),
                "top_values": self.df[col].value_counts().head(10).to_dict(),
            }
        return stats