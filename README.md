# DataLens: End-to-End Machine Learning Workflow & Inference Evaluation Platform

DataLens is a full-stack, highly interactive web application designed to model the complete lifecycle of modern Machine Learning pipelines—spanning from data ingestion and quality diagnostics to model training, evaluation, and real-time "What-If" inference simulations.

Developed with a modular architecture, DataLens allows data scientists and engineers to inspect quality, execute multi-class cleaning transformations, train high-accuracy models, compare complex metrics, and visually evaluate local feature attributions using gamified SHAP (Shapley Additive exPlanations) force plots.

## 🚀 Key Features

### 1. Ingestion & Quality Profiling
* **Dynamic Dataset Parsing:** Upload and analyze multiple data structures including multi-class classification (e.g., Customer Churn), numeric regression (e.g., Real Estate Valuations), and medical image arrays (e.g., Pneumonia Chest Scans).
* **Automated Data Quality Checks:** Instant statistical reports highlighting missing values, high-correlation flags, duplicate records, class imbalances, and multidimensional outliers.

### 2. Preprocessing & Data Cleaning
* **Vector Transformation Pipelines:** Configure pipeline scaling transformations such as **StandardScaler** variance normalizing, **One-Hot Encoding** for categorical inputs, and **Imputation** for missing parameters.
* **Class Imbalance Mitigation:** Leverage simulated **SMOTE** (Synthetic Minority Over-sampling Technique) nearest-neighbors interpolation to synthesize records for highly skewed distributions.

### 3. Sandbox Training Engine
* **Parallel Estimator Fitting:** Multi-model selector hosting SOTA models across task types:
  * **Classification/Tabular:** LightGBM, CatBoost, Gradient Boosting, XGBoost, Support Vector Machines (SVM), and Multi-layer Perceptron (MLP).
  * **Regression/Continuous:** Ridge, Lasso (L1 Regularized), Gradient Boosting Regressor, and XGBoost Regressor.
  * **Image/Deep Learning:** DenseNet-121, Vision Transformer (ViT), and Custom sequential CNNs.
* **Cross-Validation Simulation:** Control test/train division matrices, epochs, learning rates, and feature-selection thresholds to run GridSearchCV simulated optimization.

### 4. Interactive What-If Playground & Evaluation
* **Live Inference Sandbox:** Tinker with input parameters in real-time (e.g., customer tenure, monthly charges, contrast filters) to generate instant model predictions and diagnostic outputs.
* **SHAP Force Plots:** Highly detailed gamified local attribution plots that explain exactly how each parameter contributes positively or negatively to the final prediction score.
* **Comprehensive Metrics Hub:** Full-screen performance leaderboard comparison featuring ROC-AUC charts, Confusion Matrices, and training loss history curves.

---

## 🛠️ Technical Stack

* **Frontend:** React 19, TypeScript, Tailwind CSS v4, Lucide React (vector assets), Motion (canvas and interaction transitions).
* **Backend:** Node.js, Express, tsx (TypeScript Execution), esbuild (production bundling).
* **Database & Auth Integration:** Optional Firebase integration for authentication and state serialization.

---

## 📁 Directory Structure

```text
├── src/
│   ├── components/
│   │   ├── TopNav.tsx              # Interactive workflow pipeline navigator
│   │   ├── DashboardView.tsx       # Overall analytical metrics and dataset selector
│   │   ├── UploadView.tsx          # Data ingestion and structural parsing engine
│   │   ├── QualityView.tsx         # Data profiling, outliers, and Gini checks
│   │   ├── CleaningView.tsx        # Pipeline transformation and SMOTE balancing
│   │   ├── TrainingView.tsx        # Grid search optimizer and model selector
│   │   ├── PredictorPlayground.tsx  # Real-time inference What-If playground with SHAP Force Plots
│   │   └── ResultsView.tsx         # Model leaderboards and confusion matrix evaluations
│   ├── types.ts                    # Global TypeScript interfaces and model definitions
│   ├── data.ts                     # Pre-packaged benchmarks and dataset structures
│   ├── main.tsx                    # React client mounting entry
│   └── index.css                   # Global styling and Tailwind CSS imports
├── server.ts                       # Custom Node.js/Express server (handles asset serving & APIs)
├── package.json                    # Project dependencies and workspace scripts
└── vite.config.ts                  # Vite compilation guidelines
```

---

## 🏁 Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### Installation
1. Clone the repository to your local computer:
   ```bash
   git clone <your-repo-url>
   cd datalens
   ```
2. Install dependencies:
   ```bash
   npm install
   ```

### Running in Development
Start the local server in development mode:
```bash
npm run dev
```
The application will launch on `http://localhost:3000`.

### Building for Production
Bundle the client assets and compile the Express server CJS module inside `dist/`:
```bash
npm run build
```

### Running in Production
Run the production build:
```bash
npm run start
```
