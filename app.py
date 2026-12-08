import os
import sys
import base64
import pandas as pd
import numpy as np
import plotly.express as px
import plotly.graph_objects as go
import streamlit as st
import streamlit.components.v1 as components

# Ensure backend/src is importable
ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
BACKEND_DIR = os.path.join(ROOT_DIR, "backend")
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

from src.data_loader import DataLoader
from src.feature_engineering import enrich_dataset, ML_FEATURE_COLUMNS
from src.preprocessing import PreprocessingStudio
from src.model import ModelTrainer
from src.explain import Explainer
from src.chatbot import Chatbot
from src.utils import format_currency, parse_price, parse_sold

# ---------------------------------------------------------------------------
# Page Config (Collapsed sidebar so top floating navbar shines)
# ---------------------------------------------------------------------------
st.set_page_config(
    page_title="FaceWash Lazada · Komparasi RF vs SVM",
    layout="wide",
    initial_sidebar_state="collapsed",
)

# ---------------------------------------------------------------------------
# Global Peoplexio-inspired Bento CSS + Floating Pill Navbar + Micro-Interactions
# ---------------------------------------------------------------------------
st.markdown(
    """
    <style>
    /* Hide default Streamlit chrome for clean SaaS dashboard feel */
    #MainMenu, footer, header[data-testid="stHeader"] {
        visibility: hidden;
        height: 0;
    }
    [data-testid="stSidebar"] {
        display: none;
    }

    /* Warm lavender-to-cream gradient canvas */
    .stApp {
        background: linear-gradient(135deg, #F6F4FB 0%, #FAF8FC 52%, #FFF6EE 100%);
        color: #1E1B4B;
    }

    .block-container {
        padding-top: 1rem;
        padding-bottom: 3rem;
        max-width: 1320px;
    }

    /* Floating centered pill navbar */
    .floating-nav-anchor + div[data-testid="stHorizontalBlock"] {
        position: sticky;
        top: 0.75rem;
        z-index: 999;
        background: rgba(255, 255, 255, 0.86);
        backdrop-filter: blur(16px);
        -webkit-backdrop-filter: blur(16px);
        border: 1px solid rgba(226, 232, 240, 0.9);
        border-radius: 999px;
        padding: 0.45rem 0.75rem;
        margin: 0 auto 1.5rem auto;
        max-width: 1120px;
        box-shadow: 0 10px 32px rgba(43, 35, 110, 0.08);
        align-items: center;
        transition: box-shadow 0.25s ease, transform 0.25s ease;
    }
    .floating-nav-anchor + div[data-testid="stHorizontalBlock"]:hover {
        box-shadow: 0 14px 36px rgba(43, 35, 110, 0.12);
    }

    /* Pill buttons inside floating navbar */
    .floating-nav-anchor + div[data-testid="stHorizontalBlock"] button {
        border-radius: 999px !important;
        border: none !important;
        font-size: 0.84rem !important;
        font-weight: 500 !important;
        padding: 0.42rem 0.75rem !important;
        min-height: 2.2rem !important;
        transition: transform 0.18s cubic-bezier(.22, 1, .36, 1), background-color 0.2s ease, color 0.2s ease !important;
        white-space: nowrap !important;
    }
    .floating-nav-anchor + div[data-testid="stHorizontalBlock"] button[kind="secondary"] {
        background: transparent !important;
        color: #475569 !important;
    }
    .floating-nav-anchor + div[data-testid="stHorizontalBlock"] button[kind="secondary"]:hover {
        background: #F1EFFA !important;
        color: #2B236E !important;
        transform: translateY(-1px) scale(1.03);
    }
    .floating-nav-anchor + div[data-testid="stHorizontalBlock"] button[kind="primary"] {
        background: #2B236E !important;
        color: #FFFFFF !important;
        font-weight: 600 !important;
        box-shadow: 0 4px 14px rgba(43, 35, 110, 0.28) !important;
    }
    .floating-nav-anchor + div[data-testid="stHorizontalBlock"] button:active {
        transform: scale(0.95) !important;
    }

    /* Brand mark on top bar */
    .brand-pill {
        display: flex;
        align-items: center;
        gap: 0.55rem;
        padding-left: 0.35rem;
    }
    .brand-dot {
        width: 28px;
        height: 28px;
        border-radius: 9px;
        background: linear-gradient(135deg, #2B236E 0%, #7C69EF 100%);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        color: #FFFFFF;
        font-weight: 700;
        font-size: 0.85rem;
        box-shadow: 0 4px 10px rgba(43, 35, 110, 0.22);
    }
    .brand-text {
        font-weight: 700;
        font-size: 0.96rem;
        color: #1E1B4B;
        line-height: 1.1;
    }
    .brand-sub {
        font-size: 0.7rem;
        color: #64748B;
        display: block;
        font-weight: 500;
    }

    /* Greeting & Top Metrics Strip */
    .greeting-title {
        font-size: 2rem;
        font-weight: 700;
        color: #1E1B4B;
        letter-spacing: -0.02em;
        margin: 0 0 0.2rem 0;
    }
    .greeting-accent {
        color: #4C3DB5;
    }
    .greeting-sub {
        font-size: 0.92rem;
        color: #64748B;
        margin-bottom: 0.9rem;
    }

    /* Segmented Progress Pill Strip (like Peoplexio top bar) */
    .seg-strip {
        display: flex;
        flex-wrap: wrap;
        gap: 1rem;
        align-items: center;
        margin-bottom: 1.25rem;
    }
    .seg-item {
        flex: 1;
        min-width: 130px;
    }
    .seg-label {
        font-size: 0.76rem;
        color: #64748B;
        font-weight: 600;
        margin-bottom: 0.3rem;
    }
    .seg-pill {
        border-radius: 999px;
        padding: 0.4rem 0.85rem;
        font-size: 0.82rem;
        font-weight: 600;
        transition: transform 0.2s ease;
    }
    .seg-pill:hover { transform: translateY(-2px); }
    .seg-dark { background: #2B236E; color: #FFFFFF; }
    .seg-violet { background: #7C69EF; color: #FFFFFF; }
    .seg-soft {
        background: repeating-linear-gradient(
            -45deg,
            #EFEDF8,
            #EFEDF8 6px,
            #E6E2F4 6px,
            #E6E2F4 12px
        );
        color: #1E1B4B;
    }
    .seg-outline {
        background: #FFFFFF;
        border: 1px solid #CBD5E1;
        color: #1E1B4B;
    }

    /* Big Top-Right Counters */
    .stat-inline {
        display: flex;
        justify-content: flex-end;
        gap: 1.8rem;
        flex-wrap: wrap;
    }
    .stat-num {
        font-size: 1.85rem;
        font-weight: 700;
        color: #1E1B4B;
        line-height: 1.1;
    }
    .stat-lbl {
        font-size: 0.78rem;
        color: #64748B;
        margin-top: 0.15rem;
    }

    /* Bento Cards */
    .bento-card {
        background: #FFFFFF;
        border: 1px solid rgba(226, 232, 240, 0.85);
        border-radius: 20px;
        padding: 1.2rem 1.3rem;
        box-shadow: 0 6px 24px rgba(30, 27, 75, 0.04);
        transition: transform 0.24s cubic-bezier(.22, 1, .36, 1), box-shadow 0.24s ease;
        height: 100%;
    }
    .bento-card:hover {
        transform: translateY(-4px);
        box-shadow: 0 14px 32px rgba(43, 35, 110, 0.09);
    }

    /* Dark Indigo Bento Card (like Onboarding Task) */
    .bento-dark {
        background: linear-gradient(160deg, #251F5E 0%, #1B1648 100%);
        color: #FFFFFF;
        border-radius: 20px;
        padding: 1.25rem 1.35rem;
        box-shadow: 0 12px 28px rgba(37, 31, 94, 0.22);
        transition: transform 0.24s cubic-bezier(.22, 1, .36, 1), box-shadow 0.24s ease;
    }
    .bento-dark:hover {
        transform: translateY(-4px);
        box-shadow: 0 18px 36px rgba(37, 31, 94, 0.3);
    }
    .task-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0.55rem 0;
        border-bottom: 1px solid rgba(255, 255, 255, 0.09);
        font-size: 0.86rem;
    }
    .task-row:last-child { border-bottom: none; }
    .task-check {
        width: 20px;
        height: 20px;
        border-radius: 50%;
        background: #7C69EF;
        color: #FFFFFF;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 0.72rem;
        font-weight: 700;
    }

    /* Product Photo Bento Card */
    .photo-card {
        position: relative;
        border-radius: 20px;
        overflow: hidden;
        box-shadow: 0 10px 26px rgba(30, 27, 75, 0.1);
        transition: transform 0.25s cubic-bezier(.22, 1, .36, 1), box-shadow 0.25s ease;
        background: #EDE9FE;
    }
    .photo-card:hover {
        transform: translateY(-4px);
        box-shadow: 0 16px 34px rgba(43, 35, 110, 0.16);
    }
    .photo-card img {
        width: 100%;
        height: 268px;
        object-fit: cover;
        display: block;
    }
    .photo-overlay {
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;
        padding: 1rem 1.1rem;
        background: linear-gradient(to top, rgba(22, 18, 58, 0.88), rgba(22, 18, 58, 0.1));
        color: #FFFFFF;
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        gap: 0.5rem;
    }
    .photo-badge {
        background: rgba(255, 255, 255, 0.18);
        backdrop-filter: blur(8px);
        border: 1px solid rgba(255, 255, 255, 0.28);
        border-radius: 999px;
        padding: 0.28rem 0.7rem;
        font-size: 0.78rem;
        font-weight: 600;
        white-space: nowrap;
    }

    /* Standard KPI cards & page headers */
    .page-header {
        margin-bottom: 1.15rem;
    }
    .page-header h1 {
        font-size: 1.7rem;
        font-weight: 700;
        color: #1E1B4B;
        margin: 0 0 0.2rem 0;
    }
    .page-header p {
        font-size: 0.92rem;
        color: #64748B;
        margin: 0;
    }
    .kpi-card {
        background: #FFFFFF;
        border: 1px solid rgba(226, 232, 240, 0.85);
        border-radius: 18px;
        padding: 1rem 1.15rem;
        box-shadow: 0 4px 18px rgba(30, 27, 75, 0.035);
        transition: transform 0.22s cubic-bezier(.22, 1, .36, 1), box-shadow 0.22s ease;
    }
    .kpi-card:hover {
        transform: translateY(-3px);
        box-shadow: 0 12px 26px rgba(43, 35, 110, 0.08);
    }
    .kpi-label {
        font-size: 0.76rem;
        font-weight: 600;
        color: #64748B;
        text-transform: uppercase;
        letter-spacing: 0.03em;
        margin-bottom: 0.25rem;
    }
    .kpi-value {
        font-size: 1.48rem;
        font-weight: 700;
        color: #2B236E;
        line-height: 1.2;
    }
    .kpi-sub {
        font-size: 0.8rem;
        color: #64748B;
        margin-top: 0.25rem;
        line-height: 1.35;
    }

    /* Interactive buttons across all pages */
    div.stButton > button[kind="primary"] {
        background: linear-gradient(135deg, #2B236E 0%, #4C3DB5 100%);
        border: none;
        border-radius: 12px;
        font-weight: 600;
        transition: transform 0.18s ease, box-shadow 0.18s ease;
    }
    div.stButton > button[kind="primary"]:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 20px rgba(43, 35, 110, 0.24);
    }
    div.stButton > button[kind="primary"]:active {
        transform: scale(0.97);
    }

    @media (max-width: 768px) {
        .block-container {
            padding-left: 0.8rem;
            padding-right: 0.8rem;
        }
        .floating-nav-anchor + div[data-testid="stHorizontalBlock"] {
            border-radius: 18px;
            padding: 0.45rem 0.5rem;
            top: 0.35rem;
        }
        .greeting-title { font-size: 1.45rem; }
        .stat-inline { justify-content: flex-start; gap: 1.2rem; margin-top: 0.5rem; }
        .photo-card img { height: 210px; }
    }
    </style>
    """,
    unsafe_allow_html=True,
)


