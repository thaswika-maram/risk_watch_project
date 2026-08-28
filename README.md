# RiskWatch

> **An advisory fraud-spike detector with honest precision, recall, and false-positive cost.**

[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?style=flat&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/Frontend-React%2019-61DAFB?style=flat&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Python](https://img.shields.io/badge/ML%20Engine-Python%20%7C%20XGBoost%20%7C%20Scikit--Learn-3776AB?style=flat&logo=python&logoColor=white)](https://xgboost.readthedocs.io/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Track](https://img.shields.io/badge/Track-02%20Defense--Only-success)](#-defense-only-design)

---

## 📌 Problem

In production risk engineering, fraud detection systems face a constant operational dilemma:

1. **Missed Fraud (False Negatives / Under-detection)**: Sophisticated, coordinated fraud attacks, micro-testing campaigns, and midnight velocity spikes slip past static rule sets, causing direct financial losses and chargeback penalties.
2. **Customer Friction & Alert Fatigue (False Positives / Over-blocking)**: Aggressive heuristic rules or uncalibrated models flag legitimate high-value customers, resulting in blocked transactions, frustrated users, damaged reputation, and expensive manual review hours for fraud analysts.
3. **Black-Box Opacity**: Traditional ML classifiers output raw probability scores without explaining *why* an anomaly occurred, leaving compliance and investigation teams unable to make quick, defensible decisions.

---

## 💡 Solution

**RiskWatch** is a defense-only, explainable fraud-spike intelligence platform that ingests raw transaction files, performs multi-modal risk scoring, and translates mathematical predictions into transparent, actionable business metrics.

- **Universal CSV Ingestion**: Accepts arbitrary CSV exports (standard bank statements, messy fintech ledgers, semicolon/tab-delimited dumps) with automatic delimiter sniffing and fuzzy header matching.
- **Hybrid ML Ensemble**: Combines supervised gradient boosting (**XGBoost**) for known fraud patterns with unsupervised anomaly detection (**Isolation Forest**) for zero-day and outlier attacks.
- **Plain-English Factor Attribution**: Deconstructs every score into human-readable risk drivers (e.g., *Off-Hours Activity Window*, *Irreversible Payment Instrument*, *Micro-Transaction Testing*) alongside protective factors.
- **Economic Cost Optimizer**: Dynamically evaluates the financial tradeoff between analyst review friction ($C_{\text{FP}}$) and unprevented fraud loss ($C_{\text{FN}}$) to discover the mathematically optimal operating threshold ($\tau^*$).
- **Temporal Spike & Burst Analysis**: Aggregates transactions into time buckets to surface temporal velocity anomalies and coordinated fraud campaigns.
- **Single-Transaction Sandbox**: An interactive workbench allowing analysts to test individual transactions against custom or preset fraud scenarios.

---

## ⚙️ How It Works

RiskWatch implements a six-stage pipeline from raw data ingestion to interactive analytical reporting:

```
[ Upload CSV File ] ──► [ Delimiter Sniffing & Schema Auto-Detection ]
                                       │
                                       ▼
                     [ Canonical Normalization & Cleaning ]
                                       │
                                       ▼
                     [ Multi-Modal Feature Extraction ]
                                       │
                                       ▼
     ┌─────────────────────────────────┴─────────────────────────────────┐
     │                                                                   │
     ▼                                                                   ▼
[ XGBoost Classifier ]                                         [ Isolation Forest ]
(Supervised Weight: 85%)                                       (Anomaly Weight: 15%)
     │                                                                   │
     └─────────────────────────────────┬─────────────────────────────────┘
                                       │
                                       ▼
                  [ Calibrated Ensemble Probability Score ]
                                       │
                                       ▼
                [ Threshold Decision & Plain-English Explainer ]
                                       │
                                       ▼
             [ Economic Savings, Temporal Spike & Analyst Dashboard ]
```

### Step 1: Upload & Delimiter Sniffing
The backend (`app/ingestion/parser.py`) inspects the uploaded file buffer, detects the delimiter (`,`, `;`, `\t`, `|`) using `csv.Sniffer` and frequency heuristics, and extracts column headers without requiring rigid pre-formatting.

### Step 2: Fuzzy Schema Mapping & Normalization
Headers are fuzzy-matched against canonical transaction fields:
- `transaction_id`, `timestamp`, `amount`, `merchant`, `category`, `payment_method`, `location`, `user_id`

Amounts are sanitized by stripping currency symbols (`$`, `₹`, `€`, `£`, `,`), and missing optional fields are safely assigned contextual defaults so any CSV can be scored immediately.

### Step 3: Feature Engineering
Raw records are transformed into numerical and categorical feature vectors (`app/ml/feature_engineering.py`):
- **Amount transformations**: Log-scaled amount, micro-transaction indicators ($< \$5.00$), and high-value flags ($> \$1,000$).
- **Temporal signals**: Hour-of-day extraction, night-window indicators ($00:00 - 05:59$), and weekend flags.
- **Risk category encoding**: Domain-weighted severity for high-risk categories (Cryptocurrency, Gambling, Wire Transfers, Luxury Goods vs. Supermarkets, Utilities).
- **Payment & Location risk weights**: Settlement irreversibility (Crypto, Offshore Wire, Prepaid Cards) and geographic risk proxies (Offshore, VPN, Anonymous Proxy).

### Step 4: Ensemble Inference & Scoring
The feature vector is passed to the ensemble pipeline (`app/ml/model.py`):
$$\text{Score} = 0.85 \cdot P_{\text{XGBoost}}(\text{Fraud}) + 0.15 \cdot S_{\text{IsolationForest}}(\text{Anomaly})$$
Scores are mapped to 4 operational tiers: `LOW` ($< 0.25$), `MEDIUM` ($0.25 - 0.44$), `HIGH` ($0.45 - 0.74$), and `CRITICAL` ($\ge 0.75$).

### Step 5: Plain-English Attribution & Cost Modeling
The explainer engine (`app/ml/explainer.py`) evaluates feature weights to produce a concise summary narrative and an itemized breakdown of high-risk and protective factors. Simultaneously, business costs are computed against the chosen decision threshold ($\tau$):
$$\text{Total Cost} = (\text{FP} \times C_{\text{FP}}) + (\text{FN} \times C_{\text{FN}})$$

### Step 6: Visual Decision Support Dashboard
The frontend displays the flagged volume, temporal burst chart, cost curve, net savings, and a searchable, filterable transaction grid with drill-down factor inspection.

---

## 📊 Metrics We Report

RiskWatch reports honest, un-inflated metrics evaluated on a dedicated, held-out labeled benchmark test set (`riskwatch_held_out_test_set.csv`, $N = 1,000$ transactions, $3.5\%$ base fraud rate, generated with an independent random seed).

### Benchmark Test Set Evaluation ($N = 1,000$)

| Metric | Measured Value | Description / Formula |
| :--- | :---: | :--- |
| **Precision** | **70.0%** (`0.7000`) | Proportion of flagged alerts that are confirmed fraud: $\frac{\text{TP}}{\text{TP} + \text{FP}}$ |
| **Recall (Fraud Catch Rate)** | **100.0%** (`1.0000`) | Proportion of actual fraud successfully detected: $\frac{\text{TP}}{\text{TP} + \text{FN}}$ |
| **False Alarm Rate (FPR)** | **1.55%** (`0.0155`) | Proportion of benign transactions incorrectly flagged: $\frac{\text{FP}}{\text{TN} + \text{FP}}$ |
| **F1-Score** | **0.8235** | Harmonic mean of Precision and Recall |
| **Accuracy** | **98.50%** (`0.9850`) | Overall classification accuracy across all test transactions |
| **ROC-AUC / PR-AUC** | **0.9991 / 0.9776** | Area under the ROC Curve and Precision-Recall Curve |
| **Review Cost (at $\tau^*$)** | **$375.00** | Cost of manual investigation for false alarms ($15 \times \$25.00$) |
| **Money Protected** | **$14,700.00** | Unmonitored fraud loss prevented by catching $35 / 35$ fraud events |
| **Net Money Saved** | **$14,325.00** | Net financial savings after subtracting review investigation friction (**39.2x ROI**) |

### Confusion Matrix Breakdown ($N = 1,000$)

| | Actual Normal (`0`) | Actual Fraud (`1`) | Total |
| :--- | :---: | :---: | :---: |
| **Predicted Normal** | $\text{TN} = 950$ | $\text{FN} = 0$ | $950$ |
| **Predicted Fraud (Flagged)** | $\text{FP} = 15$ | $\text{TP} = 35$ | $50$ |
| **Total Benchmark Samples** | **965** | **35** | **1,000** |

*Default business parameters: Unit False-Positive cost $C_{\text{FP}} = \$25.00$ (analyst review + customer friction), Unit False-Negative cost $C_{\text{FN}} = \$420.00$ (average direct fraud loss).*

---

## 🛡️ Defense-Only Design

> **Track 02 Compliance Notice**: RiskWatch is strictly an **advisory and analytical decision-support system**.

- **No Automated Enforcement**: RiskWatch does **not** automatically block transactions, freeze cards, debit accounts, or interrupt settlement rails.
- **Human-in-the-Loop Workflow**: All outputs are formatted as prioritized review queues with clear explanatory evidence for human compliance officers and fraud analysts.
- **Zero Offensive Capabilities**: The system contains no reverse-lookup tracking, intrusive profiling, or offensive countermeasure mechanisms.

---

## 🧪 Test Data

The repository includes three realistic sample datasets located in `backend/test_data/` for demonstration, evaluation, and edge-case validation:

1. **`riskwatch_held_out_test_set.csv`** ($1,000$ rows):
   - Held-out labeled benchmark test set with ground-truth `is_fraud` labels.
   - Used exclusively for offline model validation and verified precision/recall reporting.
   - Completely separated from training data ($N = 12,000$, independent seed).
2. **`standard_bank_transactions.csv`** ($500$ rows):
   - Unlabeled demo banking transactions with standard headers (`amount`, `timestamp`, `merchant`, `category`, `payment_method`, `location`, `user_id`).
   - Includes realistic temporal fraud bursts for timeline visualization.
3. **`messy_fintech_export.csv`** ($380$ rows):
   - Semicolon-delimited (`;`) export with non-standard headers (`tx_id`, `txn_time`, `amt`, `vendor_name`, `trans_type`, `pay_instrument`, `geo_origin`, `account_uid`).
   - Tests delimiter sniffing, header normalization, and fuzzy schema mapping.

---

## 💻 Tech Stack

### Backend
- **Framework**: [FastAPI](https://fastapi.tiangolo.com/) `0.110.0+` (Python 3.10+)
- **Server**: [Uvicorn](https://www.uvicorn.org/) `0.28.0+`
- **Machine Learning**:
  - [XGBoost](https://xgboost.readthedocs.io/) `2.0.0+` (Supervised Gradient Boosted Trees)
  - [Scikit-Learn](https://scikit-learn.org/) `1.4.0+` (Isolation Forest, StandardScaler, Evaluation Metrics)
  - [Joblib](https://joblib.readthedocs.io/) `1.3.0+` (Model Serialization)
- **Data Ingestion & Processing**: [Pandas](https://pandas.pydata.org/) `2.2.0+`, [NumPy](https://numpy.org/) `1.26.0+`
- **Validation**: [Pydantic v2](https://docs.pydantic.dev/) `2.6.0+`, `python-multipart`

### Frontend
- **Framework**: [React](https://react.dev/) `19.2.8` with [TypeScript](https://www.typescriptlang.org/) `~6.0.2`
- **Build Tool**: [Vite](https://vite.dev/) `8.2.2`
- **Data Visualization**: [Chart.js](https://www.chartjs.org/) `^4.5.1` & [react-chartjs-2](https://react-chartjs-2.js.org/) `^5.3.1`
- **Icons & UI**: [Lucide React](https://lucide.dev/) `^1.34.0`, Custom CSS Design System
- **Linter**: [Oxlint](https://oxc.rs/) `^1.79.0`

---

## 📂 Project Structure

```
risk_watch_project/
├── backend/
│   ├── app/
│   │   ├── ingestion/
│   │   │   └── parser.py            # Delimiter sniffing, fuzzy header matching & CSV preview
│   │   ├── ml/
│   │   │   ├── cost_optimizer.py    # FP vs FN cost tradeoff curve & optimal threshold finder
│   │   │   ├── explainer.py         # Plain-English risk factor attribution engine
│   │   │   ├── feature_engineering.py # Multi-modal feature transformation & risk weightings
│   │   │   ├── model.py             # XGBoost + Isolation Forest ensemble pipeline
│   │   │   └── train.py             # Dataset generation, model training & test set evaluation
│   │   ├── models/
│   │   │   └── schemas.py           # Pydantic request/response data models
│   │   ├── config.py                # Business cost constants & canonical schema definitions
│   │   └── main.py                  # FastAPI application routes & middleware
│   ├── saved_models/
│   │   ├── eval_metrics.json        # Precomputed held-out benchmark evaluation metrics
│   │   └── fraud_model.joblib       # Serialized trained model ensemble bundle
│   ├── test_data/
│   │   ├── messy_fintech_export.csv # Semicolon-delimited sample dataset
│   │   ├── riskwatch_held_out_test_set.csv # Labeled 1,000-row held-out test benchmark
│   │   └── standard_bank_transactions.csv  # Standard 500-row demo banking dataset
│   ├── requirements.txt             # Python dependencies
│   └── run.py                       # Backend server entrypoint
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── CostTradeoffPanel.tsx     # FP vs FN cost tradeoff chart & sensitivity slider
│   │   │   ├── EmptyStateUpload.tsx      # Drag-and-drop CSV upload & sample dataset picker
│   │   │   ├── FraudSpikeChart.tsx       # Temporal fraud burst timeline chart
│   │   │   ├── Header.tsx                # System status bar & quick-action navigation
│   │   │   ├── MetricsOverview.tsx       # KPI overview cards (Volume, Flagged %, Net Savings)
│   │   │   ├── ModelEvalPanel.tsx        # Held-out test evaluation report & confusion matrix
│   │   │   ├── SchemaMappingModal.tsx    # Column mapping confirmation & preview modal
│   │   │   ├── SingleScoreSandbox.tsx    # Interactive single-transaction testing sandbox
│   │   │   ├── TransactionDetailModal.tsx # Plain-English explanation drawer
│   │   │   └── TransactionTable.tsx      # Searchable, filterable, paginated transaction table
│   │   ├── services/
│   │   │   └── api.ts                   # Backend API client
│   │   ├── types/
│   │   │   └── api.ts                   # TypeScript interfaces matching backend schemas
│   │   ├── App.tsx                      # Main application view & state coordinator
│   │   ├── App.css                      # App layout styles
│   │   ├── index.css                    # Design tokens, typography & CSS theme
│   │   └── main.tsx                     # React root mount point
│   ├── package.json                     # Frontend dependencies & scripts
│   ├── tsconfig.json                    # TypeScript compiler configuration
│   └── vite.config.ts                   # Vite configuration
│
└── README.md                            # Project documentation
```

---

## 🚀 Getting Started

Follow these steps to run RiskWatch locally.

### Prerequisites
- **Python 3.10+**
- **Node.js 18+** & **npm**

---

### Step 1: Start the Backend (FastAPI)

```bash
# Navigate to backend directory
cd backend

# Create and activate a virtual environment (optional but recommended)
python -m venv venv
# On Windows:
.\venv\Scripts\activate
# On Linux/macOS:
# source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start the FastAPI server
python run.py
```

- Backend server runs at: **`http://127.0.0.1:8000`**
- Interactive API documentation: **`http://127.0.0.1:8000/docs`**
- Healthcheck endpoint: **`http://127.0.0.1:8000/api/health`**

*(Note: On startup, if no saved model is detected, the backend will automatically generate the training data, train the ensemble pipeline, evaluate on the held-out test set, and save the artifacts).*

---

### Step 2: Start the Frontend (React + Vite)

Open a new terminal window:

```bash
# Navigate to frontend directory
cd frontend

# Install npm dependencies
npm install

# Start the development server
npm run dev
```

- Frontend application runs at: **`http://localhost:5173`**

---

### Step 3: Quick Demo & Testing

1. Open **`http://localhost:5173`** in your browser.
2. In the upload area, click on one of the sample datasets:
   - **Banking Transactions**: Test standard clean CSV ingestion.
   - **Online Store Sales**: Test semicolon delimiter and messy header auto-matching.
   - **Held-Out Test Set**: Test official 1,000-row benchmark evaluation.
3. Review the auto-detected column mappings in the modal and click **Confirm & Scan Transactions**.
4. Explore the **Fraud Spike Timeline**, adjust the **Sensitivity Slider** (Low / Balanced / High), and click on any flagged transaction to view its **Plain-English Factor Attribution**.
5. Click **Model Test Evaluation** in the top navigation bar to inspect the confusion matrix, ROC-AUC, and verified test metrics.
6. Click **Single Scoring Sandbox** to experiment with custom single-transaction inputs and presets.

---

### (Optional) Retrain & Evaluate the Model

To retrain the model and regenerate the benchmark metrics:

```bash
cd backend
python app/ml/train.py
```

This runs the dataset generator ($N = 12,000$), trains the XGBoost and Isolation Forest models, computes metrics against `backend/test_data/riskwatch_held_out_test_set.csv`, and updates `saved_models/eval_metrics.json` and `saved_models/fraud_model.joblib`.

---

## ⚙️ Configuration & Environment Variables

The application works out of the box with zero external configuration or paid API keys required.

| Variable | Location | Default | Description |
| :--- | :--- | :--- | :--- |
| `VITE_API_URL` | `frontend/.env` (optional) | `http://127.0.0.1:8000` | Backend API base URL |
| `DEFAULT_FP_COST` | `backend/app/config.py` | `25.0` | Cost ($/₹) assigned per False Positive (manual review) |
| `DEFAULT_AVG_FRAUD_LOSS` | `backend/app/config.py` | `420.0` | Cost ($/₹) assigned per False Negative (unprevented fraud) |
| `DEFAULT_THRESHOLD` | `backend/app/config.py` | `0.42` | Default operational decision boundary |

---
