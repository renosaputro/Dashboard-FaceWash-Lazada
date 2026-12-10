import os
import logging
from typing import Dict, Any, List, Optional
from dotenv import load_dotenv
from .utils import log_step, logger

_backend_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_root_dir = os.path.dirname(_backend_dir)
load_dotenv(os.path.join(_root_dir, '.env'))
load_dotenv(os.path.join(_backend_dir, '.env'))

GEMINI_API_KEY = os.getenv('GEMINI_API_KEY', '')
if not GEMINI_API_KEY:
    try:
        import streamlit as st
        GEMINI_API_KEY = st.secrets.get('GEMINI_API_KEY', '')
    except Exception:
        pass

SYSTEM_PROMPT = """Kamu adalah rekan diskusi riset untuk analisis perbandingan algoritma Random Forest dan Support Vector Machine (SVM) pada klasifikasi tingkat kelarisan produk face wash pria di Lazada.

Panduan menjawab:
1. Fokus hanya pada topik penelitian ini (dataset Lazada, preprocessing, fitur produk, Random Forest, SVM, metrik evaluasi, dan insight pasar).
2. Kalau pertanyaan di luar topik, tolak dengan santai dan sopan.
3. Jangan pernah mengarang angka. Kalau model belum dilatih, sampaikan apa adanya bahwa model perlu dilatih dulu di menu Training Lab.
4. Gunakan Bahasa Indonesia yang natural, ringkas, jelas, dan tidak kaku.
5. Selalu rujuk angka metrik aktual dari konteks jika tersedia.

Konteks penelitian:
- Tujuan: Membandingkan performa Random Forest dan SVM untuk memprediksi kelas kelarisan produk (Rendah / Sedang / Tinggi)
- Dataset: 4.080 produk face wash pria dari Lazada (Lokasi, Nama Produk, Harga, Terjual)
- Metode: Stratified Split 80:20, SMOTE, 5-fold Cross Validation, GridSearchCV
- Metrik: Akurasi, Presisi, Recall, F1-Score Macro, ROC-AUC, dan waktu komputasi
"""

try:
    import google.generativeai as genai
    if GEMINI_API_KEY:
        genai.configure(api_key=GEMINI_API_KEY)
        GEMINI_AVAILABLE = True
    else:
        GEMINI_AVAILABLE = False
        log_step("Gemini API key not found, using fallback mode")
except ImportError:
    GEMINI_AVAILABLE = False
    log_step("google-generativeai not installed, using fallback mode")