def inject_gsap_interactions(page_key: str) -> None:
    """Animate cards on page transition, scroll, and click using GSAP 3.12.5."""
    components.html(
        f"""
        <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
        <script>
        (function() {{
            const doc = window.parent ? window.parent.document : document;
            function runAnimations() {{
                if (typeof gsap === "undefined") return;
                const targets = doc.querySelectorAll(
                    ".bento-card, .bento-dark, .photo-card, .kpi-card, [data-testid='stPlotlyChart'], [data-testid='stDataFrame']"
                );
                if (!targets.length) return;

                gsap.fromTo(
                    targets,
                    {{ y: 18, opacity: 0 }},
                    {{
                        y: 0,
                        opacity: 1,
                        duration: 0.52,
                        stagger: 0.06,
                        ease: "power2.out",
                        clearProps: "transform"
                    }}
                );

                // Scroll reveal for elements below fold
                if ("IntersectionObserver" in window) {{
                    const observer = new IntersectionObserver((entries) => {{
                        entries.forEach((entry) => {{
                            if (entry.isIntersecting) {{
                                gsap.fromTo(
                                    entry.target,
                                    {{ y: 16, opacity: 0.2 }},
                                    {{ y: 0, opacity: 1, duration: 0.45, ease: "power2.out", clearProps: "transform" }}
                                );
                                observer.unobserve(entry.target);
                            }}
                        }});
                    }}, {{ threshold: 0.12 }});

                    doc.querySelectorAll(".seg-pill, .task-row").forEach((el) => observer.observe(el));
                }}
            }}
            setTimeout(runAnimations, 80);
        }})();
        </script>
        <!-- trigger:{page_key} -->
        """,
        height=0,
        scrolling=False,
    )


def render_header(title: str, subtitle: str) -> None:
    st.markdown(
        f'<div class="page-header"><h1>{title}</h1><p>{subtitle}</p></div>',
        unsafe_allow_html=True,
    )


def render_kpi(label: str, value: str, sub: str = "") -> None:
    sub_html = f'<div class="kpi-sub">{sub}</div>' if sub else ""
    st.markdown(
        f'<div class="kpi-card"><div class="kpi-label">{label}</div>'
        f'<div class="kpi-value">{value}</div>{sub_html}</div>',
        unsafe_allow_html=True,
    )


def get_base64_image(image_path: str) -> str:
    if not os.path.exists(image_path):
        return ""
    with open(image_path, "rb") as f:
        return base64.b64encode(f.read()).decode("utf-8")


# ---------------------------------------------------------------------------
# Cached Data & Saved-Model Loading
# ---------------------------------------------------------------------------
@st.cache_data(show_spinner=False)
def load_default_dataset(low_thresh: int = 15, high_thresh: int = 250):
    loader = DataLoader()
    df_raw, load_log = loader.load()
    if df_raw.empty:
        return pd.DataFrame(), pd.DataFrame(), {}, load_log
    parse_log = loader.parse_columns()
    df_rich, meta = enrich_dataset(loader.df, low_thresh=low_thresh, high_thresh=high_thresh)
    return loader.original_df, df_rich, meta, load_log + parse_log


