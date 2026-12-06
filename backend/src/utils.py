import logging
import os
import sys
from datetime import datetime
from typing import Any, Dict, List

# Setup logging
log_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'logs')
os.makedirs(log_dir, exist_ok=True)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler(os.path.join(log_dir, 'app.log'), encoding='utf-8'),
        logging.StreamHandler(sys.stdout)
    ]
)

logger = logging.getLogger('facewash_ml')


def log_step(message: str) -> None:
    """Log preprocessing/training step"""
    logger.info(message)


def parse_price(price_str: Any) -> float:
    """Parse price string like 'Rp 45.000' or 'Rp 45.000,00' to float"""
    if price_str is None or (isinstance(price_str, float) and str(price_str).lower() == 'nan'):
        return 0.0
    if isinstance(price_str, (int, float)):
        return float(price_str)
    text = str(price_str).strip()
    # Remove 'Rp', 'rp', dots, spaces, commas as thousand separators
    text = text.replace('Rp', '').replace('rp', '').replace('RP', '')
    text = text.replace('.', '').replace(',', '.').strip()
    try:
        return float(text)
    except ValueError:
        return 0.0


def parse_sold(sold_str: Any) -> int:
    """Parse sold string like '3.2K Terjual*', '1,2rb terjual', '500 terjual', '1,5jt' to int."""
    if sold_str is None or (isinstance(sold_str, float) and str(sold_str).lower() == 'nan'):
        return 0
    if isinstance(sold_str, (int, float)):
        return int(sold_str)
    text = str(sold_str).strip().lower()
    text = text.replace('*', '').replace('terjual', '').replace('sold', '').replace('+', '').strip()

    multiplier = 1
    if 'jt' in text:
        multiplier = 1_000_000
        text = text.replace('jt', '')
    elif 'rb' in text:
        multiplier = 1_000
        text = text.replace('rb', '')
    elif 'k' in text:
        multiplier = 1_000
        text = text.replace('k', '')

    text = text.replace(',', '.').strip()
    try:
        return int(round(float(text) * multiplier))
    except ValueError:
        return 0


def parse_rating(rating_str: Any) -> float:
    """Parse rating string to float"""
    if rating_str is None:
        return 0.0
    if isinstance(rating_str, (int, float)):
        return float(rating_str)
    text = str(rating_str).strip()
    # Extract number from strings like "4.5", "4,5", "4.5 / 5"
    text = text.replace(',', '.')
    # Take first number found
    import re
    match = re.search(r'[\d]+[.,]?[\d]*', text)
    if match:
        try:
            return float(match.group())
        except ValueError:
            return 0.0
    return 0.0


def safe_divide(a: float, b: float) -> float:
    """Safe division avoiding zero division"""
    if b == 0:
        return 0.0
    return a / b


def format_currency(amount: float) -> str:
    """Format amount to Indonesian currency format"""
    return f"Rp {amount:,.0f}".replace(',', '.')


def get_file_size_mb(filepath: str) -> float:
    """Get file size in MB"""
    if os.path.exists(filepath):
        return os.path.getsize(filepath) / (1024 * 1024)
    return 0.0