"""
Feature Engineering Engine for Fraud Risk Scoring.
Extracts numerical & categorical representations for ML models.
"""
import math
import re
from datetime import datetime
from typing import Dict, Any, List, Union
import numpy as np
import pandas as pd

# High-risk category definitions and weights
HIGH_RISK_CATEGORIES = {
    "crypto": 0.88,
    "cryptocurrency": 0.88,
    "gambling": 0.82,
    "casino": 0.82,
    "betting": 0.80,
    "wire transfer": 0.75,
    "international wire": 0.85,
    "gift cards": 0.78,
    "prepaid cards": 0.72,
    "jewelry": 0.65,
    "luxury goods": 0.60,
    "electronics": 0.52,
    "peer-to-peer": 0.58,
    "p2p transfer": 0.58,
    "online gaming": 0.50,
    "travel & flight": 0.40,
    "hospitality": 0.30,
    "supermarket": 0.10,
    "groceries": 0.10,
    "utilities": 0.05,
    "subscription": 0.15,
    "dining": 0.12,
    "gas station": 0.25,
    "retail": 0.20,
}

HIGH_RISK_PAYMENT_METHODS = {
    "crypto": 0.85,
    "cryptocurrency": 0.85,
    "wire transfer": 0.70,
    "international wire": 0.80,
    "prepaid card": 0.65,
    "virtual card": 0.50,
    "credit card": 0.30,
    "debit card": 0.18,
    "apple pay": 0.12,
    "google pay": 0.12,
    "ach transfer": 0.22,
    "bank transfer": 0.28,
}

HIGH_RISK_LOCATIONS = {
    "offshore": 0.90,
    "anonymous proxy": 0.95,
    "vpn": 0.85,
    "high-risk intl": 0.80,
    "cross-border": 0.65,
    "international": 0.55,
    "cayman islands": 0.75,
    "panama": 0.70,
    "seychelles": 0.75,
    "cyprus": 0.60,
    "domestic": 0.10,
    "us": 0.10,
    "uk": 0.10,
    "ca": 0.10,
    "eu": 0.12,
    "au": 0.10,
}

FEATURE_COLUMNS = [
    "amount_raw",
    "log_amount",
    "is_micro_amount",
    "is_high_amount",
    "is_very_high_amount",
    "is_round_amount",
    "hour_of_day",
    "hour_sin",
    "hour_cos",
    "is_late_night",
    "day_of_week",
    "is_weekend",
    "category_risk_score",
    "payment_risk_score",
    "location_risk_score",
    "is_cross_border",
    "merchant_name_length",
    "merchant_has_digit",
    "user_burst_count"
]


def parse_timestamp_safe(ts_val: Any) -> datetime:
    """Safely parse various datetime formats or return default."""
    if isinstance(ts_val, datetime):
        return ts_val
    if isinstance(ts_val, (int, float)):
        # Epoch timestamp
        try:
            if ts_val > 1e11:  # milliseconds
                return datetime.fromtimestamp(ts_val / 1000.0)
            return datetime.fromtimestamp(ts_val)
        except Exception:
            return datetime.now()
            
    if not ts_val or pd.isna(ts_val):
        return datetime.now()
        
    s = str(ts_val).strip()
    # Try multiple standard formats
    for fmt in (
        "%Y-%m-%d %H:%M:%S",
        "%Y-%m-%dT%H:%M:%S",
        "%Y-%m-%d %H:%M:%SZ",
        "%Y-%m-%dT%H:%M:%SZ",
        "%Y-%m-%d",
        "%m/%d/%Y %H:%M",
        "%m/%d/%Y %H:%M:%S",
        "%d/%m/%Y %H:%M",
        "%d-%m-%Y %H:%M:%S",
    ):
        try:
            return datetime.strptime(s.split(".")[0], fmt)
        except ValueError:
            continue
            
    # Fallback with pandas
    try:
        dt = pd.to_datetime(s)
        return dt.to_pydatetime()
    except Exception:
        return datetime.now()


