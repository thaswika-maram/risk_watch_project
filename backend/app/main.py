"""
RiskWatch — FastAPI Backend Application
AI Risk Manager (Defense-Only Fraud Detection & Explainability)
"""
import io
import json
from pathlib import Path
from typing import Dict, Optional, Any
from contextlib import asynccontextmanager
from fastapi import FastAPI, File, UploadFile, Form, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
import pandas as pd

from app.config import (
    APP_NAME, APP_VERSION, APP_DESCRIPTION,
    MODEL_PATH, EVAL_METRICS_PATH, TEST_DATA_DIR,
    DEFAULT_THRESHOLD, DEFAULT_FP_COST, DEFAULT_AVG_FRAUD_LOSS
)
from app.models.schemas import (
    TransactionInput, ScoreResult, CsvPreviewResponse,
    BatchProcessResponse, ModelEvalMetrics
)
from app.ingestion.parser import parse_and_preview_csv, sniff_delimiter
from app.ml.model import FraudDetectorPipeline

# Global Model Pipeline Instance
pipeline = FraudDetectorPipeline()


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Load model on startup if available
    try:
        if MODEL_PATH.exists():
            pipeline.load(MODEL_PATH)
            print(f"[RiskWatch] Loaded trained model pipeline from {MODEL_PATH}")
        else:
            print(f"[RiskWatch] Model file not found at {MODEL_PATH}. Running in-memory training fallback...")
            from app.ml.train import train_and_evaluate
            train_and_evaluate()
            pipeline.load(MODEL_PATH)
    except Exception as e:
        print(f"[RiskWatch Warning] Could not load model during startup: {e}")
    yield


app = FastAPI(
    title=APP_NAME,
    version=APP_VERSION,
    description=APP_DESCRIPTION,
    lifespan=lifespan
)

# Enable CORS for local Vite development & browser access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def get_health_status():
    """Healthcheck endpoint with live model status and defense-only notice."""
    return {
        "status": "healthy",
        "service": APP_NAME,
        "version": APP_VERSION,
        "model_loaded": pipeline.is_trained,
        "defense_mode_active": True,
        "enforcement_action": "None (Analytical Detector & Decision Support Only)"
    }


@app.get("/api/model/eval-metrics")
def get_model_eval_metrics():
    """Return precomputed honest held-out test evaluation metrics and cost curve."""
    if not EVAL_METRICS_PATH.exists():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Evaluation metrics not found. Model training may still be in progress."
        )
    with open(EVAL_METRICS_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)
    return data


@app.post("/api/upload/preview")
async def preview_csv(file: UploadFile = File(...)):
    """
    Step 1: Upload and preview CSV.
    Detects delimiter, fuzzy matches column headers, returns preview rows and mapping suggestions.
    """
    if not file.filename.lower().endswith(".csv"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid file type '{file.filename}'. RiskWatch strictly accepts .csv files."
        )
        
    try:
        contents = await file.read()
        preview_data = parse_and_preview_csv(contents, file.filename)
        return preview_data
    except ValueError as ve:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(ve))
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to process CSV file: {str(e)}"
        )