def process_uploaded_dataset(uploaded_file, low_thresh: int, high_thresh: int):
    if uploaded_file.name.lower().endswith(".csv"):
        df = pd.read_csv(uploaded_file)
    else:
        df = pd.read_excel(uploaded_file)
    original_df = df.copy()
    if "Harga" in df.columns:
        df["Harga"] = df["Harga"].apply(parse_price)
    if "Terjual" in df.columns:
        df["Terjual"] = df["Terjual"].apply(parse_sold)
    df_rich, meta = enrich_dataset(df, low_thresh=low_thresh, high_thresh=high_thresh)
    return original_df, df_rich, meta


def run_training_pipeline(
    df_rich: pd.DataFrame,
    test_size: float = 0.2,
    use_smote: bool = True,
    fast_mode: bool = True,
    random_state: int = 42,
):
    prep = PreprocessingStudio()
    ml_df = df_rich[ML_FEATURE_COLUMNS + ["kelas_kelarisan"]].copy()
    prep_res = prep.prepare_data(
        ml_df,
        target_column="kelas_kelarisan",
        test_size=test_size,
        random_state=random_state,
        scale_for_svm=True,
    )

    trainer = ModelTrainer(random_state=random_state)
    comparison = trainer.train_both(
        prep.X_train_scaled,
        prep.y_train,
        prep.X_test_scaled,
        prep.y_test,
        use_smote=use_smote,
        fast_mode=fast_mode,
    )

    best_model = trainer.best_model
    shap_res = None
    perm_imp = None
    if best_model is not None:
        exp = Explainer(best_model, prep.feature_columns)
        exp.build_explainer(prep.X_train_scaled)
        shap_res = exp.compute_shap_values(prep.X_test_scaled)
        perm_imp = exp.get_permutation_importance(prep.X_test_scaled, prep.y_test, n_repeats=5)

    st.session_state.prep_studio = prep
    st.session_state.prep_result = prep_res
    st.session_state.model_trainer = trainer
    st.session_state.train_comparison = comparison
    st.session_state.shap_result = shap_res
    st.session_state.perm_importance = perm_imp


@st.cache_resource(show_spinner=False)
def load_saved_models_cached(_df_rich: pd.DataFrame):
    prep = PreprocessingStudio()
    ml_df = _df_rich[ML_FEATURE_COLUMNS + ["kelas_kelarisan"]].copy()
    prep_res = prep.prepare_data(
        ml_df,
        target_column="kelas_kelarisan",
        test_size=0.2,
        random_state=42,
        scale_for_svm=True,
    )
    trainer = ModelTrainer(random_state=42)
    comparison = trainer.load_and_evaluate_saved(
        prep.X_train_scaled, prep.y_train, prep.X_test_scaled, prep.y_test
    )
    if comparison is None:
        return None
    shap_res = None
    perm_imp = None
    if trainer.best_model is not None:
        exp = Explainer(trainer.best_model, prep.feature_columns)
        exp.build_explainer(prep.X_train_scaled)
        shap_res = exp.compute_shap_values(prep.X_test_scaled)
        perm_imp = exp.get_permutation_importance(prep.X_test_scaled, prep.y_test, n_repeats=5)
    return prep, prep_res, trainer, comparison, shap_res, perm_imp


# ---------------------------------------------------------------------------
# Session State Initialization
# ---------------------------------------------------------------------------
PAGES = [
    ("Ringkasan", "Ringkasan"),
    ("Eksplorasi", "Eksplorasi Data & Pasar"),
    ("Training", "Preprocessing & Training"),
    ("Komparasi", "Perbandingan RF vs SVM"),
    ("SHAP & Error", "Interpretasi & Error Analysis"),
    ("Simulasi", "Simulasi Prediksi"),
    ("Diskusi", "Tanya Jawab Riset"),
    ("Metodologi", "Metodologi & Catatan"),
]

for key, default in [
    ("active_page", "Ringkasan"),
    ("low_thresh", 15),
    ("high_thresh", 250),
    ("prep_studio", None),
    ("prep_result", None),
    ("model_trainer", None),
    ("train_comparison", None),
    ("shap_result", None),
    ("perm_importance", None),
    ("chat_history", []),
    ("uploaded_df_tuple", None),
]:
    if key not in st.session_state:
        st.session_state[key] = default


# ---------------------------------------------------------------------------
# Load Dataset & Auto-load Saved .joblib Models
# ---------------------------------------------------------------------------
if st.session_state.uploaded_df_tuple is not None:
    orig_df, df_rich, meta = st.session_state.uploaded_df_tuple
else:
    orig_df, df_rich, meta, _ = load_default_dataset(
        st.session_state.low_thresh, st.session_state.high_thresh
    )

if df_rich.empty:
    st.error("Dataset tidak ditemukan. Pastikan file data_FachWash Pria_Lazada.xlsx tersedia.")
    st.stop()

if st.session_state.train_comparison is None and st.session_state.uploaded_df_tuple is None:
    saved_bundle = load_saved_models_cached(df_rich)
    if saved_bundle is not None:
        prep, prep_res, trainer, comparison, shap_res, perm_imp = saved_bundle
        st.session_state.prep_studio = prep
        st.session_state.prep_result = prep_res
        st.session_state.model_trainer = trainer
        st.session_state.train_comparison = comparison
        st.session_state.shap_result = shap_res
        st.session_state.perm_importance = perm_imp


# ---------------------------------------------------------------------------
# Floating Centered Pill Navbar
# ---------------------------------------------------------------------------
st.markdown('<div class="floating-nav-anchor"></div>', unsafe_allow_html=True)
nav_cols = st.columns([1.8] + [1.0] * len(PAGES))
with nav_cols[0]:
    st.markdown(
        '<div class="brand-pill"><span class="brand-dot">FW</span>'
        '<div class="brand-text">FaceWash<span style="color:#F57224;">Lazada</span>'
        '<span class="brand-sub">RF vs SVM Analytics</span></div></div>',
        unsafe_allow_html=True,
    )

for idx, (short_label, full_name) in enumerate(PAGES):
    with nav_cols[idx + 1]:
        btn_type = "primary" if st.session_state.active_page == full_name else "secondary"
        if st.button(short_label, key=f"nav_{short_label}", type=btn_type, use_container_width=True):
            st.session_state.active_page = full_name
            st.rerun()

selected_page = st.session_state.active_page

# Trigger GSAP scroll/hover/page-transition animations
inject_gsap_interactions(selected_page)

# Common palette & filtered price slice
valid_price_df = df_rich[(df_rich["Harga"] > 1000) & (df_rich["Harga"] < 500000)].copy()
RF_COLOR = "#F57224"
SVM_COLOR = "#2B236E"
VIOLET_COLOR = "#7C69EF"
CLASS_ORDER = ["Rendah", "Sedang", "Tinggi"]


