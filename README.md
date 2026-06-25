# DataLens: Interactive Data Cleaning & ML Evaluation Platform

DataLens is an interactive web application for exploring a guided machine-learning workflow—from dataset upload and quality analysis to preprocessing configuration, model selection, and evaluation dashboards.

The platform is designed to help users understand common data-quality issues such as missing values, duplicate records, outliers, class imbalance, and highly correlated features before training machine-learning models.

Users can navigate through a structured workflow to inspect datasets, configure cleaning strategies, select machine-learning models, and compare evaluation metrics through a visual dashboard.

> **Current status:** The application currently includes the complete interactive frontend workflow and demo dataset visualizations. Backend-powered CSV analysis, real preprocessing execution, and model training are being integrated incrementally.

## Features

* Guided workflow: Upload → Quality Analysis → Data Cleaning → Model Training → Results
* Interactive dataset preview and data-quality dashboard
* Visual summaries for missing values, duplicates, outliers, correlations, and class distribution
* Cleaning configuration interface for imputation, duplicate removal, encoding, scaling, and imbalance handling
* Model-selection interface for classification and regression workflows
* Evaluation dashboard for metrics such as Accuracy, Precision, Recall, F1-score, ROC-AUC, MAE, RMSE, and R²
* Model comparison tables and visual result summaries
* Responsive dark SaaS-style dashboard UI

## Planned Backend Integration

The next implementation phase will connect the interface to real dataset-processing services:

* CSV upload and validation
* Pandas-based dataset profiling
* Missing-value, duplicate, and outlier detection
* User-configured preprocessing pipeline
* Classification and regression model training
* Real metric generation and model comparison
* Downloadable cleaned datasets and reports

## Data Leakage Prevention Plan

When backend model training is enabled, DataLens will follow a leakage-safe preprocessing workflow:

1. Split raw features and target values into training and test sets.
2. Fit imputers, encoders, and scalers only on the training data.
3. Transform the test data using preprocessing objects fitted on training data.
4. Apply SMOTE only to the training split.
5. Train models on processed training data and evaluate them on the untouched test split.

## Tech Stack

* **Frontend:** React, TypeScript, Vite, Tailwind CSS
* **UI & Visuals:** Lucide React, Motion, custom dashboard components
* **Backend Runtime:** Node.js, Express
* **Planned ML Backend:** Python, FastAPI, Pandas, Scikit-learn, Imbalanced-learn, XGBoost

## Project Structure

```text
src/
├── components/
│   ├── DashboardView.tsx
│   ├── UploadView.tsx
│   ├── QualityView.tsx
│   ├── CleaningView.tsx
│   ├── TrainingView.tsx
│   ├── ResultsView.tsx
│   └── TopNav.tsx
├── data.ts
├── types.ts
├── main.tsx
└── index.css

server.ts
package.json
vite.config.ts
```

## Run Locally

```bash
git clone https://github.com/Akriti339/DataLens-Interactive-Data-Cleaning-ML-Evaluation.git
cd DataLens-Interactive-Data-Cleaning-ML-Evaluation
npm install
npm run dev
```

## Live Demo

[Open DataLens](https://datalens-237082664432.asia-southeast1.run.app/)