class Chatbot:
    def __init__(self, model_results: Dict[str, Any] = None,
                 data_stats: Dict[str, Any] = None,
                 feature_importance: List[Dict] = None):
        self.model_results = model_results or {}
        self.data_stats = data_stats or {}
        self.feature_importance = feature_importance or []
        self.use_gemini = GEMINI_AVAILABLE and bool(GEMINI_API_KEY)
        self.model = None
        if self.use_gemini:
            try:
                self.model = genai.GenerativeModel('gemini-3.5-flash-lite')
                log_step("Gemini chatbot initialized")
            except Exception as e:
                log_step(f"Gemini init failed: {e}")
                self.use_gemini = False

    def set_context(self, model_results: Dict = None,
                    data_stats: Dict = None,
                    feature_importance: List[Dict] = None):
        if model_results:
            self.model_results = model_results
        if data_stats:
            self.data_stats = data_stats
        if feature_importance:
            self.feature_importance = feature_importance

    def is_research_related(self, message: str) -> bool:
        research_keywords = [
            'random forest', 'svm', 'support vector', 'klasifikasi', 'kelarisan',
            'face wash', 'pria', 'lazada', 'akurasi', 'presisi', 'recall', 'f1',
            'roc-auc', 'preprocessing', 'dataset', 'model', 'algoritma', 'pelatihan',
            'training', 'fitur', 'feature importance', 'shap', 'confusion matrix',
            'cross validasi', 'grid search', 'smote', 'tinggi', 'rendah', 'sedang',
            'produk', 'skincare', 'merek', 'brand', 'harga', 'rating', 'terjual'
        ]
        message_lower = message.lower()
        return any(kw in message_lower for kw in research_keywords)

    def get_fallback_response(self, message: str) -> str:
        message_lower = message.lower()
        if any(word in message_lower for word in ['halo', 'hai', 'selamat', 'hi', 'hello', 'pagi', 'siang', 'malam']):
            return ("Halo! Silakan tanya seputar dataset face wash pria Lazada, proses preprocessing, "
                    "atau hasil perbandingan Random Forest dan SVM.")
        if not self.is_research_related(message):
            return ("Maaf, saya cuma bisa bantu bahas seputar riset klasifikasi kelarisan face wash pria "
                    "di Lazada (dataset, preprocessing, Random Forest, SVM, dan metrik evaluasinya).")
        if not self.model_results:
            return ("Modelnya belum dilatih nih. Coba jalankan pelatihan dulu di halaman **Training Model**, "
                    "nanti saya bisa bantu baca dan bandingkan hasilnya.")
        if 'akurasi' in message_lower or 'accuracy' in message_lower:
            rf_acc = self.model_results.get('random_forest', {}).get('accuracy', None)
            svm_acc = self.model_results.get('svm', {}).get('accuracy', None)
            if rf_acc is not None and svm_acc is not None:
                return (f"Dari hasil pengujian di data test:\n"
                        f"- **Random Forest**: akurasi {rf_acc:.2%}\n"
                        f"- **SVM**: akurasi {svm_acc:.2%}")
            return "Angka akurasi belum tersedia. Pastikan model sudah selesai dilatih."
        if 'f1' in message_lower:
            rf_f1 = self.model_results.get('random_forest', {}).get('f1_macro', None)
            svm_f1 = self.model_results.get('svm', {}).get('f1_macro', None)
            if rf_f1 is not None and svm_f1 is not None:
                return (f"Skor F1-Macro kedua model:\n"
                        f"- **Random Forest**: {rf_f1:.4f}\n"
                        f"- **SVM**: {svm_f1:.4f}")
            return "Skor F1-Macro belum tersedia."
        if 'pemenang' in message_lower or 'lebih baik' in message_lower or 'winner' in message_lower or 'unggul' in message_lower:
            winner_name = self.model_results.get('winner_name')
            if winner_name:
                return f"Berdasarkan F1-Macro di data uji, model yang lebih unggul saat ini adalah **{winner_name}**."
            return "Belum ada model pemenang karena pelatihan belum dijalankan."
        if 'waktu' in message_lower or 'lama' in message_lower or 'cepat' in message_lower:
            rf_t = self.model_results.get('random_forest', {}).get('training_time')
            svm_t = self.model_results.get('svm', {}).get('training_time')
            if rf_t is not None and svm_t is not None:
                return (f"Waktu komputasi training + GridSearchCV:\n"
                        f"- **Random Forest**: {rf_t:.2f} detik\n"
                        f"- **SVM**: {svm_t:.2f} detik")
            return "Catatan waktu training belum tersedia."
        if 'roc' in message_lower or 'auc' in message_lower:
            rf_auc = self.model_results.get('random_forest', {}).get('roc_auc_ovr')
            svm_auc = self.model_results.get('svm', {}).get('roc_auc_ovr')
            if rf_auc is not None and svm_auc is not None:
                return (f"ROC-AUC (OvR Macro) masing-masing model:\n"
                        f"- **Random Forest**: {rf_auc:.4f}\n"
                        f"- **SVM**: {svm_auc:.4f}")
            return "Nilai ROC-AUC belum tersedia."
        if 'preprocessing' in message_lower:
            return ("Tahap preprocessing di sini mencakup: hapus data duplikat, tangani nilai kosong, "
                    "buang outlier ekstrem dengan metode IQR, encoding fitur kategorikal, "
                    "split data 80:20 secara stratified, dan StandardScaler khusus untuk SVM.")
        if 'feature importance' in message_lower or 'fitur' in message_lower:
            if self.feature_importance:
                top_features = self.feature_importance[:5]
                lines = ["Lima fitur yang paling berpengaruh pada model:"]
                for i, item in enumerate(top_features, 1):
                    lines.append(f"{i}. **{item['feature']}** ({item['importance']:.4f})")
                return "\n".join(lines)
            return "Data feature importance belum tersedia."
        return ("Kamu bisa tanya soal akurasi, F1-score, ROC-AUC, waktu training, perbandingan RF vs SVM, "
                "fitur paling berpengaruh, atau alur preprocessing.")

    def get_gemini_response(self, message: str, context: Dict[str, Any] = None) -> str:
        if not self.use_gemini or not self.model:
            return self.get_fallback_response(message)
        try:
            context_str = ""
            if self.model_results:
                rf = self.model_results.get('random_forest', {})
                svm = self.model_results.get('svm', {})
                context_str += f"\nHasil Model:\n"
                context_str += f"Random Forest - Akurasi: {rf.get('accuracy', 'N/A')}, F1: {rf.get('f1_macro', 'N/A')}\n"
                context_str += f"SVM - Akurasi: {svm.get('accuracy', 'N/A')}, F1: {svm.get('f1_macro', 'N/A')}\n"
                context_str += f"Pemenang: {self.model_results.get('winner_name', 'Belum ditentukan')}\n"
            if self.data_stats:
                context_str += f"\nStatistik Data:\n{self.data_stats}\n"
            if self.feature_importance:
                top_fi = self.feature_importance[:5]
                fi_str = ", ".join([f"{f['feature']} ({f['importance']:.3f})" for f in top_fi])
                context_str += f"\nFeature Importance: {fi_str}\n"
            full_prompt = f"{SYSTEM_PROMPT}\n\nKONTEKS AKTUAL:{context_str}\n\nPertanyaan pengguna: {message}\n\nJawaban:"
            response = self.model.generate_content(full_prompt)
            return response.text.strip()
        except Exception as e:
            log_step(f"Gemini API error: {e}")
            return self.get_fallback_response(message)

    def get_response(self, message: str, context: Dict[str, Any] = None) -> str:
        if not self.is_research_related(message):
            return ("Maaf, saya hanya dapat membantu dengan topik penelitian tentang "
                    "perbandingan Random Forest dan SVM untuk klasifikasi face wash pria di Lazada. "
                    "Silakan ajukan pertanyaan terkait penelitian ini.")
        if not self.model_results:
            return ("Model belum dilatih. Silakan latih model terlebih dahulu melalui "
                    "Training Lab sebelum menanyakan tentang metrik atau hasil.")
        if self.use_gemini:
            return self.get_gemini_response(message, context)
        else:
            return self.get_fallback_response(message)

    def get_quick_questions(self) -> List[str]:
        return [
            "Akurasi berapa Random Forest?",
            "Akurasi berapa SVM?",
            "Model mana yang lebih baik?",
            "Apa saja fitur terpenting?",
            "Bagaimana preprocessing dilakukan?",
            "Apa itu ROC-AUC?",
            "Berapa waktu training model?",
        ]