# ===========================================================================
# PAGE 1: RINGKASAN (Peoplexio-inspired Bento Grid)
# ===========================================================================
if selected_page == "Ringkasan":
    total_prod = len(df_rich)
    brand_total = int(df_rich[df_rich["Brand"] != "Lainnya"]["Brand"].nunique())
    test_count = st.session_state.prep_result["X_test_shape"][0] if st.session_state.prep_result else 658

    comp = st.session_state.train_comparison
    winner_name = comp["winner_name"] if comp else "Belum Dilatih"
    winner_f1 = comp[comp["winner"]]["f1_macro"] if comp else 0.0
    winner_acc = comp[comp["winner"]]["accuracy"] if comp else 0.0

    # Top Greeting + Stat Counters Row
    g_left, g_right = st.columns([1.6, 1])
    with g_left:
        st.markdown(
            '<div class="greeting-title">Ringkasan Analisis, <span class="greeting-accent">Face Wash Pria</span></div>'
            '<div class="greeting-sub">Perbandingan Random Forest dan SVM untuk klasifikasi tingkat kelarisan produk di Lazada Indonesia.</div>',
            unsafe_allow_html=True,
        )
    with g_right:
        st.markdown(
            f"""
            <div class="stat-inline">
              <div><div class="stat-num">{total_prod:,}</div><div class="stat-lbl">Total Produk</div></div>
              <div><div class="stat-num">{brand_total}</div><div class="stat-lbl">Merek Terdeteksi</div></div>
              <div><div class="stat-num">{test_count}</div><div class="stat-lbl">Sampel Uji</div></div>
            </div>
            """.replace(",", "."),
            unsafe_allow_html=True,
        )

    # Segmented Class Proportion Strip (like Peoplexio's Interviews / Hired / Project time / Output)
    cls_counts = df_rich["kelas_kelarisan"].value_counts()
    pct_rendah = cls_counts.get("Rendah", 0) / total_prod * 100
    pct_sedang = cls_counts.get("Sedang", 0) / total_prod * 100
    pct_tinggi = cls_counts.get("Tinggi", 0) / total_prod * 100
    st.markdown(
        f"""
        <div class="seg-strip">
          <div class="seg-item">
            <div class="seg-label">Kelas Tinggi</div>
            <div class="seg-pill seg-dark">{pct_tinggi:.1f}% ({cls_counts.get("Tinggi", 0)} produk)</div>
          </div>
          <div class="seg-item">
            <div class="seg-label">Kelas Sedang</div>
            <div class="seg-pill seg-violet">{pct_sedang:.1f}% ({cls_counts.get("Sedang", 0)} produk)</div>
          </div>
          <div class="seg-item">
            <div class="seg-label">Kelas Rendah</div>
            <div class="seg-pill seg-soft">{pct_rendah:.1f}% ({cls_counts.get("Rendah", 0)} produk)</div>
          </div>
          <div class="seg-item">
            <div class="seg-label">Model Unggul</div>
            <div class="seg-pill seg-outline">{winner_name} · F1 {winner_f1:.3f}</div>
          </div>
        </div>
        """,
        unsafe_allow_html=True,
    )

    # 4-Column Asymmetric Bento Row (Photo Card + Bar Chart + Radial Gauge + Dark Checklist Card)
    b1, b2, b3, b4 = st.columns([1.05, 1.25, 0.95, 1.0])

    with b1:
        img_b64 = get_base64_image(os.path.join(ROOT_DIR, "assets", "hero_facewash.jpg"))
        top_row = valid_price_df.sort_values("Terjual", ascending=False).iloc[0]
        top_brand = top_row["Brand"] if top_row["Brand"] != "Lainnya" else "Produk Terlaris"
        top_price = format_currency(float(top_row["Harga"]))
        top_sold = f"{int(top_row['Terjual']):,}".replace(",", ".")
        img_src = f"data:image/jpeg;base64,{img_b64}" if img_b64 else ""
        st.markdown(
            f"""
            <div class="photo-card">
              <img src="{img_src}" alt="Produk Face Wash Pria" />
              <div class="photo-overlay">
                <div>
                  <div style="font-weight:700;font-size:1.05rem;">{top_brand}</div>
                  <div style="font-size:0.78rem;opacity:0.86;">{top_sold} unit terjual</div>
                </div>
                <div class="photo-badge">{top_price}</div>
              </div>
            </div>
            """,
            unsafe_allow_html=True,
        )

    with b2:
        st.markdown('<div class="bento-card">', unsafe_allow_html=True)
        st.markdown("**8 Merek Terbanyak di Dataset**")
        top_brands = df_rich[df_rich["Brand"] != "Lainnya"]["Brand"].value_counts().head(8)
        fig_b = px.bar(
            x=top_brands.index,
            y=top_brands.values,
            labels={"x": "", "y": "Produk"},
            color_discrete_sequence=[VIOLET_COLOR],
        )
        fig_b.update_traces(marker_line_width=0)
        fig_b.update_layout(
            height=215,
            margin=dict(l=6, r=6, t=8, b=6),
            plot_bgcolor="rgba(0,0,0,0)",
            paper_bgcolor="rgba(0,0,0,0)",
            xaxis_tickangle=-25,
        )
        st.plotly_chart(fig_b, use_container_width=True)
        st.markdown("</div>", unsafe_allow_html=True)

    with b3:
        st.markdown('<div class="bento-card">', unsafe_allow_html=True)
        st.markdown("**Performa Model Terbaik**")
        fig_gauge = go.Figure(
            go.Pie(
                values=[winner_acc, max(0.0, 1.0 - winner_acc)],
                hole=0.74,
                marker_colors=[VIOLET_COLOR, "#EFEDF8"],
                textinfo="none",
                hoverinfo="skip",
                sort=False,
            )
        )
        fig_gauge.update_layout(
            height=195,
            margin=dict(l=10, r=10, t=10, b=10),
            showlegend=False,
            paper_bgcolor="rgba(0,0,0,0)",
            annotations=[
                dict(
                    text=f"<b>{winner_acc:.1%}</b><br><span style='font-size:11px;color:#64748B'>Akurasi</span>",
                    x=0.5,
                    y=0.5,
                    font_size=20,
                    font_color="#1E1B4B",
                    showarrow=False,
                )
            ],
        )
        st.plotly_chart(fig_gauge, use_container_width=True)
        st.caption(f"Algoritma unggul: {winner_name}")
        st.markdown("</div>", unsafe_allow_html=True)

    with b4:
        model_ready = comp is not None
        shap_ready = st.session_state.shap_result is not None and st.session_state.shap_result.get("status") == "success"
        st.markdown(
            f"""
            <div class="bento-dark">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.8rem;">
                <span style="font-weight:700;font-size:1rem;">Status Pipeline</span>
                <span style="font-size:0.85rem;color:#C4B5FD;font-weight:600;">{"4/4" if (model_ready and shap_ready) else "2/4"}</span>
              </div>
              <div class="task-row"><span>Dataset Lazada ({total_prod:,} baris)</span><span class="task-check">✓</span></div>
              <div class="task-row"><span>Ekstraksi 12 Fitur Produk</span><span class="task-check">✓</span></div>
              <div class="task-row"><span>Model RF & SVM (.joblib)</span><span class="task-check">{"✓" if model_ready else "·"}</span></div>
              <div class="task-row"><span>SHAP Feature Importance</span><span class="task-check">{"✓" if shap_ready else "·"}</span></div>
            </div>
            """.replace(",", "."),
            unsafe_allow_html=True,
        )

    st.write("")

    # Bento Row 2: Model Summary Table + Sample Products
    r2_left, r2_right = st.columns([1.25, 1])
    with r2_left:
        st.subheader("Ringkasan Performa Model")
        if comp is not None:
            rf = comp["random_forest"]
            svm = comp["svm"]
            rf_time_str = "Model Tersimpan" if comp.get("loaded_from_disk") else f"{rf['training_time']:.2f} dtk"
            svm_time_str = "Model Tersimpan" if comp.get("loaded_from_disk") else f"{svm['training_time']:.2f} dtk"
            summary_df = pd.DataFrame(
                [
                    {
                        "Algoritma": "Random Forest",
                        "Akurasi": f"{rf['accuracy']:.2%}",
                        "Presisi Macro": f"{rf['precision_macro']:.3f}",
                        "Recall Macro": f"{rf['recall_macro']:.3f}",
                        "F1-Macro": f"{rf['f1_macro']:.3f}",
                        "ROC-AUC": f"{rf['roc_auc_ovr']:.3f}",
                        "Waktu": rf_time_str,
                    },
                    {
                        "Algoritma": "SVM",
                        "Akurasi": f"{svm['accuracy']:.2%}",
                        "Presisi Macro": f"{svm['precision_macro']:.3f}",
                        "Recall Macro": f"{svm['recall_macro']:.3f}",
                        "F1-Macro": f"{svm['f1_macro']:.3f}",
                        "ROC-AUC": f"{svm['roc_auc_ovr']:.3f}",
                        "Waktu": svm_time_str,
                    },
                ]
            )
            st.dataframe(summary_df, use_container_width=True, hide_index=True)
        else:
            st.info("Model belum dilatih. Buka menu **Training** untuk menjalankan pelatihan.")

    with r2_right:
        st.subheader("Sebaran Wilayah Penjual")
        wilayah_counts = df_rich["Wilayah"].value_counts()
        fig_w = px.pie(
            names=wilayah_counts.index,
            values=wilayah_counts.values,
            hole=0.48,
            color_discrete_sequence=["#2B236E", "#7C69EF", "#F57224", "#38BDF8", "#94A3B8", "#CBD5E1"],
        )
        fig_w.update_layout(
            height=220,
            margin=dict(l=6, r=6, t=6, b=6),
            paper_bgcolor="rgba(0,0,0,0)",
        )
        st.plotly_chart(fig_w, use_container_width=True)

    st.subheader("Contoh Produk dalam Dataset")
    sample_cols = st.columns(3)
    for idx, cls_name in enumerate(["Tinggi", "Sedang", "Rendah"]):
        subset = valid_price_df[
            (valid_price_df["kelas_kelarisan"] == cls_name) & (valid_price_df["Brand"] != "Lainnya")
        ]
        if subset.empty:
            subset = df_rich[df_rich["kelas_kelarisan"] == cls_name]
        if not subset.empty:
            row_sample = subset.sort_values("Terjual", ascending=(cls_name == "Rendah")).iloc[0]
            nama_pendek = str(row_sample["Nama_Produk"])
            if len(nama_pendek) > 76:
                nama_pendek = nama_pendek[:73] + "..."
            with sample_cols[idx]:
                render_kpi(
                    f"Kelas {cls_name} · {row_sample['Brand']}",
                    format_currency(float(row_sample["Harga"])),
                    f"{nama_pendek} | Terjual: {int(row_sample['Terjual']):,} | {row_sample['Lokasi']}".replace(",", "."),
                )


