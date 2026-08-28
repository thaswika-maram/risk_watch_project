"""
Configuration and canonical schema settings for RiskWatch.
"""
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
SAVED_MODELS_DIR = BASE_DIR / "saved_models"
SAVED_MODELS_DIR.mkdir(parents=True, exist_ok=True)
TEST_DATA_DIR = BASE_DIR / "test_data"
TEST_DATA_DIR.mkdir(parents=True, exist_ok=True)

MODEL_PATH = SAVED_MODELS_DIR / "fraud_model.joblib"
EVAL_METRICS_PATH = SAVED_MODELS_DIR / "eval_metrics.json"

APP_NAME = "RiskWatch — AI Fraud Risk Detector"
APP_VERSION = "1.0.0"
APP_DESCRIPTION = "Defense-only AI Risk Management & Fraud Detection Platform"

# Explicit False-Positive vs False-Negative Cost Parameters (Default business baseline)
DEFAULT_FP_COST = 25.0         # Estimated cost per False Positive (Analyst manual review + customer friction)
DEFAULT_AVG_FRAUD_LOSS = 420.0 # Estimated cost per False Negative (Average direct financial fraud loss)
DEFAULT_THRESHOLD = 0.42       # Default operational risk decision threshold

# Canonical transaction schema definition
CANONICAL_FIELDS = {
    "transaction_id": {
        "required": False,
        "type": "string",
        "description": "Unique identifier for the transaction",
        "aliases": ["txn_id", "tx_id", "transaction_id", "id", "trans_id", "reference", "ref_no", "order_id", "txid"]
    },
    "timestamp": {
        "required": True,
        "type": "datetime",
        "description": "Date/time when transaction occurred",
        "aliases": ["timestamp", "time", "date", "datetime", "txn_time", "trans_date", "created_at", "ts", "transaction_date"]
    },
    "amount": {
        "required": True,
        "type": "float",
        "description": "Transaction monetary amount in currency units",
        "aliases": ["amount", "amt", "txn_amount", "price", "trans_amount", "value", "total", "cost", "sum", "charge"]
    },
    "merchant": {
        "required": False,
        "type": "string",
        "description": "Merchant, vendor, or recipient identifier/name",
        "aliases": ["merchant", "merchant_name", "vendor", "store", "payee", "seller", "recipient", "merchant_id", "outlet"]
    },
    "category": {
        "required": False,
        "type": "string",
        "description": "Merchant or transaction spending category",
        "aliases": ["category", "cat", "txn_category", "type", "industry", "mcc", "merchant_category", "trans_type", "cat_name"]
    },
    "payment_method": {
        "required": False,
        "type": "string",
        "description": "Method of payment (Credit Card, Debit, Wire, Crypto, Digital Wallet)",
        "aliases": ["payment_method", "pay_method", "card_type", "payment_type", "channel", "instrument", "method", "card"]
    },
    "location": {
        "required": False,
        "type": "string",
        "description": "Geographical location or country of origin",
        "aliases": ["location", "city", "country", "country_code", "ip_country", "geo", "state", "region", "billing_country", "origin"]
    },
    "user_id": {
        "required": False,
        "type": "string",
        "description": "Customer or account identifier for velocity profiling",
        "aliases": ["user_id", "customer_id", "account_id", "cust_id", "client_id", "user", "cardholder_id", "uid", "account"]
    }
}
