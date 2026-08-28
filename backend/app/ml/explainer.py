"""
Explainability and Risk Factor Attribution Engine.
Produces human-readable explanations for fraud predictions.
"""
from typing import Dict, List, Any
import numpy as np


def get_risk_level(score: float) -> str:
    """Classify fraud probability into standardized risk tier."""
    if score >= 0.75:
        return "CRITICAL"
    elif score >= 0.45:
        return "HIGH"
    elif score >= 0.25:
        return "MEDIUM"
    return "LOW"


def explain_transaction_risk(
    row: Dict[str, Any],
    score: float,
    anomaly_score: float,
    feature_importances: Dict[str, float] = None
) -> Dict[str, Any]:
    """
    Generate plain-English risk factors and an executive summary for a scored transaction.
    """
    factors = []
    
    # 1. Amount analysis
    try:
        amount = float(row.get("amount", 0.0))
    except (ValueError, TypeError):
        amount = 0.0
        
    if amount > 3000:
        factors.append({
            "feature": "Unusually High Transaction Amount",
            "impact": "HIGH_RISK",
            "weight": 0.85,
            "description": f"Transaction amount of ₹{amount:,.2f} is significantly above typical consumer spending baseline."
        })
    elif amount > 1000:
        factors.append({
            "feature": "Elevated Transaction Amount",
            "impact": "MODERATE_RISK",
            "weight": 0.45,
            "description": f"Transaction value of ₹{amount:,.2f} falls into high-value tier."
        })
    elif amount < 5.0:
        factors.append({
            "feature": "Micro-Transaction Pattern",
            "impact": "MODERATE_RISK",
            "weight": 0.40,
            "description": f"Micro-charge of ₹{amount:,.2f} detected (common signature in automated card testing)."
        })
    else:
        factors.append({
            "feature": "Standard Amount Range",
            "impact": "PROTECTIVE",
            "weight": -0.20,
            "description": f"Amount of ₹{amount:,.2f} aligns with standard retail payment distribution."
        })

    # 2. Time & Day Analysis
    ts_str = str(row.get("timestamp", ""))
    hour = -1
    if " " in ts_str and ":" in ts_str:
        try:
            time_part = ts_str.split(" ")[1]
            hour = int(time_part.split(":")[0])
        except Exception:
            pass
    elif "T" in ts_str:
        try:
            time_part = ts_str.split("T")[1]
            hour = int(time_part.split(":")[0])
        except Exception:
            pass

    if hour in [0, 1, 2, 3, 4, 5]:
        factors.append({
            "feature": "Off-Hours Activity Window",
            "impact": "HIGH_RISK",
            "weight": 0.60,
            "description": f"Executed during late night / early morning window ({hour:02d}:00), when automated fraud attacks peak."
        })
    elif hour != -1:
        factors.append({
            "feature": "Standard Operating Hours",
            "impact": "PROTECTIVE",
            "weight": -0.15,
            "description": f"Processed during active daytime business hours ({hour:02d}:00)."
        })

    # 3. Category Risk
    category = str(row.get("category", "")).lower()
    if any(k in category for k in ["crypto", "gambling", "casino", "wire transfer", "gift card", "luxury"]):
        factors.append({
            "feature": "High-Risk Merchant Category",
            "impact": "HIGH_RISK",
            "weight": 0.75,
            "description": f"Category '{row.get('category')}' is historically associated with higher chargeback rates and irreversible settlement."
        })
    elif any(k in category for k in ["supermarket", "groceries", "utilities", "dining"]):
        factors.append({
            "feature": "Low-Risk Merchant Category",
            "impact": "PROTECTIVE",
            "weight": -0.30,
            "description": f"Category '{row.get('category')}' represents everyday essential spend with low dispute probability."
        })

    # 4. Payment Method & Location Risk
    pm = str(row.get("payment_method", "")).lower()
    if any(k in pm for k in ["crypto", "wire", "prepaid"]):
        factors.append({
            "feature": "Irreversible Payment Instrument",
            "impact": "HIGH_RISK",
            "weight": 0.65,
            "description": f"Payment method '{row.get('payment_method')}' provides limited fraud recourse or chargeback protection."
        })

    loc = str(row.get("location", "")).lower()
    if any(k in loc for k in ["offshore", "proxy", "vpn", "cross-border", "panama", "cayman", "international"]):
        factors.append({
            "feature": "Cross-Border / High-Risk Geography",
            "impact": "HIGH_RISK",
            "weight": 0.70,
            "description": f"Transaction originated from '{row.get('location')}', indicating cross-border or proxy routing risk."
        })

    # 5. Isolation Forest Anomaly Flag
    if anomaly_score > 0.60:
        factors.append({
            "feature": "Statistical Multi-Feature Anomaly",
            "impact": "HIGH_RISK",
            "weight": 0.55,
            "description": "Multi-dimensional anomaly detection flagged this transaction as an outlier across combined attributes."
        })

    # Sort factors by impact severity
    impact_order = {"HIGH_RISK": 0, "MODERATE_RISK": 1, "PROTECTIVE": 2, "NEUTRAL": 3}
    factors.sort(key=lambda x: (impact_order.get(x["impact"], 4), -abs(x["weight"])))

    # Executive explanation narrative
    risk_tier = get_risk_level(score)
    top_risks = [f["feature"] for f in factors if f["impact"] in ["HIGH_RISK", "MODERATE_RISK"]]
    
    if risk_tier in ["CRITICAL", "HIGH"]:
        if top_risks:
            explanation = (
                f"Elevated risk score ({round(score * 100, 1)}%) driven primarily by: "
                f"{', '.join(top_risks[:3])}. Recommend manual analyst review before fulfillment."
            )
        else:
            explanation = f"Elevated aggregate risk score ({round(score * 100, 1)}%) flagged across combined behavioural vectors."
    elif risk_tier == "MEDIUM":
        explanation = (
            f"Moderate risk score ({round(score * 100, 1)}%). Contains mild anomaly indicators "
            f"({top_risks[0] if top_risks else 'statistical outlier'}) but remains below critical review threshold."
        )
    else:
        explanation = (
            f"Low risk score ({round(score * 100, 1)}%). Transaction parameters fall within expected benign consumer baseline."
        )

    return {
        "risk_level": risk_tier,
        "explanation": explanation,
        "risk_factors": factors
    }