def get_category_risk(cat_str: Any) -> float:
    if not cat_str or pd.isna(cat_str):
        return 0.30
    s = str(cat_str).strip().lower()
    for key, val in HIGH_RISK_CATEGORIES.items():
        if key in s:
            return val
    return 0.25


def get_payment_risk(pm_str: Any) -> float:
    if not pm_str or pd.isna(pm_str):
        return 0.25
    s = str(pm_str).strip().lower()
    for key, val in HIGH_RISK_PAYMENT_METHODS.items():
        if key in s:
            return val
    return 0.25


def get_location_risk(loc_str: Any) -> float:
    if not loc_str or pd.isna(loc_str):
        return 0.20
    s = str(loc_str).strip().lower()
    for key, val in HIGH_RISK_LOCATIONS.items():
        if key in s:
            return val
    return 0.18


def extract_features_single(row: Dict[str, Any], user_burst_map: Dict[str, int] = None) -> np.ndarray:
    """Extract 1D feature vector for a single transaction dictionary."""
    # Amount features
    try:
        amount = float(row.get("amount", 0.0))
    except (ValueError, TypeError):
        amount = 0.0
    amount = max(0.01, amount)
    log_amount = math.log1p(amount)
    is_micro = 1.0 if amount < 5.0 else 0.0
    is_high = 1.0 if amount > 1000.0 else 0.0
    is_very_high = 1.0 if amount > 3000.0 else 0.0
    is_round = 1.0 if (amount >= 50.0 and amount % 50.0 == 0.0) else 0.0

    # Timestamp features
    dt = parse_timestamp_safe(row.get("timestamp"))
    hour = dt.hour
    hour_sin = math.sin(2 * math.pi * hour / 24.0)
    hour_cos = math.cos(2 * math.pi * hour / 24.0)
    is_late_night = 1.0 if (hour >= 0 and hour <= 5) or (hour >= 23) else 0.0
    day_of_week = float(dt.weekday())
    is_weekend = 1.0 if day_of_week >= 5 else 0.0

    # Categorical risk proxies
    cat_risk = get_category_risk(row.get("category"))
    pm_risk = get_payment_risk(row.get("payment_method"))
    loc_risk = get_location_risk(row.get("location"))
    is_cross_border = 1.0 if loc_risk >= 0.50 else 0.0

    # Merchant string heuristics
    merchant_str = str(row.get("merchant", "")).strip()
    merchant_len = float(len(merchant_str))
    has_digit = 1.0 if bool(re.search(r"\d", merchant_str)) else 0.0

    # User velocity proxy
    user_id = str(row.get("user_id", "")).strip()
    burst_count = float(user_burst_map.get(user_id, 1)) if user_burst_map and user_id else 1.0

    vec = [
        amount,
        log_amount,
        is_micro,
        is_high,
        is_very_high,
        is_round,
        float(hour),
        hour_sin,
        hour_cos,
        is_late_night,
        day_of_week,
        is_weekend,
        cat_risk,
        pm_risk,
        loc_risk,
        is_cross_border,
        merchant_len,
        has_digit,
        burst_count
    ]
    return np.array(vec, dtype=np.float32)


def extract_features_df(df: pd.DataFrame) -> pd.DataFrame:
    """Extract complete feature matrix for a pandas DataFrame of transactions."""
    # Precompute user velocity bursts
    user_burst_map = {}
    if "user_id" in df.columns:
        counts = df["user_id"].value_counts().to_dict()
        user_burst_map = {str(k): int(v) for k, v in counts.items()}

    records = df.to_dict(orient="records")
    features_list = [extract_features_single(r, user_burst_map) for r in records]
    
    feat_df = pd.DataFrame(features_list, columns=FEATURE_COLUMNS)
    return feat_df