# ===========================================================================
# PAGE 2: EKSPLORASI DATA & PASAR
# ===========================================================================
elif selected_page == "Eksplorasi Data & Pasar":
    render_header(
        "Eksplorasi Data dan Lanskap Pasar",
        "Telusuri data produk mentah, distribusi harga, performa merek, kandungan aktif, dan sebaran lokasi toko.",
    )

    tab1, tab2, tab3 = st.tabs(["Data Produk", "Harga & Penjualan", "Merek & Kandungan"])

    with tab1:
        f1, f2, f3 = st.columns(3)
        with f1:
            search_q = st.text_input("Cari nama produk", placeholder="Contoh: kahf, niacinamide, acne")
        with f2:
            brand_opts = ["Semua"] + sorted(df_rich["Brand"].unique().tolist())
            sel_brand = st.selectbox("Filter merek", brand_opts)
        with f3:
            cls_opts = ["Semua"] + CLASS_ORDER
            sel_cls = st.selectbox("Filter kelas kelarisan", cls_opts)

        filtered = df_rich.copy()
        if search_q:
            filtered = filtered[filtered["Nama_Produk"].str.contains(search_q, case=False, na=False)]
        if sel_brand != "Semua":
            filtered = filtered[filtered["Brand"] == sel_brand]
        if sel_cls != "Semua":
            filtered = filtered[filtered["kelas_kelarisan"] == sel_cls]

        st.caption(f"Menampilkan {len(filtered):,} dari {len(df_rich):,} produk.".replace(",", "."))
        display_cols = [
            "Nama_Produk",
            "Brand",
            "Harga",
            "Terjual",
            "kelas_kelarisan",
            "Lokasi",
            "Kandungan_Utama",
            "Target_Kulit",
        ]
        st.dataframe(filtered[display_cols].head(300), use_container_width=True, hide_index=True)

    with tab2:
        c1, c2 = st.columns(2)
        with c1:
            fig_hp = px.histogram(
                valid_price_df,
                x="Harga",
                nbins=40,
                title="Distribusi Harga Produk (Rp1.000 - Rp500.000)",
                labels={"Harga": "Harga (Rp)"},
                color_discrete_sequence=[SVM_COLOR],
            )
            fig_hp.update_layout(height=340, margin=dict(l=10, r=10, t=40, b=10))
            st.plotly_chart(fig_hp, use_container_width=True)
        with c2:
            fig_box = px.box(
                valid_price_df,
                x="kelas_kelarisan",
                y="Harga",
                category_orders={"kelas_kelarisan": CLASS_ORDER},
                title="Sebaran Harga per Kelas Kelarisan",
                labels={"kelas_kelarisan": "Kelas Kelarisan", "Harga": "Harga (Rp)"},
                color="kelas_kelarisan",
                color_discrete_map={"Rendah": "#94A3B8", "Sedang": VIOLET_COLOR, "Tinggi": RF_COLOR},
            )
            fig_box.update_layout(showlegend=False, height=340, margin=dict(l=10, r=10, t=40, b=10))
            st.plotly_chart(fig_box, use_container_width=True)

        st.subheader("Performa Berdasarkan Atribut Toko & Promo")
        a1, a2, a3 = st.columns(3)
        with a1:
            off_stats = df_rich.groupby("Is_Official_Store")["Terjual"].median().reset_index()
            off_stats["Label"] = off_stats["Is_Official_Store"].map({0: "Non-Official", 1: "Official Store"})
            fig_off = px.bar(
                off_stats, x="Label", y="Terjual", title="Median Terjual: Official vs Non-Official",
                color_discrete_sequence=[RF_COLOR],
            )
            fig_off.update_layout(height=280, margin=dict(l=10, r=10, t=40, b=10))
            st.plotly_chart(fig_off, use_container_width=True)
        with a2:
            bnd_stats = df_rich.groupby("Is_Bundle")["Terjual"].median().reset_index()
            bnd_stats["Label"] = bnd_stats["Is_Bundle"].map({0: "Satuan", 1: "Paket / Bundle"})
            fig_bnd = px.bar(
                bnd_stats, x="Label", y="Terjual", title="Median Terjual: Satuan vs Bundle",
                color_discrete_sequence=[SVM_COLOR],
            )
            fig_bnd.update_layout(height=280, margin=dict(l=10, r=10, t=40, b=10))
            st.plotly_chart(fig_bnd, use_container_width=True)
        with a3:
            wil_stats = df_rich.groupby("Wilayah")["Terjual"].median().sort_values(ascending=False).reset_index()
            fig_wil = px.bar(
                wil_stats, x="Wilayah", y="Terjual", title="Median Terjual per Wilayah",
                color_discrete_sequence=[VIOLET_COLOR],
            )
            fig_wil.update_layout(height=280, margin=dict(l=10, r=10, t=40, b=10))
            st.plotly_chart(fig_wil, use_container_width=True)

    with tab3:
        m1, m2 = st.columns(2)
        with m1:
            brand_perf = (
                df_rich[df_rich["Brand"] != "Lainnya"]
                .groupby("Brand")
                .agg(Produk=("Nama_Produk", "count"), Total_Terjual=("Terjual", "sum"))
                .sort_values("Total_Terjual", ascending=False)
                .head(12)
                .reset_index()
            )
            fig_bp = px.bar(
                brand_perf.sort_values("Total_Terjual"),
                x="Total_Terjual",
                y="Brand",
                orientation="h",
                title="12 Merek dengan Akumulasi Penjualan Tertinggi",
                labels={"Total_Terjual": "Total Unit Terjual", "Brand": "Merek"},
                color_discrete_sequence=[RF_COLOR],
            )
            fig_bp.update_layout(height=380, margin=dict(l=10, r=10, t=40, b=10))
            st.plotly_chart(fig_bp, use_container_width=True)
        with m2:
            ing_perf = (
                df_rich[df_rich["Kandungan_Utama"] != "Umum / Tidak Disebutkan"]
                .groupby("Kandungan_Utama")
                .agg(Produk=("Nama_Produk", "count"), Median_Terjual=("Terjual", "median"))
                .sort_values("Median_Terjual", ascending=True)
                .reset_index()
            )
            fig_ing = px.bar(
                ing_perf,
                x="Median_Terjual",
                y="Kandungan_Utama",
                orientation="h",
                title="Median Terjual Berdasarkan Kandungan Aktif",
                labels={"Median_Terjual": "Median Terjual", "Kandungan_Utama": "Kandungan"},
                color_discrete_sequence=[SVM_COLOR],
            )
            fig_ing.update_layout(height=380, margin=dict(l=10, r=10, t=40, b=10))
            st.plotly_chart(fig_ing, use_container_width=True)