@app.post("/api/upload/score")
async def score_uploaded_csv(
    file: UploadFile = File(...),
    column_mappings: str = Form(..., description="JSON string of mapped column names"),
    threshold: Optional[float] = Form(DEFAULT_THRESHOLD),
    cost_fp: Optional[float] = Form(DEFAULT_FP_COST),
    cost_fn: Optional[float] = Form(DEFAULT_AVG_FRAUD_LOSS)
):
    """
    Step 2: Score parsed CSV using user-confirmed column mappings.
    Returns scored rows, risk distribution, temporal fraud spike timeline, and net cost benefit.
    """
    if not pipeline.is_trained:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Fraud scoring model is not initialized yet."
        )

    try:
        mappings_dict = json.loads(column_mappings)
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid column_mappings JSON provided."
        )

    # Read uploaded file content
    contents = await file.read()
    if not contents:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Uploaded file is empty.")

    # Decode text
    text = None
    for enc in ["utf-8-sig", "utf-8", "latin-1", "cp1252"]:
        try:
            text = contents.decode(enc)
            break
        except UnicodeDecodeError:
            continue
            
    if text is None:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Unable to decode CSV text.")

    delimiter = sniff_delimiter(text[:4096])

    try:
        df_raw = pd.read_csv(io.StringIO(text), sep=delimiter, on_bad_lines="skip")
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"CSV read error: {str(e)}")

    if df_raw.empty:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="CSV contains no data rows.")

    # Construct canonical DataFrame based on user mappings
    df_canonical = pd.DataFrame()
    for raw_col, canon_field in mappings_dict.items():
        if canon_field and raw_col in df_raw.columns:
            df_canonical[canon_field] = df_raw[raw_col]

    # Clean or auto-fill amount safely for ANY CSV
    if "amount" not in df_canonical.columns:
        found_num = False
        for c in df_raw.columns:
            cleaned_s = df_raw[c].astype(str).str.replace(r"[₹\$,€£\s]", "", regex=True)
            num_s = pd.to_numeric(cleaned_s, errors="coerce")
            if num_s.notna().mean() > 0.5:
                df_canonical["amount"] = num_s.fillna(1.0)
                found_num = True
                break
        if not found_num:
            df_canonical["amount"] = 1.0
    else:
        # Clean currency symbols, commas, and whitespace
        cleaned_s = df_canonical["amount"].astype(str).str.replace(r"[₹\$,€£\s]", "", regex=True)
        df_canonical["amount"] = pd.to_numeric(cleaned_s, errors="coerce").fillna(1.0)

    # Fill defaults for any optional fields not present
    if "transaction_id" not in df_canonical.columns:
        # Check if df_raw has an ID-like column
        for c in df_raw.columns:
            if any(k in c.lower() for k in ["id", "ref", "code", "no", "num"]):
                df_canonical["transaction_id"] = df_raw[c].astype(str)
                break
        if "transaction_id" not in df_canonical.columns:
            df_canonical["transaction_id"] = [f"TXN_{i+1:05d}" for i in range(len(df_canonical))]

    if "timestamp" not in df_canonical.columns:
        # Check if df_raw has date-like column
        for c in df_raw.columns:
            if any(k in c.lower() for k in ["date", "time", "day", "created"]):
                df_canonical["timestamp"] = df_raw[c].astype(str)
                break
        if "timestamp" not in df_canonical.columns:
            df_canonical["timestamp"] = ""

    if "merchant" not in df_canonical.columns:
        # Check if df_raw has name/vendor/store/item column
        for c in df_raw.columns:
            if any(k in c.lower() for k in ["name", "merchant", "vendor", "store", "item", "description", "product"]):
                df_canonical["merchant"] = df_raw[c].astype(str)
                break
        if "merchant" not in df_canonical.columns:
            # Pick any string column
            str_cols = df_raw.select_dtypes(include=['object']).columns
            if len(str_cols) > 0:
                df_canonical["merchant"] = df_raw[str_cols[0]].astype(str)
            else:
                df_canonical["merchant"] = "Item / Record"

    if "category" not in df_canonical.columns:
        for c in df_raw.columns:
            if any(k in c.lower() for k in ["cat", "type", "group", "class", "dept", "department"]):
                df_canonical["category"] = df_raw[c].astype(str)
                break
        if "category" not in df_canonical.columns:
            df_canonical["category"] = "General"

    if "payment_method" not in df_canonical.columns:
        for c in df_raw.columns:
            if any(k in c.lower() for k in ["pay", "card", "method", "channel", "instrument"]):
                df_canonical["payment_method"] = df_raw[c].astype(str)
                break
        if "payment_method" not in df_canonical.columns:
            df_canonical["payment_method"] = "Standard"

    if "location" not in df_canonical.columns:
        for c in df_raw.columns:
            if any(k in c.lower() for k in ["loc", "city", "country", "geo", "state", "region", "origin", "ip"]):
                df_canonical["location"] = df_raw[c].astype(str)
                break
        if "location" not in df_canonical.columns:
            df_canonical["location"] = "Domestic"

    if "user_id" not in df_canonical.columns:
        for c in df_raw.columns:
            if any(k in c.lower() for k in ["user", "cust", "account", "client", "buyer"]):
                df_canonical["user_id"] = df_raw[c].astype(str)
                break
        if "user_id" not in df_canonical.columns:
            df_canonical["user_id"] = "USER_DEFAULT"

    # Score through model pipeline
    try:
        results = pipeline.score_dataframe(
            df_canonical,
            threshold=float(threshold or DEFAULT_THRESHOLD),
            cost_fp=float(cost_fp or DEFAULT_FP_COST),
            cost_fn=float(cost_fn or DEFAULT_AVG_FRAUD_LOSS)
        )
        return results
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Scoring pipeline error: {str(e)}"
        )


@app.post("/api/score-single", response_model=ScoreResult)
def score_single_transaction(txn: TransactionInput, threshold: Optional[float] = DEFAULT_THRESHOLD):
    """Interactive single transaction scoring sandbox with plain-English factor explainability."""
    if not pipeline.is_trained:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Fraud scoring model is not initialized yet."
        )
    try:
        record = txn.model_dump()
        result = pipeline.score_single(record, threshold=threshold or DEFAULT_THRESHOLD)
        return result
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@app.get("/api/sample-datasets")
def list_sample_datasets():
    """List available sample CSV datasets for instant live testing."""
    samples = [
        {
            "id": "standard_bank",
            "name": "Standard Bank Transactions (Clean Headers)",
            "filename": "standard_bank_transactions.csv",
            "description": "500 realistic banking records with standard headers (amount, timestamp, merchant, category, etc.) and temporal fraud bursts.",
            "format": "Comma-separated (.csv)",
            "rows": 500
        },
        {
            "id": "messy_fintech",
            "name": "Fintech Platform Export (Messy Headers & Semicolon Delimited)",
            "filename": "messy_fintech_export.csv",
            "description": "380 records with non-standard column names (tx_id, txn_time, amt, vendor_name, geo_origin) and semicolon delimiter to test auto-detection.",
            "format": "Semicolon-separated (.csv)",
            "rows": 380
        },
        {
            "id": "held_out_test_set",
            "name": "Held-Out Labeled Benchmark Test Set (1,000 txns)",
            "filename": "riskwatch_held_out_test_set.csv",
            "description": "Official 1,000-row held-out test dataset with is_fraud ground truth labels used for verified precision & recall measurement.",
            "format": "Comma-separated (.csv)",
            "rows": 1000
        }
    ]
    return samples


@app.get("/api/sample-datasets/{dataset_id}/download")
def download_sample_dataset(dataset_id: str):
    """Download a pre-generated sample CSV dataset."""
    filename_map = {
        "standard_bank": "standard_bank_transactions.csv",
        "messy_fintech": "messy_fintech_export.csv",
        "held_out_test_set": "riskwatch_held_out_test_set.csv"
    }
    fname = filename_map.get(dataset_id)
    if not fname:
        raise HTTPException(status_code=404, detail="Dataset not found")
        
    fpath = TEST_DATA_DIR / fname
    if not fpath.exists():
        raise HTTPException(status_code=404, detail="Sample dataset file not found on disk")
        
    return FileResponse(
        path=fpath,
        filename=fname,
        media_type="text/csv"
    )
