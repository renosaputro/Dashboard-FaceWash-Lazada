import re
import pandas as pd
import numpy as np
from typing import Tuple, Dict


BRAND_PATTERNS = [
    ("Kahf", r"\bkahf\b"),
    ("Garnier", r"\bgarnier\b"),
    ("Nivea", r"\bnivea\b"),
    ("MS Glow", r"\bms\s*glow\b"),
    ("Ponds", r"\bpond'?s\b"),
    ("Biore", r"\bbiore\b"),
    ("Wardah", r"\bwardah\b"),
    ("Hanasui", r"\bhanasui\b"),
    ("Skintific", r"\bskintific\b"),
    ("Glad2Glow", r"\bglad2glow\b"),
    ("Scora", r"\bscora\b"),
    ("Barber Daily", r"\bbarber\s*daily\b"),
    ("Cloris", r"\bcloris\b"),
    ("Bromen", r"\bbromen\b"),
    ("Somethinc", r"\bsomethinc\b"),
    ("Emina", r"\bemina\b"),
    ("Cetaphil", r"\bcetaphil\b"),
    ("Senka", r"\bsenka\b"),
    ("Vaseline", r"\bvaseline\b"),
    ("Elvicto", r"\belvicto\b"),
    ("Gatsby", r"\bgatsby\b"),
    ("Himalaya", r"\bhimalaya\b"),
    ("Clean & Clear", r"\bclean\s*&?\s*clear\b"),
    ("Kojie San", r"\bkojie\s*san\b"),
]

INGREDIENT_PATTERNS = [
    ("Salicylic Acid / BHA", r"salicylic|bha\b"),
    ("Niacinamide", r"niacinamide"),
    ("Charcoal / Arang", r"charcoal|arang|carbon"),
    ("Clay / Mud", r"\bclay\b|\bmud\b|kaolin"),
    ("Tea Tree", r"tea\s*tree"),
    ("Vitamin C", r"vit(?:amin)?\s*c|ascorb"),
    ("Centella / Cica", r"centella|cica\b"),
    ("Hyaluronic Acid", r"hyaluronic|hyaluron"),
    ("Menthol / Cooling", r"menthol|cooling|icy|ice\b|cool\b"),
]

SKIN_CONCERN_PATTERNS = [
    ("Jerawat / Acne", r"acne|jerawat|pimple|breakout"),
    ("Berminyak / Oil Control", r"oil\s*control|berminyak|sebum|anti\s*minyak|matte"),
    ("Kusam / Brightening", r"bright|cerah|glow|kusam|white|whitening"),
    ("Sensitif / Gentle", r"gentle|sensitif|sensitive|low\s*ph|calm|soothing"),
    ("Pori & Komedo", r"pore|pori|komedo|blackhead|deep\s*clean"),
]


def extract_brand(name: str) -> str:
    text = str(name).lower()
    for brand, pattern in BRAND_PATTERNS:
        if re.search(pattern, text):
            return brand
    return "Lainnya"


def extract_ingredient(name: str) -> str:
    text = str(name).lower()
    for label, pattern in INGREDIENT_PATTERNS:
        if re.search(pattern, text):
            return label
    return "Umum / Tidak Disebutkan"


def extract_skin_concern(name: str) -> str:
    text = str(name).lower()
    for label, pattern in SKIN_CONCERN_PATTERNS:
        if re.search(pattern, text):
            return label
    return "Perawatan Umum"


def extract_volume(name: str) -> float:
    text = str(name).lower()
    match = re.search(r"(\d+(?:[.,]\d+)?)\s*(ml|gr|gram|g)\b", text)
    if match:
        val = float(match.group(1).replace(",", "."))
        if 5 <= val <= 1000:
            return val
    return np.nan


def group_region(lokasi: str) -> str:
    loc = str(lokasi).lower().strip()
    if not loc or "tidak diketahui" in loc:
        return "Tidak Diketahui"
    if any(k in loc for k in ["jakarta", "bogor", "depok", "tangerang", "bekasi"]):
        return "Jabodetabek"
    if any(k in loc for k in ["bandung", "cimahi", "karawang", "cirebon", "sukabumi", "tasikmalaya", "garut", "subang", "purwakarta", "sumedang", "indramayu", "banjar", "ciamis", "kuningan", "majalengka"]):
        return "Jawa Barat"
    if any(k in loc for k in ["semarang", "solo", "surakarta", "yogyakarta", "sleman", "bantul", "magelang", "tegal", "pekalongan", "purwokerto", "banyumas", "kudus", "jepara", "klaten", "cilacap", "kebumen", "pati", "sragen", "karanganyar", "sukoharjo"]):
        return "Jawa Tengah & DIY"
    if any(k in loc for k in ["surabaya", "sidoarjo", "malang", "gresik", "kediri", "mojokerto", "jember", "pasuruan", "banyuwangi", "blitar", "madiun", "tulungagung", "lamongan", "jombang", "probolinggo", "batu"]):
        return "Jawa Timur"
    return "Luar Jawa"


def enrich_dataset(df: pd.DataFrame, low_thresh: int = 15, high_thresh: int = 250) -> Tuple[pd.DataFrame, Dict]:
    """
    Create analytical and ML-ready features from the raw Lazada dataset.
    Returns (enriched_df, metadata).
    """
    out = df.copy()

    out["Brand"] = out["Nama_Produk"].apply(extract_brand)
    out["Kandungan_Utama"] = out["Nama_Produk"].apply(extract_ingredient)
    out["Target_Kulit"] = out["Nama_Produk"].apply(extract_skin_concern)
    out["Wilayah"] = out["Lokasi"].apply(group_region)

    vol = out["Nama_Produk"].apply(extract_volume)
    median_vol = float(vol.median()) if not vol.dropna().empty else 100.0
    out["Has_Volume_Info"] = vol.notna().astype(int)
    out["Volume_ml"] = vol.fillna(median_vol)

    nama_lower = out["Nama_Produk"].astype(str).str.lower()
    out["Is_Bundle"] = nama_lower.str.contains(
        r"\b(?:twin|dual|bundle|paket|combo|isi\s*2|x\s*2|x2|2pcs|3pcs)\b", regex=True
    ).astype(int)
    out["Is_Official_Store"] = nama_lower.str.contains(
        r"\b(?:official\s*store|official)\b", regex=True
    ).astype(int)
    out["Has_Promo_Tag"] = nama_lower.str.contains(
        r"\b(?:sale|promo|diskon|gratis|free|hemat|cashback)\b", regex=True
    ).astype(int)

    out["Panjang_Judul"] = out["Nama_Produk"].astype(str).str.len()
    out["Jumlah_Kata"] = out["Nama_Produk"].astype(str).str.split().str.len()

    def classify_sales(sold: int) -> str:
        if sold < low_thresh:
            return "Rendah"
        elif sold <= high_thresh:
            return "Sedang"
        return "Tinggi"

    out["kelas_kelarisan"] = out["Terjual"].apply(classify_sales)

    meta = {
        "median_volume_ml": median_vol,
        "low_thresh": low_thresh,
        "high_thresh": high_thresh,
        "class_distribution": out["kelas_kelarisan"].value_counts().to_dict(),
    }
    return out, meta


ML_FEATURE_COLUMNS = [
    "Harga",
    "Volume_ml",
    "Has_Volume_Info",
    "Is_Bundle",
    "Is_Official_Store",
    "Has_Promo_Tag",
    "Panjang_Judul",
    "Jumlah_Kata",
    "Brand",
    "Kandungan_Utama",
    "Target_Kulit",
    "Wilayah",
]