# ===========================================================================
# PAGE 3: PREPROCESSING & TRAINING
# ===========================================================================
elif selected_page == "Preprocessing & Training":
    render_header(
        "Preprocessing Studio dan Pelatihan Model",
        "Atur ambang batas kelas kelarisan, unggah dataset kustom, dan latih ulang Random Forest serta SVM.",
    )

    with st.expander("Unggah Dataset Baru (Opsional)", expanded=False):
        uploaded = st.file_uploader(
            "Pilih file .xlsx atau .csv (kolom wajib: Lokasi, Nama_Produk, Harga, Terjual)",
            type=["xlsx", "csv"],
        )
        if uploaded is not None:
            try:
                u_orig, u_rich, u_meta = process_uploaded_dataset(
                    uploaded, st.session_state.low_thresh, st.session_state.high_thresh
                )
                st.session_state.uploaded_df_tuple = (u_orig, u_rich, u_meta)
                st.success(f"Dataset {uploaded.name} dimuat ({len(u_rich)} baris). Silakan jalankan pelatihan di bawah.")
            except Exception as exc:
                st.error(f"Gagal membaca file: {exc}")

    col_cfg, col_info = st.columns([1.1, 1])
    with col_cfg:
        st.subheader("Konfigurasi Pipeline")
        low_t = st.number_input("Batas atas kelas Rendah (< unit)", min_value=1, max_value=200, value=st.session_state.low_thresh)
        high_t = st.number_input("Batas bawah kelas Tinggi (> unit)", min_value=low_t + 10, max_value=5000, value=max(st.session_state.high_thresh, low_t + 10))
        test_ratio = st.slider("Proporsi Data Uji (Test Split)", min_value=0.1, max_value=0.4, value=0.2, step=0.05)
        use_smote = st.checkbox("Gunakan SMOTE untuk menyeimbangkan kelas latih", value=True)
        mode_pilihan = st.radio(
            "Mode Pencarian Hyperparameter (GridSearchCV)",
            ["Mode Cepat (disarankan untuk demo interaktif)", "GridSearch Penuh (lebih teliti, butuh waktu lebih lama)"],
            index=0,
        )
        fast_mode = mode_pilihan.startswith("Mode Cepat")

        if st.button("Jalankan Preprocessing & Training", type="primary", use_container_width=True):
            try:
                st.session_state.low_thresh = int(low_t)
                st.session_state.high_thresh = int(high_t)
                if st.session_state.uploaded_df_tuple is not None:
                    _, df_reloaded, _ = st.session_state.uploaded_df_tuple
                    df_reloaded, _ = enrich_dataset(df_reloaded, low_thresh=int(low_t), high_thresh=int(high_t))
                else:
                    _, df_reloaded, _, _ = load_default_dataset(int(low_t), int(high_t))
                with st.spinner("Sedang membersihkan data dan melatih Random Forest + SVM..."):
                    run_training_pipeline(
                        df_reloaded,
                        test_size=test_ratio,
                        use_smote=use_smote,
                        fast_mode=fast_mode,
                    )
                st.success("Pelatihan selesai. Hasil tersedia di menu Komparasi.")
            except Exception as exc:
                st.error(f"Terjadi kendala saat pelatihan model: {exc}")

    with col_info:
        st.subheader("Fitur yang Digunakan Model")
        st.write(
            "Kolom `Terjual` tidak dimasukkan sebagai fitur input untuk mencegah kebocoran target (*data leakage*). "
            "Model belajar memprediksi `kelas_kelarisan` dari 12 atribut produk berikut:"
        )
        feat_desc = pd.DataFrame(
            [
                ("Harga", "Harga produk (Rp)"),
                ("Volume_ml", "Ukuran kemasan dalam ml/gram"),
                ("Has_Volume_Info", "Apakah ukuran dicantumkan di judul"),
                ("Is_Bundle", "Indikasi paket / twin pack / isi 2"),
                ("Is_Official_Store", "Penjual berstatus Official Store"),
                ("Has_Promo_Tag", "Kata kunci promo/diskon pada judul"),
                ("Panjang_Judul", "Jumlah karakter judul produk"),
                ("Jumlah_Kata", "Jumlah kata pada judul produk"),
                ("Brand", "Merek yang terdeteksi dari judul"),
                ("Kandungan_Utama", "Bahan aktif utama (Niacinamide, BHA, dll)"),
                ("Target_Kulit", "Klaim manfaat kulit (jerawat, berminyak, dll)"),
                ("Wilayah", "Kelompok wilayah lokasi penjual"),
            ],
            columns=["Fitur", "Keterangan"],
        )
        st.dataframe(feat_desc, use_container_width=True, hide_index=True)

    if st.session_state.prep_result is not None:
        st.subheader("Log Preprocessing Terbaru")
        prep_res = st.session_state.prep_result
        c_a, c_b = st.columns(2)
        with c_a:
            st.metric("Jumlah Data Latih (X_train)", f"{prep_res['X_train_shape'][0]} baris")
        with c_b:
            st.metric("Jumlah Data Uji (X_test)", f"{prep_res['X_test_shape'][0]} baris")
        with st.expander("Lihat detail log preprocessing", expanded=False):
            st.code("\n".join(prep_res["log"]), language="text")


