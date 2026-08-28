"""
Pydantic Schemas for RiskWatch API
"""
from typing import List, Dict, Optional, Any
from pydantic import BaseModel, Field


class TransactionInput(BaseModel):
    transaction_id: Optional[str] = "TXN_LIVE_001"
    timestamp: Optional[str] = None
    amount: float = Field(..., gt=0, description="Transaction amount")
    merchant: Optional[str] = "Unknown Merchant"
    category: Optional[str] = "Retail"
    payment_method: Optional[str] = "Credit Card"
    location: Optional[str] = "Domestic"
    user_id: Optional[str] = "USER_999"


class RiskFactor(BaseModel):
    feature: str
    impact: str  # 'HIGH_RISK', 'MODERATE_RISK', 'PROTECTIVE', 'NEUTRAL'
    weight: float
    description: str


class ScoreResult(BaseModel):
    transaction_id: str
    timestamp: str
    amount: float
    merchant: str
    category: str
    payment_method: str
    location: str
    user_id: str
    fraud_score: float  # 0.0 to 1.0 (or 0-100)
    risk_level: str     # 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'
    is_flagged: bool
    explanation: str
    risk_factors: List[RiskFactor]
    anomaly_score: float


class ColumnMappingSuggestion(BaseModel):
    original_column: str
    matched_canonical: Optional[str] = None
    confidence: float
    preview_sample: List[str]


class CsvPreviewResponse(BaseModel):
    filename: str
    detected_delimiter: str
    total_rows: int
    columns_detected: List[str]
    suggested_mappings: Dict[str, Optional[str]]
    missing_required_fields: List[str]
    preview_rows: List[Dict[str, Any]]
    is_valid_schema: bool
    warnings: List[str] = []


class ProcessBatchRequest(BaseModel):
    column_mappings: Dict[str, str]
    custom_threshold: Optional[float] = None
    cost_fp: Optional[float] = None
    cost_fn: Optional[float] = None


class TemporalSpikePoint(BaseModel):
    time_bucket: str
    total_volume: int
    flagged_volume: int
    fraud_ratio: float
    total_amount: float
    flagged_amount: float
    is_spike: bool


class BatchScoreSummary(BaseModel):
    total_transactions: int
    flagged_count: int
    flagged_percentage: float
    total_amount_scanned: float
    flagged_amount_at_risk: float
    risk_distribution: Dict[str, int]
    estimated_fp_cost: float
    estimated_prevented_fraud: float
    net_economic_benefit: float
    applied_threshold: float


class BatchProcessResponse(BaseModel):
    summary: BatchScoreSummary
    temporal_spikes: List[TemporalSpikePoint]
    transactions: List[ScoreResult]


class ThresholdCostPoint(BaseModel):
    threshold: float
    accuracy: Optional[float] = None
    precision: float
    recall: float
    f1: float
    false_alarm_rate: Optional[float] = None
    fp_count: int
    fn_count: int
    tp_count: int
    tn_count: int
    total_fp_cost: float
    total_fn_cost: float
    total_business_cost: float


class ConfusionMatrix(BaseModel):
    true_negatives: int
    false_positives: int
    false_negatives: int
    true_positives: int


class ModelEvalMetrics(BaseModel):
    model_name: str
    trained_at: str
    dataset_size: int
    test_set_size: int
    test_set_filename: Optional[str] = "riskwatch_held_out_test_set.csv"
    fraud_base_rate: float
    accuracy: Optional[float] = None
    precision: float
    recall: float
    f1_score: float
    false_alarm_rate: Optional[float] = None
    roc_auc: float
    pr_auc: float
    confusion_matrix: ConfusionMatrix
    cost_analysis: Dict[str, Any]
    threshold_curve: List[ThresholdCostPoint]
    optimal_threshold: float
    feature_importance: List[Dict[str, Any]]
    defense_statement: str
