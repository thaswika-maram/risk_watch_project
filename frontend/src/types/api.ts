export interface HealthResponse {
  status: string;
  service: string;
  version: string;
  model_loaded: boolean;
  defense_mode_active: boolean;
  enforcement_action: string;
}

export interface RiskFactor {
  feature: string;
  impact: 'HIGH_RISK' | 'MODERATE_RISK' | 'PROTECTIVE' | 'NEUTRAL';
  weight: number;
  description: string;
}

export interface ScoreResult {
  transaction_id: string;
  timestamp: string;
  amount: number;
  merchant: string;
  category: string;
  payment_method: string;
  location: string;
  user_id: string;
  fraud_score: number;
  risk_level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  is_flagged: boolean;
  explanation: string;
  risk_factors: RiskFactor[];
  anomaly_score: number;
}

export interface CsvPreviewResponse {
  filename: string;
  detected_delimiter: string;
  total_rows: number;
  columns_detected: string[];
  suggested_mappings: Record<string, string | null>;
  confidences?: Record<string, number>;
  missing_required_fields: string[];
  preview_rows: Record<string, any>[];
  is_valid_schema: boolean;
  warnings: string[];
}

export interface TemporalSpikePoint {
  time_bucket: string;
  total_volume: number;
  flagged_volume: number;
  fraud_ratio: number;
  total_amount: number;
  flagged_amount: number;
  is_spike: boolean;
}

export interface BatchScoreSummary {
  total_transactions: number;
  flagged_count: number;
  flagged_percentage: number;
  total_amount_scanned: number;
  flagged_amount_at_risk: number;
  risk_distribution: {
    LOW: number;
    MEDIUM: number;
    HIGH: number;
    CRITICAL: number;
  };
  estimated_fp_cost: number;
  estimated_prevented_fraud: number;
  net_economic_benefit: number;
  applied_threshold: number;
}

export interface BatchProcessResponse {
  summary: BatchScoreSummary;
  temporal_spikes: TemporalSpikePoint[];
  transactions: ScoreResult[];
}

export interface ThresholdCostPoint {
  threshold: number;
  accuracy?: number;
  precision: number;
  recall: number;
  f1: number;
  false_alarm_rate?: number;
  tp_count: number;
  fp_count: number;
  fn_count: number;
  tn_count: number;
  total_fp_cost: number;
  total_fn_cost: number;
  total_business_cost: number;
}

export interface ConfusionMatrixData {
  true_negatives: number;
  false_positives: number;
  false_negatives: number;
  true_positives: number;
}

export interface CostAnalysisSummary {
  optimal_threshold: number;
  min_total_cost: number;
  cost_without_detector: number;
  net_financial_savings: number;
  cost_reduction_ratio: number;
  cost_fp_unit: number;
  cost_fn_unit: number;
  optimal_precision: number;
  optimal_recall: number;
  optimal_f1: number;
  rationale: string;
}

export interface FeatureImportanceItem {
  feature: string;
  importance: number;
  readable_name: string;
}

export interface ModelEvalMetrics {
  model_name: string;
  trained_at: string;
  dataset_size: number;
  test_set_size: number;
  test_set_filename?: string;
  fraud_base_rate: number;
  accuracy?: number;
  precision: number;
  recall: number;
  f1_score: number;
  false_alarm_rate?: number;
  roc_auc: number;
  pr_auc: number;
  confusion_matrix: ConfusionMatrixData;
  cost_analysis: CostAnalysisSummary;
  threshold_curve: ThresholdCostPoint[];
  optimal_threshold: number;
  feature_importance: FeatureImportanceItem[];
  defense_statement: string;
}

export interface SampleDataset {
  id: string;
  name: string;
  filename: string;
  description: string;
  format: string;
  rows: number;
}

export interface SingleTransactionInput {
  transaction_id?: string;
  timestamp?: string;
  amount: number;
  merchant?: string;
  category?: string;
  payment_method?: string;
  location?: string;
  user_id?: string;
}