# ===========================================================================
# PAGE 4: PERBANDINGAN RF vs SVM
# ===========================================================================
elif selected_page == "Perbandingan RF vs SVM":
    render_header(
        "Perbandingan Performa Random Forest vs SVM",
        "Evaluasi metrik klasifikasi multi-kelas, stabilitas validasi silang, dan confusion matrix pada data uji.",
    )

    if st.session_state.train_comparison is None:
        st.warning("Model belum tersedia. Jalankan pelatihan di menu **Training**.")
        st.stop()

    comp = st.session_state.train_comparison
    rf = comp["random_forest"]
    svm = comp["svm"]

    c1, c2, c3, c4 = st.columns(4)
    with c1:
        render_kpi("Akurasi RF vs SVM", f"{rf['accuracy']:.1%} vs {svm['accuracy']:.1%}", "Pada data uji (20%)")
    with c2:
        render_kpi("F1-Macro RF vs SVM", f"{rf['f1_macro']:.3f} vs {svm['f1_macro']:.3f}", f"Unggul: {comp['winner_name']}")
    with c3:
        render_kpi("ROC-AUC OvR", f"{rf['roc_auc_ovr']:.3f} vs {svm['roc_auc_ovr']:.3f}", "RF vs SVM")
    with c4:
        waktu_label = "Dimuat dari .joblib" if comp.get("loaded_from_disk") else f"{rf['training_time']:.1f}s vs {svm['training_time']:.1f}s"
        render_kpi("Sumber / Waktu", waktu_label, "Random Forest & SVM")

    st.write("")
    metrics_chart_df = pd.DataFrame(
        {
            "Metrik": ["Akurasi", "Presisi Macro", "Recall Macro", "F1-Macro", "ROC-AUC"] * 2,
            "Skor": [
                rf["accuracy"], rf["precision_macro"], rf["recall_macro"], rf["f1_macro"], rf["roc_auc_ovr"],
                svm["accuracy"], svm["precision_macro"], svm["recall_macro"], svm["f1_macro"], svm["roc_auc_ovr"],
            ],
            "Model": ["Random Forest"] * 5 + ["SVM"] * 5,
        }
    )
    fig_comp = px.bar(
        metrics_chart_df,
        x="Metrik",
        y="Skor",
        color="Model",
        barmode="group",
        title="Perbandingan Metrik Evaluasi",
        color_discrete_map={"Random Forest": RF_COLOR, "SVM": SVM_COLOR},
        text_auto=".3f",
    )
    fig_comp.update_layout(yaxis_range=[0, 1], height=380)
    st.plotly_chart(fig_comp, use_container_width=True)

    st.subheader("Confusion Matrix")
    encoders = st.session_state.prep_studio.encoders
    target_labels = encoders["kelas_kelarisan"].classes_.tolist() if "kelas_kelarisan" in encoders else CLASS_ORDER

    cm1, cm2 = st.columns(2)
    with cm1:
        fig_cm_rf = px.imshow(
            rf["confusion_matrix"],
            x=target_labels,
            y=target_labels,
            text_auto=True,
            color_continuous_scale="Oranges",
            title="Confusion Matrix - Random Forest",
            labels={"x": "Prediksi", "y": "Aktual"},
        )
        fig_cm_rf.update_layout(height=360)
        st.plotly_chart(fig_cm_rf, use_container_width=True)
    with cm2:
        fig_cm_svm = px.imshow(
            svm["confusion_matrix"],
            x=target_labels,
            y=target_labels,
            text_auto=True,
            color_continuous_scale="Blues",
            title="Confusion Matrix - SVM",
            labels={"x": "Prediksi", "y": "Aktual"},
        )
        fig_cm_svm.update_layout(height=360)
        st.plotly_chart(fig_cm_svm, use_container_width=True)

    p1, p2 = st.columns(2)
    with p1:
        st.markdown("**Hyperparameter - Random Forest**")
        st.json(rf["best_params"])
    with p2:
        st.markdown("**Hyperparameter - SVM**")
        st.json(svm["best_params"])


# ===========================================================================
# PAGE 5: INTERPRETASI & ERROR ANALYSIS
# ===========================================================================
elif selected_page == "Interpretasi & Error Analysis":
    render_header(
        "Interpretasi Fitur (SHAP) dan Analisis Kesalahan",
        "Lihat faktor apa yang paling memengaruhi prediksi model serta sampel yang keliru diklasifikasikan.",
    )

    if st.session_state.train_comparison is None:
        st.warning("Model belum tersedia. Jalankan pelatihan di menu **Training**.")
        st.stop()

    trainer = st.session_state.model_trainer
    prep = st.session_state.prep_studio
    shap_res = st.session_state.shap_result
    perm_imp = st.session_state.perm_importance

    c1, c2 = st.columns(2)
    with c1:
        st.subheader("SHAP Global Feature Importance")
        if shap_res and shap_res.get("status") == "success":
            shap_df = pd.DataFrame(shap_res["feature_importance"]).sort_values("importance", ascending=True)
            fig_shap = px.bar(
                shap_df,
                x="importance",
                y="feature",
                orientation="h",
                labels={"importance": "Rata-rata |SHAP Value|", "feature": "Fitur"},
                color_discrete_sequence=[RF_COLOR],
            )
            fig_shap.update_layout(height=380, margin=dict(l=10, r=10, t=10, b=10))
            st.plotly_chart(fig_shap, use_container_width=True)
        else:
            st.info("Nilai SHAP belum tersedia.")

    with c2:
        st.subheader("Permutation Importance (Data Uji)")
        if perm_imp:
            perm_df = pd.DataFrame(perm_imp).sort_values("importance", ascending=True)
            fig_perm = px.bar(
                perm_df,
                x="importance",
                y="feature",
                orientation="h",
                labels={"importance": "Penurunan Skor", "feature": "Fitur"},
                color_discrete_sequence=[SVM_COLOR],
            )
            fig_perm.update_layout(height=380, margin=dict(l=10, r=10, t=10, b=10))
            st.plotly_chart(fig_perm, use_container_width=True)
        else:
            st.info("Permutation importance belum tersedia.")

    st.subheader("Sampel Salah Prediksi (Error Analysis)")
    best_name = trainer.best_model_name
    preds, probas = trainer.predict(best_name, prep.X_test_scaled)
    le_target = prep.encoders["kelas_kelarisan"]
    y_true_labels = le_target.inverse_transform(prep.y_test)
    y_pred_labels = le_target.inverse_transform(preds)

    err_df = prep.X_test.copy()
    err_df["Aktual"] = y_true_labels
    err_df["Prediksi"] = y_pred_labels
    err_df["Keyakinan"] = np.max(probas, axis=1).round(3)
    misclassified = err_df[err_df["Aktual"] != err_df["Prediksi"]]

    st.caption(
        f"Dari {len(err_df)} data uji, terdapat {len(misclassified)} sampel ({len(misclassified)/len(err_df):.1%}) "
        f"yang diprediksi berbeda oleh {st.session_state.train_comparison['winner_name']}."
    )
    st.dataframe(misclassified.head(50), use_container_width=True, hide_index=True)


