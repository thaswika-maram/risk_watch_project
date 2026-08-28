"""
False-Positive Cost Tradeoff Analyzer & Threshold Optimizer.
Evaluates the economic trade-off between analyst review friction (FP)
and unprevented fraud loss (FN) across decision boundaries.
"""
from typing import Dict, List, Any, Tuple
import numpy as np
from app.config import DEFAULT_FP_COST, DEFAULT_AVG_FRAUD_LOSS, DEFAULT_THRESHOLD


def compute_threshold_curve(
    y_true: np.ndarray,
    y_prob: np.ndarray,
    cost_fp: float = DEFAULT_FP_COST,
    cost_fn: float = DEFAULT_AVG_FRAUD_LOSS,
    num_steps: int = 100
) -> Tuple[List[Dict[str, Any]], Dict[str, Any]]:
    """
    Evaluate precision, recall, F1, and business cost across thresholds from 0.01 to 0.99.
    Returns (threshold_points, optimal_decision_summary).
    """
    thresholds = np.linspace(0.01, 0.99, num_steps)
    points = []
    
    total_positives = int(np.sum(y_true == 1))
    total_negatives = int(np.sum(y_true == 0))
    total_samples = len(y_true)
    
    # Baseline cost if NO detector exists (all fraud goes through undetected)
    cost_no_model = total_positives * cost_fn
    
    min_cost = float("inf")
    optimal_point = None

    for t in thresholds:
        t_val = round(float(t), 3)
        y_pred = (y_prob >= t).astype(int)
        
        tp = int(np.sum((y_pred == 1) & (y_true == 1)))
        fp = int(np.sum((y_pred == 1) & (y_true == 0)))
        fn = int(np.sum((y_pred == 0) & (y_true == 1)))
        tn = int(np.sum((y_pred == 0) & (y_true == 0)))
        
        accuracy = float((tp + tn) / total_samples) if total_samples > 0 else 0.0
        precision = float(tp / (tp + fp)) if (tp + fp) > 0 else 0.0
        recall = float(tp / (tp + fn)) if (tp + fn) > 0 else 0.0
        f1 = float(2 * precision * recall / (precision + recall)) if (precision + recall) > 0 else 0.0
        false_alarm_rate = float(fp / (tn + fp)) if (tn + fp) > 0 else 0.0
        
        total_fp_cost = float(fp * cost_fp)
        total_fn_cost = float(fn * cost_fn)
        total_business_cost = total_fp_cost + total_fn_cost
        
        pt = {
            "threshold": t_val,
            "accuracy": round(accuracy, 4),
            "precision": round(precision, 4),
            "recall": round(recall, 4),
            "f1": round(f1, 4),
            "false_alarm_rate": round(false_alarm_rate, 4),
            "tp_count": tp,
            "fp_count": fp,
            "fn_count": fn,
            "tn_count": tn,
            "total_fp_cost": round(total_fp_cost, 2),
            "total_fn_cost": round(total_fn_cost, 2),
            "total_business_cost": round(total_business_cost, 2)
        }
        points.append(pt)
        
        if total_business_cost < min_cost:
            min_cost = total_business_cost
            optimal_point = pt

    # If optimal point threshold is near edge, clamp to realistic range
    optimal_threshold = optimal_point["threshold"] if optimal_point else DEFAULT_THRESHOLD
    
    net_savings = round(cost_no_model - min_cost, 2)
    roi_multiple = round((cost_no_model / max(1.0, min_cost)), 2)

    summary = {
        "optimal_threshold": optimal_threshold,
        "min_total_cost": round(min_cost, 2),
        "cost_without_detector": round(cost_no_model, 2),
        "net_financial_savings": net_savings,
        "cost_reduction_ratio": roi_multiple,
        "cost_fp_unit": cost_fp,
        "cost_fn_unit": cost_fn,
        "optimal_precision": optimal_point["precision"] if optimal_point else 0.0,
        "optimal_recall": optimal_point["recall"] if optimal_point else 0.0,
        "optimal_f1": optimal_point["f1"] if optimal_point else 0.0,
        "rationale": (
            f"At threshold {optimal_threshold}, the model balances the asymmetric cost of "
            f"False Negatives (₹{cost_fn}/missed fraud) against False Positives (₹{cost_fp}/review). "
            f"This delivers an optimal recall of {round(optimal_point['recall']*100, 1)}% while minimizing "
            f"total business loss to ₹{round(min_cost, 2):,}, saving ₹{net_savings:,} vs unmonitored loss."
        )
    }

    return points, summary
