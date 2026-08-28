"""
FraudModel Ensemble Architecture:
Combines Supervised Gradient Boosting (XGBoost) with Unsupervised Anomaly Detection (Isolation Forest).
"""
from typing import Dict, List, Any, Optional, Tuple
from pathlib import Path
import joblib
import numpy as np
import pandas as pd
from xgboost import XGBClassifier
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler

from app.config import MODEL_PATH, DEFAULT_THRESHOLD, DEFAULT_FP_COST, DEFAULT_AVG_FRAUD_LOSS
from app.ml.feature_engineering import extract_features_df, extract_features_single, FEATURE_COLUMNS
from app.ml.explainer import explain_transaction_risk, get_risk_level


class FraudDetectorPipeline:
    def __init__(self):
        self.xgb_model: Optional[XGBClassifier] = None
        self.iso_forest: Optional[IsolationForest] = None
        self.scaler: Optional[StandardScaler] = None
        self.feature_names: List[str] = FEATURE_COLUMNS
        self.is_trained: bool = False

    def save(self, filepath: Path = MODEL_PATH):
        payload = {
            "xgb_model": self.xgb_model,
            "iso_forest": self.iso_forest,
            "scaler": self.scaler,
            "feature_names": self.feature_names,
            "is_trained": self.is_trained
        }
        joblib.dump(payload, filepath)

    def load(self, filepath: Path = MODEL_PATH):
        if not Path(filepath).exists():
            raise FileNotFoundError(f"Model checkpoint not found at {filepath}")
        payload = joblib.load(filepath)
        self.xgb_model = payload["xgb_model"]
        self.iso_forest = payload["iso_forest"]
        self.scaler = payload["scaler"]
        self.feature_names = payload.get("feature_names", FEATURE_COLUMNS)
        self.is_trained = payload.get("is_trained", True)

    def predict_probabilities(self, X: np.ndarray) -> Tuple[np.ndarray, np.ndarray]:
        """
        Returns (fraud_probabilities, anomaly_scores).
        """
        if not self.is_trained:
            raise RuntimeError("Model is not trained or loaded yet.")
            
        X_scaled = self.scaler.transform(X)
        
        # XGBoost supervised probability
        xgb_probs = self.xgb_model.predict_proba(X)[:, 1]
        
        # Isolation Forest anomaly score (normalized between 0 and 1)
        raw_anomaly = self.iso_forest.decision_function(X_scaled)
        # Invert and min-max scale roughly: lower decision_function = more anomalous
        iso_scores = 1.0 / (1.0 + np.exp(raw_anomaly * 4.0))
        
        # Ensemble blending: 85% supervised XGBoost + 15% Isolation Forest anomaly signal
        combined_prob = 0.85 * xgb_probs + 0.15 * iso_scores
        combined_prob = np.clip(combined_prob, 0.0, 1.0)
        
        return combined_prob, iso_scores

    def score_single(self, raw_record: Dict[str, Any], threshold: float = DEFAULT_THRESHOLD) -> Dict[str, Any]:
        """Score a single transaction record."""
        feat_vec = extract_features_single(raw_record).reshape(1, -1)
        probs, iso_scores = self.predict_probabilities(feat_vec)
        score = float(probs[0])
        anomaly_score = float(iso_scores[0])
        
        explanation_data = explain_transaction_risk(raw_record, score, anomaly_score)
        
        return {
            "transaction_id": str(raw_record.get("transaction_id", "TXN_LIVE")),
            "timestamp": str(raw_record.get("timestamp", "")),
            "amount": float(raw_record.get("amount", 0.0)),
            "merchant": str(raw_record.get("merchant", "Unknown")),
            "category": str(raw_record.get("category", "General")),
            "payment_method": str(raw_record.get("payment_method", "Card")),
            "location": str(raw_record.get("location", "Domestic")),
            "user_id": str(raw_record.get("user_id", "Anonymous")),
            "fraud_score": round(score, 4),
            "risk_level": explanation_data["risk_level"],
            "is_flagged": bool(score >= threshold),
            "explanation": explanation_data["explanation"],
            "risk_factors": explanation_data["risk_factors"],
            "anomaly_score": round(anomaly_score, 4)
        }

    def score_dataframe(
        self,
        df: pd.DataFrame,
        threshold: float = DEFAULT_THRESHOLD,
        cost_fp: float = DEFAULT_FP_COST,
        cost_fn: float = DEFAULT_AVG_FRAUD_LOSS
    ) -> Dict[str, Any]:
        """
        Score a batch DataFrame, generate temporal spikes and summary metrics.
        """
        feat_df = extract_features_df(df)
        X = feat_df.values
        probs, iso_scores = self.predict_probabilities(X)
        
        scored_records = []
        raw_records = df.to_dict(orient="records")
        
        total_amount = 0.0
        flagged_amount = 0.0
        flagged_count = 0
        risk_dist = {"LOW": 0, "MEDIUM": 0, "HIGH": 0, "CRITICAL": 0}
        
        for i, row in enumerate(raw_records):
            score = float(probs[i])
            anom = float(iso_scores[i])
            is_flagged = bool(score >= threshold)
            
            try:
                amt = float(row.get("amount", 0.0))
            except Exception:
                amt = 0.0
                
            total_amount += amt
            if is_flagged:
                flagged_count += 1
                flagged_amount += amt
                
            exp_data = explain_transaction_risk(row, score, anom)
            risk_dist[exp_data["risk_level"]] = risk_dist.get(exp_data["risk_level"], 0) + 1
            
            scored_records.append({
                "transaction_id": str(row.get("transaction_id", f"TXN_{i+1:05d}")),
                "timestamp": str(row.get("timestamp", "")),
                "amount": round(amt, 2),
                "merchant": str(row.get("merchant", "Unknown")),
                "category": str(row.get("category", "General")),
                "payment_method": str(row.get("payment_method", "Card")),
                "location": str(row.get("location", "Domestic")),
                "user_id": str(row.get("user_id", "Anonymous")),
                "fraud_score": round(score, 4),
                "risk_level": exp_data["risk_level"],
                "is_flagged": is_flagged,
                "explanation": exp_data["explanation"],
                "risk_factors": exp_data["risk_factors"],
                "anomaly_score": round(anom, 4)
            })

        # Sort scored records by fraud_score descending
        scored_records.sort(key=lambda x: x["fraud_score"], reverse=True)

        # Compute temporal aggregation (Spike detection over time buckets)
        temporal_spikes = self._compute_temporal_spikes(df, probs, threshold)

        # Summary KPIs
        total_txn = len(df)
        flagged_pct = round((flagged_count / max(1, total_txn)) * 100.0, 2)
        est_fp_cost = round(flagged_count * cost_fp, 2)
        est_prevented_fraud = round(flagged_amount, 2)
        net_benefit = round(est_prevented_fraud - est_fp_cost, 2)

        summary = {
            "total_transactions": total_txn,
            "flagged_count": flagged_count,
            "flagged_percentage": flagged_pct,
            "total_amount_scanned": round(total_amount, 2),
            "flagged_amount_at_risk": round(flagged_amount, 2),
            "risk_distribution": risk_dist,
            "estimated_fp_cost": est_fp_cost,
            "estimated_prevented_fraud": est_prevented_fraud,
            "net_economic_benefit": net_benefit,
            "applied_threshold": threshold
        }

        return {
            "summary": summary,
            "temporal_spikes": temporal_spikes,
            "transactions": scored_records
        }

    def _compute_temporal_spikes(
        self,
        df: pd.DataFrame,
        probs: np.ndarray,
        threshold: float
    ) -> List[Dict[str, Any]]:
        """Group transactions by timestamp bucket and identify burst fraud spikes."""
        if "timestamp" not in df.columns:
            return []

        temp_df = pd.DataFrame({
            "timestamp": df["timestamp"].astype(str),
            "amount": pd.to_numeric(df["amount"], errors="coerce").fillna(0.0),
            "prob": probs
        })

        # Parse timestamp safely
        try:
            temp_df["dt"] = pd.to_datetime(temp_df["timestamp"], errors="coerce")
            temp_df = temp_df.dropna(subset=["dt"]).sort_values("dt")
            
            if temp_df.empty:
                return []

            # Choose reasonable resampling frequency depending on time span
            time_span = temp_df["dt"].max() - temp_df["dt"].min()
            if time_span.total_seconds() > 7 * 86400:
                freq = "1D"
                fmt = "%Y-%m-%d"
            elif time_span.total_seconds() > 24 * 3600:
                freq = "4h"
                fmt = "%Y-%m-%d %H:00"
            else:
                freq = "1h"
                fmt = "%H:00"

            temp_df["is_flagged"] = temp_df["prob"] >= threshold
            
            grouped = temp_df.set_index("dt").resample(freq).agg(
                total_volume=("prob", "count"),
                flagged_volume=("is_flagged", "sum"),
                total_amount=("amount", "sum"),
                flagged_amount=("amount", lambda x: x[temp_df.loc[x.index, "is_flagged"]].sum() if len(x) else 0.0)
            ).reset_index()

            # Identify spikes (fraud ratio > 2x average or > 15%)
            avg_fraud_ratio = (
                grouped["flagged_volume"].sum() / max(1, grouped["total_volume"].sum())
            )
            
            results = []
            for _, row in grouped.iterrows():
                vol = int(row["total_volume"])
                if vol == 0:
                    continue
                f_vol = int(row["flagged_volume"])
                ratio = round(f_vol / vol, 4)
                is_spike = bool((ratio > 0.15 or ratio > avg_fraud_ratio * 2.2) and f_vol >= 2)
                
                results.append({
                    "time_bucket": row["dt"].strftime(fmt),
                    "total_volume": vol,
                    "flagged_volume": f_vol,
                    "fraud_ratio": ratio,
                    "total_amount": round(float(row["total_amount"]), 2),
                    "flagged_amount": round(float(row["flagged_amount"]), 2),
                    "is_spike": is_spike
                })
                
            return results
        except Exception:
            return []