# ===========================================================================
# PAGE 6: SIMULASI PREDIKSI
# ===========================================================================
elif selected_page == "Simulasi Prediksi":
    render_header(
        "Simulasi Prediksi Kelarisan Produk",
        "Uji kombinasi harga, merek, kandungan, dan strategi listing untuk melihat estimasi kelas kelarisan.",
    )

    if st.session_state.train_comparison is None:
        st.warning("Model belum tersedia. Jalankan pelatihan di menu **Training**.")
        st.stop()

    prep = st.session_state.prep_studio
    trainer = st.session_state.model_trainer
    encoders = prep.encoders

    with st.form("simulasi_form"):
        c1, c2, c3 = st.columns(3)
        with c1:
            harga = st.number_input("Harga Produk (Rp)", min_value=5000, max_value=500000, value=35000, step=1000)
            volume = st.number_input("Volume Kemasan (ml/g)", min_value=10, max_value=500, value=100, step=10)
            brand = st.selectbox("Merek", encoders["Brand"].classes_.tolist())
        with c2:
            kandungan = st.selectbox("Kandungan Utama", encoders["Kandungan_Utama"].classes_.tolist())
            target_kulit = st.selectbox("Target Kulit", encoders["Target_Kulit"].classes_.tolist())
            wilayah = st.selectbox("Wilayah Toko", encoders["Wilayah"].classes_.tolist())
        with c3:
            is_official = st.checkbox("Official Store", value=True)
            is_bundle = st.checkbox("Paket / Bundle", value=False)
            has_promo = st.checkbox("Tag Promo / Diskon", value=True)
            panjang_judul = st.slider("Panjang Judul (karakter)", 20, 220, 95)
            jumlah_kata = st.slider("Jumlah Kata di Judul", 3, 35, 14)

        submitted = st.form_submit_button("Hitung Prediksi", type="primary")

    if submitted:
        row = {
            "Harga": float(harga),
            "Volume_ml": float(volume),
            "Has_Volume_Info": 1,
            "Is_Bundle": int(is_bundle),
            "Is_Official_Store": int(is_official),
            "Has_Promo_Tag": int(has_promo),
            "Panjang_Judul": int(panjang_judul),
            "Jumlah_Kata": int(jumlah_kata),
            "Brand": int(encoders["Brand"].transform([brand])[0]),
            "Kandungan_Utama": int(encoders["Kandungan_Utama"].transform([kandungan])[0]),
            "Target_Kulit": int(encoders["Target_Kulit"].transform([target_kulit])[0]),
            "Wilayah": int(encoders["Wilayah"].transform([wilayah])[0]),
        }
        X_in = pd.DataFrame([row])[prep.feature_columns]
        X_scaled = pd.DataFrame(prep.scaler.transform(X_in), columns=prep.feature_columns)

        class_labels = encoders["kelas_kelarisan"].classes_.tolist()
        rf_pred, rf_prob = trainer.predict("random_forest", X_scaled)
        svm_pred, svm_prob = trainer.predict("svm", X_scaled)

        r1, r2 = st.columns(2)
        with r1:
            st.subheader("Prediksi Random Forest")
            st.metric("Kelas Prediksi", class_labels[int(rf_pred[0])])
            prob_df_rf = pd.DataFrame({"Kelas": class_labels, "Probabilitas": rf_prob[0]})
            fig_prf = px.bar(prob_df_rf, x="Kelas", y="Probabilitas", color_discrete_sequence=[RF_COLOR], text_auto=".1%")
            fig_prf.update_layout(yaxis_range=[0, 1], height=260, margin=dict(l=10, r=10, t=10, b=10))
            st.plotly_chart(fig_prf, use_container_width=True)
        with r2:
            st.subheader("Prediksi SVM")
            st.metric("Kelas Prediksi", class_labels[int(svm_pred[0])])
            prob_df_svm = pd.DataFrame({"Kelas": class_labels, "Probabilitas": svm_prob[0]})
            fig_psvm = px.bar(prob_df_svm, x="Kelas", y="Probabilitas", color_discrete_sequence=[SVM_COLOR], text_auto=".1%")
            fig_psvm.update_layout(yaxis_range=[0, 1], height=260, margin=dict(l=10, r=10, t=10, b=10))
            st.plotly_chart(fig_psvm, use_container_width=True)


# ===========================================================================
# PAGE 7: TANYA JAWAB RISET
# ===========================================================================
elif selected_page == "Tanya Jawab Riset":
    render_header(
        "Tanya Jawab Seputar Riset",
        "Ajukan pertanyaan mengenai dataset, alur preprocessing, atau hasil perbandingan Random Forest dan SVM.",
    )

    fi_list = []
    if st.session_state.shap_result and st.session_state.shap_result.get("status") == "success":
        fi_list = st.session_state.shap_result["feature_importance"]

    bot = Chatbot(
        model_results=st.session_state.train_comparison or {},
        data_stats={"total_produk": len(df_rich)},
        feature_importance=fi_list,
    )

    st.caption("Pertanyaan cepat:")
    q_cols = st.columns(4)
    quick_qs = [
        "Akurasi berapa Random Forest?",
        "Model mana yang lebih baik?",
        "Apa saja fitur terpenting?",
        "Bagaimana preprocessing dilakukan?",
    ]
    for idx, q in enumerate(quick_qs):
        if q_cols[idx].button(q, use_container_width=True):
            ans = bot.get_response(q)
            st.session_state.chat_history.append(("user", q))
            st.session_state.chat_history.append(("assistant", ans))

    for role, msg in st.session_state.chat_history:
        with st.chat_message(role):
            st.markdown(msg)

    user_prompt = st.chat_input("Tulis pertanyaan tentang penelitian ini...")
    if user_prompt:
        st.session_state.chat_history.append(("user", user_prompt))
        with st.chat_message("user"):
            st.markdown(user_prompt)
        reply = bot.get_response(user_prompt)
        st.session_state.chat_history.append(("assistant", reply))
        with st.chat_message("assistant"):
            st.markdown(reply)


# ===========================================================================
# PAGE 8: METODOLOGI & CATATAN
# ===========================================================================
elif selected_page == "Metodologi & Catatan":
    render_header(
        "Metodologi dan Keterbatasan Penelitian",
        "Ringkasan alur kerja penelitian, definisi metrik evaluasi, serta batasan data.",
    )

    st.subheader("Alur Penelitian")
    st.markdown(
        """
        1. **Pengumpulan & Pembersihan Data**: Data 4.080 produk face wash pria dari Lazada dibersihkan dari duplikasi, nilai harga diubah menjadi numerik (Rupiah), dan angka penjualan (`3.2K Terjual*`, `349 Terjual`) dikonversi menjadi integer.
        2. **Ekstraksi Fitur**: Dari kolom `Nama_Produk` dan `Lokasi`, sistem mengekstrak merek, ukuran kemasan (ml/g), kandungan aktif, target masalah kulit, status *Official Store*, penanda *bundle*, panjang judul, dan pengelompokan wilayah.
        3. **Pelabelan Target**: Tingkat kelarisan dibagi menjadi tiga kelas (`Rendah`, `Sedang`, `Tinggi`) berdasarkan jumlah unit terjual. Kolom `Terjual` tidak ikut dilatih sebagai fitur agar tidak terjadi *data leakage*.
        4. **Preprocessing & Penyeimbangan Kelas**: Outlier ekstrem pada fitur kontinu ditangani dengan metode IQR, data dibagi 80:20 secara *stratified*, fitur distandarisasi menggunakan `StandardScaler`, dan kelas latih diseimbangkan dengan `SMOTE`.
        5. **Pelatihan & Evaluasi**: Kedua algoritma (`RandomForestClassifier` dan `SVC`) disetel menggunakan `GridSearchCV` dengan *5-fold Stratified Cross-Validation* berdasarkan metrik `F1-Macro`.
        """
    )

    st.subheader("Keterbatasan")
    st.markdown(
        """
        - Dataset awal hanya memuat 4 atribut (`Lokasi`, `Nama_Produk`, `Harga`, `Terjual`) tanpa rating ulasan, jumlah stok, atau pengeluaran iklan toko.
        - Karena informasi seperti ulasan pembeli dan performa iklan tidak tersedia di data mentah, akurasi prediksi murni dari judul, harga, dan lokasi toko memiliki batas wajar dan sangat berguna untuk melihat pola penamaan produk serta strategi harga.
        """
    )
