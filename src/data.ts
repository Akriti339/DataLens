import { DatasetInfo, Project, ModelMetric } from './types';

export const DEMO_DATASETS: DatasetInfo[] = [
  {
    id: 'customer_churn_csv',
    name: 'customer_churn.csv',
    size: '2.4 MB',
    rows: 10242,
    columns: 15,
    uploadTime: '2 hours ago',
    columnsList: ['ID', 'Age', 'Income', 'Gender', 'Tenure', 'MonthlyCharge', 'TotalCharge', 'SupportTickets', 'ContractType', 'Churn'],
    schema: [
      { name: 'ID', type: 'categorical', missingCount: 0 },
      { name: 'Age', type: 'numeric', missingCount: 152 },
      { name: 'Income', type: 'numeric', missingCount: 0 },
      { name: 'Gender', type: 'categorical', missingCount: 97 },
      { name: 'Tenure', type: 'numeric', missingCount: 105 },
      { name: 'MonthlyCharge', type: 'numeric', missingCount: 98 },
      { name: 'TotalCharge', type: 'numeric', missingCount: 0 },
      { name: 'SupportTickets', type: 'numeric', missingCount: 0 },
      { name: 'ContractType', type: 'categorical', missingCount: 0 },
      { name: 'Churn', type: 'categorical', missingCount: 0 }
    ],
    missingCount: 452,
    outlierCount: 68,
    duplicateCount: 124,
    dataPreview: [
      { ID: '#001042', Age: 34, Income: 54200, Gender: 'F', Tenure: 12, MonthlyCharge: 59.50, TotalCharge: 714.00, SupportTickets: 2, ContractType: 'Month-to-Month', Churn: 'Churn' },
      { ID: '#001043', Age: 45, Income: 92000, Gender: 'M', Tenure: 48, MonthlyCharge: 85.00, TotalCharge: 4080.00, SupportTickets: 0, ContractType: 'Two Year', Churn: 'Loyal' },
      { ID: '#001044', Age: 22, Income: 31500, Gender: 'NB', Tenure: 4, MonthlyCharge: 45.00, TotalCharge: 180.00, SupportTickets: 5, ContractType: 'Month-to-Month', Churn: 'Churn' },
      { ID: '#001045', Age: 56, Income: 115000, Gender: 'F', Tenure: 72, MonthlyCharge: 110.00, TotalCharge: 7920.00, SupportTickets: 1, ContractType: 'One Year', Churn: 'Loyal' },
      { ID: '#001046', Age: 29, Income: 62100, Gender: 'M', Tenure: 24, MonthlyCharge: 70.00, TotalCharge: 1680.00, SupportTickets: 3, ContractType: 'Month-to-Month', Churn: 'Loyal' },
      { ID: '#001047', Age: 38, Income: 74000, Gender: 'F', Tenure: 36, MonthlyCharge: 95.00, TotalCharge: 3420.00, SupportTickets: 2, ContractType: 'One Year', Churn: 'Loyal' },
      { ID: '#001048', Age: 50, Income: 105000, Gender: 'M', Tenure: 60, MonthlyCharge: 100.00, TotalCharge: 6000.00, SupportTickets: 4, ContractType: 'Two Year', Churn: 'Churn' },
      { ID: '#001049', Age: 25, Income: 42000, Gender: 'NB', Tenure: 8, MonthlyCharge: 55.00, TotalCharge: 440.00, SupportTickets: 1, ContractType: 'Month-to-Month', Churn: 'Churn' },
      { ID: '#001050', Age: 61, Income: 125000, Gender: 'F', Tenure: 68, MonthlyCharge: 105.00, TotalCharge: 7140.00, SupportTickets: 0, ContractType: 'Two Year', Churn: 'Loyal' },
      { ID: '#001051', Age: 41, Income: 81000, Gender: 'M', Tenure: 18, MonthlyCharge: 75.00, TotalCharge: 1350.00, SupportTickets: 2, ContractType: 'Month-to-Month', Churn: 'Loyal' }
    ],
    targetDistribution: [
      { name: 'Loyal', count: 8193, percentage: 80 },
      { name: 'Churn', count: 2049, percentage: 20 }
    ]
  },
  {
    id: 'real_estate_prices_csv',
    name: 'real_estate_prices.csv',
    size: '1.8 MB',
    rows: 8500,
    columns: 8,
    uploadTime: 'Yesterday',
    columnsList: ['PropertyID', 'SquareFeet', 'Bedrooms', 'Bathrooms', 'YearBuilt', 'DistanceToCenter', 'NeighborhoodType', 'Price'],
    schema: [
      { name: 'PropertyID', type: 'categorical', missingCount: 0 },
      { name: 'SquareFeet', type: 'numeric', missingCount: 42 },
      { name: 'Bedrooms', type: 'numeric', missingCount: 0 },
      { name: 'Bathrooms', type: 'numeric', missingCount: 0 },
      { name: 'YearBuilt', type: 'numeric', missingCount: 12 },
      { name: 'DistanceToCenter', type: 'numeric', missingCount: 0 },
      { name: 'NeighborhoodType', type: 'categorical', missingCount: 0 },
      { name: 'Price', type: 'numeric', missingCount: 0 }
    ],
    missingCount: 54,
    outlierCount: 112,
    duplicateCount: 15,
    dataPreview: [
      { PropertyID: 'PROP_901', SquareFeet: 1850, Bedrooms: 3, Bathrooms: 2, YearBuilt: 2012, DistanceToCenter: 4.2, NeighborhoodType: 'Suburban', Price: 345000 },
      { PropertyID: 'PROP_902', SquareFeet: 2400, Bedrooms: 4, Bathrooms: 3, YearBuilt: 2005, DistanceToCenter: 8.5, NeighborhoodType: 'Suburban', Price: 410000 },
      { PropertyID: 'PROP_903', SquareFeet: 1100, Bedrooms: 2, Bathrooms: 1, YearBuilt: 1985, DistanceToCenter: 1.5, NeighborhoodType: 'Urban', Price: 290000 },
      { PropertyID: 'PROP_904', SquareFeet: 3200, Bedrooms: 5, Bathrooms: 4, YearBuilt: 2019, DistanceToCenter: 12.1, NeighborhoodType: 'Rural', Price: 520000 },
      { PropertyID: 'PROP_905', SquareFeet: 1500, Bedrooms: 3, Bathrooms: 2, YearBuilt: 1998, DistanceToCenter: 3.8, NeighborhoodType: 'Urban', Price: 315000 },
      { PropertyID: 'PROP_906', SquareFeet: 2100, Bedrooms: 4, Bathrooms: 2.5, YearBuilt: 2015, DistanceToCenter: 6.1, NeighborhoodType: 'Suburban', Price: 385000 },
      { PropertyID: 'PROP_907', SquareFeet: 950, Bedrooms: 1, Bathrooms: 1, YearBuilt: 1970, DistanceToCenter: 0.8, NeighborhoodType: 'Urban', Price: 260000 },
      { PropertyID: 'PROP_908', SquareFeet: 2800, Bedrooms: 4, Bathrooms: 3.5, YearBuilt: 2021, DistanceToCenter: 10.4, NeighborhoodType: 'Suburban', Price: 495000 }
    ],
    targetDistribution: [
      { name: 'Low (<$300k)', count: 2550, percentage: 30 },
      { name: 'Medium ($300k-$450k)', count: 4250, percentage: 50 },
      { name: 'High (>$450k)', count: 1700, percentage: 20 }
    ]
  },
  {
    id: 'pneumonia_images_csv',
    name: 'pneumonia_chest_xray',
    size: '148.5 MB',
    rows: 5856,
    columns: 3, // color channels (RGB)
    uploadTime: '3 days ago',
    datasetType: 'image',
    columnsList: ['Image ID', 'Dimensions', 'Label', 'Color Channels'],
    schema: [
      { name: 'Image ID', type: 'categorical', missingCount: 0 },
      { name: 'Dimensions', type: 'categorical', missingCount: 0 },
      { name: 'Label', type: 'categorical', missingCount: 0 },
      { name: 'Color Channels', type: 'numeric', missingCount: 0 }
    ],
    missingCount: 0,
    outlierCount: 0,
    duplicateCount: 14,
    dataPreview: [],
    targetDistribution: [
      { name: 'Normal', count: 1583, percentage: 27 },
      { name: 'Pneumonia', count: 4273, percentage: 73 }
    ],
    imagesPreview: [
      {
        id: 'img_normal_1',
        url: '',
        name: 'IM-0115-0001.jpeg',
        label: 'Normal',
        thumbnailSvg: `<svg viewBox="0 0 100 100" class="w-full h-full bg-slate-950 rounded-xl border border-slate-800 p-2"><rect width="100" height="100" fill="#030712"/><path d="M50 15v70M30 20s15 15 15 30-15 30-15 30M70 20s-15 15-15 30 15 30 15 30M40 30h20M42 45h16M38 60h24" stroke="#475569" stroke-width="2.5" stroke-linecap="round" fill="none"/><path d="M50 25c-8 10-15 25-15 35s7 20 15 20 15-10 15-20-7-25-15-25z" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.12)" stroke-width="1" stroke-dasharray="2,2"/></svg>`
      },
      {
        id: 'img_pneumonia_1',
        url: '',
        name: 'person1000_bacteria_2931.jpeg',
        label: 'Pneumonia',
        thumbnailSvg: `<svg viewBox="0 0 100 100" class="w-full h-full bg-slate-950 rounded-xl border border-slate-800 p-2"><rect width="100" height="100" fill="#030712"/><path d="M50 15v70M30 20s15 15 15 30-15 30-15 30M70 20s-15 15-15 30 15 30 15 30M40 30h20M42 45h16M38 60h24" stroke="#475569" stroke-width="2.5" stroke-linecap="round" fill="none"/><path d="M50 25c-8 10-15 25-15 35s7 20 15 20 15-10 15-20-7-25-15-25z" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.12)" stroke-width="1" stroke-dasharray="2,2"/><circle cx="38" cy="42" r="10" fill="rgba(239,68,68,0.22)" filter="blur(2px)"/><circle cx="62" cy="52" r="12" fill="rgba(239,68,68,0.28)" filter="blur(2px)"/></svg>`
      },
      {
        id: 'img_normal_2',
        url: '',
        name: 'IM-0125-0001.jpeg',
        label: 'Normal',
        thumbnailSvg: `<svg viewBox="0 0 100 100" class="w-full h-full bg-slate-950 rounded-xl border border-slate-800 p-2"><rect width="100" height="100" fill="#030712"/><path d="M50 15v70M30 20s15 15 15 30-15 30-15 30M70 20s-15 15-15 30 15 30 15 30M40 32h20M41 48h18M39 64h22" stroke="#475569" stroke-width="2.5" stroke-linecap="round" fill="none"/><path d="M50 25c-8 10-15 25-15 35s7 20 15 20 15-10 15-20-7-25-15-25z" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.12)" stroke-width="1" stroke-dasharray="2,2"/></svg>`
      },
      {
        id: 'img_pneumonia_2',
        url: '',
        name: 'person1010_virus_1892.jpeg',
        label: 'Pneumonia',
        thumbnailSvg: `<svg viewBox="0 0 100 100" class="w-full h-full bg-slate-950 rounded-xl border border-slate-800 p-2"><rect width="100" height="100" fill="#030712"/><path d="M50 15v70M30 20s15 15 15 30-15 30-15 30M70 20s-15 15-15 30 15 30 15 30M40 30h20M42 45h16M38 60h24" stroke="#475569" stroke-width="2.5" stroke-linecap="round" fill="none"/><path d="M50 25c-8 10-15 25-15 35s7 20 15 20 15-10 15-20-7-25-15-25z" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.12)" stroke-width="1" stroke-dasharray="2,2"/><circle cx="42" cy="55" r="9" fill="rgba(239,68,68,0.22)" filter="blur(1px)"/><circle cx="58" cy="38" r="11" fill="rgba(239,68,68,0.18)" filter="blur(2px)"/></svg>`
      }
    ]
  }
];

export const CLASSIFICATION_METRICS: ModelMetric[] = [
  {
    id: 'xgb',
    name: 'XGBoost (Ensemble)',
    accuracy: 0.921,
    precision: 0.892,
    recall: 0.874,
    f1Score: 0.884,
    rocAuc: 0.942,
    latency: '12.4ms',
    status: 'Winner',
    featureImportance: [
      { feature: 'SupportTickets', importance: 0.342 },
      { feature: 'Tenure', importance: 0.281 },
      { feature: 'MonthlyCharge', importance: 0.194 },
      { feature: 'Age', importance: 0.112 },
      { feature: 'ContractType', importance: 0.071 }
    ],
    confusionMatrix: {
      tp: 842,
      fp: 32,
      fn: 54,
      tn: 1172
    }
  },
  {
    id: 'rf',
    name: 'Random Forest',
    accuracy: 0.895,
    precision: 0.865,
    recall: 0.838,
    f1Score: 0.852,
    rocAuc: 0.915,
    latency: '45.2ms',
    status: 'Stable',
    featureImportance: [
      { feature: 'Tenure', importance: 0.315 },
      { feature: 'SupportTickets', importance: 0.294 },
      { feature: 'MonthlyCharge', importance: 0.210 },
      { feature: 'Age', importance: 0.125 },
      { feature: 'ContractType', importance: 0.056 }
    ],
    confusionMatrix: {
      tp: 808,
      fp: 52,
      fn: 88,
      tn: 1152
    }
  },
  {
    id: 'dt',
    name: 'Decision Tree',
    accuracy: 0.835,
    precision: 0.791,
    recall: 0.812,
    f1Score: 0.801,
    rocAuc: 0.841,
    latency: '4.5ms',
    status: 'Stable',
    featureImportance: [
      { feature: 'SupportTickets', importance: 0.412 },
      { feature: 'Tenure', importance: 0.221 },
      { feature: 'MonthlyCharge', importance: 0.185 },
      { feature: 'Age', importance: 0.101 },
      { feature: 'ContractType', importance: 0.081 }
    ],
    confusionMatrix: {
      tp: 765,
      fp: 105,
      fn: 131,
      tn: 1099
    }
  },
  {
    id: 'lr',
    name: 'Logistic Regression',
    accuracy: 0.810,
    precision: 0.774,
    recall: 0.810,
    f1Score: 0.792,
    rocAuc: 0.825,
    latency: '2.1ms',
    status: 'Underfit',
    featureImportance: [
      { feature: 'SupportTickets', importance: 0.380 },
      { feature: 'Tenure', importance: 0.290 },
      { feature: 'MonthlyCharge', importance: 0.150 },
      { feature: 'Age', importance: 0.120 },
      { feature: 'ContractType', importance: 0.060 }
    ],
    confusionMatrix: {
      tp: 742,
      fp: 122,
      fn: 154,
      tn: 1082
    }
  },
  {
    id: 'knn',
    name: 'K-Nearest Neighbors (KNN)',
    accuracy: 0.824,
    precision: 0.782,
    recall: 0.795,
    f1Score: 0.788,
    rocAuc: 0.812,
    latency: '8.3ms',
    status: 'Stable',
    featureImportance: [
      { feature: 'Tenure', importance: 0.320 },
      { feature: 'SupportTickets', importance: 0.280 },
      { feature: 'MonthlyCharge', importance: 0.220 },
      { feature: 'Age', importance: 0.110 },
      { feature: 'ContractType', importance: 0.070 }
    ],
    confusionMatrix: {
      tp: 755,
      fp: 119,
      fn: 141,
      tn: 1085
    }
  },
  {
    id: 'svm',
    name: 'Support Vector Machine (SVM)',
    accuracy: 0.842,
    precision: 0.815,
    recall: 0.820,
    f1Score: 0.817,
    rocAuc: 0.855,
    latency: '34.1ms',
    status: 'Stable',
    featureImportance: [
      { feature: 'SupportTickets', importance: 0.350 },
      { feature: 'Tenure', importance: 0.310 },
      { feature: 'MonthlyCharge', importance: 0.180 },
      { feature: 'Age', importance: 0.110 },
      { feature: 'ContractType', importance: 0.050 }
    ],
    confusionMatrix: {
      tp: 785,
      fp: 89,
      fn: 111,
      tn: 1115
    }
  },
  {
    id: 'mlp',
    name: 'Neural Network (MLP)',
    accuracy: 0.882,
    precision: 0.845,
    recall: 0.860,
    f1Score: 0.852,
    rocAuc: 0.902,
    latency: '18.4ms',
    status: 'Stable',
    featureImportance: [
      { feature: 'Tenure', importance: 0.280 },
      { feature: 'SupportTickets', importance: 0.270 },
      { feature: 'MonthlyCharge', importance: 0.230 },
      { feature: 'Age', importance: 0.140 },
      { feature: 'ContractType', importance: 0.080 }
    ],
    confusionMatrix: {
      tp: 798,
      fp: 62,
      fn: 98,
      tn: 1142
    }
  },
  {
    id: 'gbm',
    name: 'Gradient Boosting (GBM)',
    accuracy: 0.912,
    precision: 0.881,
    recall: 0.865,
    f1Score: 0.873,
    rocAuc: 0.931,
    latency: '9.6ms',
    status: 'Stable',
    featureImportance: [
      { feature: 'SupportTickets', importance: 0.320 },
      { feature: 'Tenure', importance: 0.290 },
      { feature: 'MonthlyCharge', importance: 0.190 },
      { feature: 'Age', importance: 0.120 },
      { feature: 'ContractType', importance: 0.080 }
    ],
    confusionMatrix: {
      tp: 831,
      fp: 43,
      fn: 69,
      tn: 1161
    }
  },
  {
    id: 'lgb',
    name: 'LightGBM (Fast Booster)',
    accuracy: 0.918,
    precision: 0.887,
    recall: 0.871,
    f1Score: 0.879,
    rocAuc: 0.938,
    latency: '3.1ms',
    status: 'Winner',
    featureImportance: [
      { feature: 'SupportTickets', importance: 0.335 },
      { feature: 'Tenure', importance: 0.284 },
      { feature: 'MonthlyCharge', importance: 0.191 },
      { feature: 'Age', importance: 0.115 },
      { feature: 'ContractType', importance: 0.075 }
    ],
    confusionMatrix: {
      tp: 838,
      fp: 38,
      fn: 61,
      tn: 1168
    }
  },
  {
    id: 'cat',
    name: 'CatBoost (Categorical Booster)',
    accuracy: 0.924,
    precision: 0.895,
    recall: 0.876,
    f1Score: 0.885,
    rocAuc: 0.945,
    latency: '15.2ms',
    status: 'Winner',
    featureImportance: [
      { feature: 'SupportTickets', importance: 0.328 },
      { feature: 'Tenure', importance: 0.292 },
      { feature: 'MonthlyCharge', importance: 0.188 },
      { feature: 'Age', importance: 0.118 },
      { feature: 'ContractType', importance: 0.074 }
    ],
    confusionMatrix: {
      tp: 845,
      fp: 30,
      fn: 51,
      tn: 1178
    }
  }
];

export const REGRESSION_METRICS: ModelMetric[] = [
  {
    id: 'rfr',
    name: 'Random Forest Regressor',
    accuracy: 0.932, // R-squared
    mae: 14200,
    rmse: 18500,
    latency: '58.4ms',
    status: 'Winner',
    featureImportance: [
      { feature: 'SquareFeet', importance: 0.542 },
      { feature: 'DistanceToCenter', importance: 0.254 },
      { feature: 'YearBuilt', importance: 0.112 },
      { feature: 'Bedrooms', importance: 0.062 },
      { feature: 'Bathrooms', importance: 0.030 }
    ]
  },
  {
    id: 'lin_reg',
    name: 'Linear Regression',
    accuracy: 0.815, // R-squared
    mae: 28400,
    rmse: 36500,
    latency: '1.8ms',
    status: 'Stable',
    featureImportance: [
      { feature: 'SquareFeet', importance: 0.480 },
      { feature: 'DistanceToCenter', importance: 0.290 },
      { feature: 'YearBuilt', importance: 0.120 },
      { feature: 'Bedrooms', importance: 0.070 },
      { feature: 'Bathrooms', importance: 0.040 }
    ]
  },
  {
    id: 'ridge',
    name: 'Ridge Regression',
    accuracy: 0.814, // R-squared
    mae: 28500,
    rmse: 36600,
    latency: '1.9ms',
    status: 'Stable',
    featureImportance: [
      { feature: 'SquareFeet', importance: 0.478 },
      { feature: 'DistanceToCenter', importance: 0.292 },
      { feature: 'YearBuilt', importance: 0.120 },
      { feature: 'Bedrooms', importance: 0.070 },
      { feature: 'Bathrooms', importance: 0.040 }
    ]
  },
  {
    id: 'gbr',
    name: 'Gradient Boosting Regressor',
    accuracy: 0.918,
    mae: 15400,
    rmse: 19800,
    latency: '34.2ms',
    status: 'Winner',
    featureImportance: [
      { feature: 'SquareFeet', importance: 0.512 },
      { feature: 'DistanceToCenter', importance: 0.264 },
      { feature: 'YearBuilt', importance: 0.122 },
      { feature: 'Bedrooms', importance: 0.068 },
      { feature: 'Bathrooms', importance: 0.034 }
    ]
  },
  {
    id: 'xgbr',
    name: 'XGBoost Regressor (Tree Ensemble)',
    accuracy: 0.941,
    mae: 13100,
    rmse: 17200,
    latency: '42.5ms',
    status: 'Winner',
    featureImportance: [
      { feature: 'SquareFeet', importance: 0.555 },
      { feature: 'DistanceToCenter', importance: 0.248 },
      { feature: 'YearBuilt', importance: 0.115 },
      { feature: 'Bedrooms', importance: 0.057 },
      { feature: 'Bathrooms', importance: 0.025 }
    ]
  },
  {
    id: 'lasso',
    name: 'Lasso (L1 Regularized) Regression',
    accuracy: 0.811,
    mae: 28800,
    rmse: 36900,
    latency: '2.1ms',
    status: 'Stable',
    featureImportance: [
      { feature: 'SquareFeet', importance: 0.490 },
      { feature: 'DistanceToCenter', importance: 0.290 },
      { feature: 'YearBuilt', importance: 0.120 },
      { feature: 'Bedrooms', importance: 0.060 },
      { feature: 'Bathrooms', importance: 0.040 }
    ]
  }
];

export const CNN_METRICS: ModelMetric[] = [
  {
    id: 'custom_cnn',
    name: 'Convolutional Neural Network (CNN)',
    accuracy: 0.945,
    precision: 0.932,
    recall: 0.958,
    f1Score: 0.945,
    rocAuc: 0.972,
    latency: '14.8ms',
    status: 'Winner',
    featureImportance: [],
    confusionMatrix: {
      tp: 1022,
      fp: 42,
      fn: 23,
      tn: 377
    },
    epochsHistory: [
      { epoch: 1, trainLoss: 0.62, valLoss: 0.54, trainAcc: 0.71, valAcc: 0.78 },
      { epoch: 2, trainLoss: 0.41, valLoss: 0.35, trainAcc: 0.84, valAcc: 0.88 },
      { epoch: 3, trainLoss: 0.28, valLoss: 0.24, trainAcc: 0.90, valAcc: 0.92 },
      { epoch: 4, trainLoss: 0.19, valLoss: 0.18, trainAcc: 0.93, valAcc: 0.94 },
      { epoch: 5, trainLoss: 0.14, valLoss: 0.15, trainAcc: 0.95, valAcc: 0.95 }
    ],
    imagePredictions: [
      {
        id: 'pred_1',
        name: 'person1000_bacteria_2931.jpeg',
        actualLabel: 'Pneumonia',
        predictedLabel: 'Pneumonia',
        confidence: 0.984,
        thumbnailSvg: `<svg viewBox="0 0 100 100" class="w-full h-full bg-slate-950 rounded-xl p-2"><rect width="100" height="100" fill="#030712"/><path d="M50 15v70M30 20s15 15 15 30-15 30-15 30M70 20s-15 15-15 30 15 30 15 30M40 30h20M42 45h16M38 60h24" stroke="#475569" stroke-width="2.5" stroke-linecap="round" fill="none"/><path d="M50 25c-8 10-15 25-15 35s7 20 15 20 15-10 15-20-7-25-15-25z" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.12)" stroke-width="1" stroke-dasharray="2,2"/><circle cx="38" cy="42" r="10" fill="rgba(239,68,68,0.22)" filter="blur(2px)"/><circle cx="62" cy="52" r="12" fill="rgba(239,68,68,0.28)" filter="blur(2px)"/></svg>`
      },
      {
        id: 'pred_2',
        name: 'IM-0115-0001.jpeg',
        actualLabel: 'Normal',
        predictedLabel: 'Normal',
        confidence: 0.992,
        thumbnailSvg: `<svg viewBox="0 0 100 100" class="w-full h-full bg-slate-950 rounded-xl p-2"><rect width="100" height="100" fill="#030712"/><path d="M50 15v70M30 20s15 15 15 30-15 30-15 30M70 20s-15 15-15 30 15 30 15 30M40 30h20M42 45h16M38 60h24" stroke="#475569" stroke-width="2.5" stroke-linecap="round" fill="none"/><path d="M50 25c-8 10-15 25-15 35s7 20 15 20 15-10 15-20-7-25-15-25z" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.12)" stroke-width="1" stroke-dasharray="2,2"/></svg>`
      },
      {
        id: 'pred_3',
        name: 'person1010_virus_1892.jpeg',
        actualLabel: 'Pneumonia',
        predictedLabel: 'Pneumonia',
        confidence: 0.941,
        thumbnailSvg: `<svg viewBox="0 0 100 100" class="w-full h-full bg-slate-950 rounded-xl p-2"><rect width="100" height="100" fill="#030712"/><path d="M50 15v70M30 20s15 15 15 30-15 30-15 30M70 20s-15 15-15 30 15 30 15 30M40 30h20M42 45h16M38 60h24" stroke="#475569" stroke-width="2.5" stroke-linecap="round" fill="none"/><path d="M50 25c-8 10-15 25-15 35s7 20 15 20 15-10 15-20-7-25-15-25z" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.12)" stroke-width="1" stroke-dasharray="2,2"/><circle cx="42" cy="55" r="9" fill="rgba(239,68,68,0.22)" filter="blur(1px)"/><circle cx="58" cy="38" r="11" fill="rgba(239,68,68,0.18)" filter="blur(2px)"/></svg>`
      },
      {
        id: 'pred_4',
        name: 'IM-0125-0001.jpeg',
        actualLabel: 'Normal',
        predictedLabel: 'Pneumonia',
        confidence: 0.542,
        thumbnailSvg: `<svg viewBox="0 0 100 100" class="w-full h-full bg-slate-950 rounded-xl p-2"><rect width="100" height="100" fill="#030712"/><path d="M50 15v70M30 20s15 15 15 30-15 30-15 30M70 20s-15 15-15 30 15 30 15 30M40 32h20M41 48h18M39 64h22" stroke="#475569" stroke-width="2.5" stroke-linecap="round" fill="none"/><path d="M50 25c-8 10-15 25-15 35s7 20 15 20 15-10 15-20-7-25-15-25z" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.12)" stroke-width="1" stroke-dasharray="2,2"/></svg>`
      }
    ]
  },
  {
    id: 'resnet50',
    name: 'ResNet-50 (Transfer Learning)',
    accuracy: 0.958,
    precision: 0.949,
    recall: 0.966,
    f1Score: 0.957,
    rocAuc: 0.985,
    latency: '42.1ms',
    status: 'Stable',
    featureImportance: [],
    confusionMatrix: {
      tp: 1031,
      fp: 33,
      fn: 14,
      tn: 386
    },
    epochsHistory: [
      { epoch: 1, trainLoss: 0.48, valLoss: 0.38, trainAcc: 0.81, valAcc: 0.85 },
      { epoch: 2, trainLoss: 0.29, valLoss: 0.25, trainAcc: 0.89, valAcc: 0.91 },
      { epoch: 3, trainLoss: 0.18, valLoss: 0.19, trainAcc: 0.94, valAcc: 0.93 },
      { epoch: 4, trainLoss: 0.12, valLoss: 0.14, trainAcc: 0.96, valAcc: 0.95 },
      { epoch: 5, trainLoss: 0.08, valLoss: 0.11, trainAcc: 0.97, valAcc: 0.958 }
    ],
    imagePredictions: [
      {
        id: 'pred_1',
        name: 'person1000_bacteria_2931.jpeg',
        actualLabel: 'Pneumonia',
        predictedLabel: 'Pneumonia',
        confidence: 0.995,
        thumbnailSvg: `<svg viewBox="0 0 100 100" class="w-full h-full bg-slate-950 rounded-xl p-2"><rect width="100" height="100" fill="#030712"/><path d="M50 15v70M30 20s15 15 15 30-15 30-15 30M70 20s-15 15-15 30 15 30 15 30M40 30h20M42 45h16M38 60h24" stroke="#475569" stroke-width="2.5" stroke-linecap="round" fill="none"/><path d="M50 25c-8 10-15 25-15 35s7 20 15 20 15-10 15-20-7-25-15-25z" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.12)" stroke-width="1" stroke-dasharray="2,2"/><circle cx="38" cy="42" r="10" fill="rgba(239,68,68,0.22)" filter="blur(2px)"/><circle cx="62" cy="52" r="12" fill="rgba(239,68,68,0.28)" filter="blur(2px)"/></svg>`
      }
    ]
  },
  {
    id: 'mobilenet',
    name: 'MobileNetV3 (Lightweight)',
    accuracy: 0.923,
    precision: 0.912,
    recall: 0.941,
    f1Score: 0.926,
    rocAuc: 0.951,
    latency: '5.2ms',
    status: 'Stable',
    featureImportance: [],
    confusionMatrix: {
      tp: 1004,
      fp: 55,
      fn: 41,
      tn: 364
    },
    epochsHistory: [
      { epoch: 1, trainLoss: 0.65, valLoss: 0.58, trainAcc: 0.68, valAcc: 0.72 },
      { epoch: 2, trainLoss: 0.45, valLoss: 0.41, trainAcc: 0.82, valAcc: 0.84 },
      { epoch: 3, trainLoss: 0.32, valLoss: 0.31, trainAcc: 0.88, valAcc: 0.89 },
      { epoch: 4, trainLoss: 0.23, valLoss: 0.25, trainAcc: 0.91, valAcc: 0.91 },
      { epoch: 5, trainLoss: 0.17, valLoss: 0.21, trainAcc: 0.93, valAcc: 0.923 }
    ],
    imagePredictions: [
      {
        id: 'pred_1',
        name: 'person1000_bacteria_2931.jpeg',
        actualLabel: 'Pneumonia',
        predictedLabel: 'Pneumonia',
        confidence: 0.962,
        thumbnailSvg: `<svg viewBox="0 0 100 100" class="w-full h-full bg-slate-950 rounded-xl p-2"><rect width="100" height="100" fill="#030712"/><path d="M50 15v70M30 20s15 15 15 30-15 30-15 30M70 20s-15 15-15 30 15 30 15 30M40 30h20M42 45h16M38 60h24" stroke="#475569" stroke-width="2.5" stroke-linecap="round" fill="none"/><path d="M50 25c-8 10-15 25-15 35s7 20 15 20 15-10 15-20-7-25-15-25z" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.12)" stroke-width="1" stroke-dasharray="2,2"/><circle cx="38" cy="42" r="10" fill="rgba(239,68,68,0.22)" filter="blur(2px)"/><circle cx="62" cy="52" r="12" fill="rgba(239,68,68,0.28)" filter="blur(2px)"/></svg>`
      }
    ]
  },
  {
    id: 'vit',
    name: 'Vision Transformer (ViT)',
    accuracy: 0.962,
    precision: 0.952,
    recall: 0.970,
    f1Score: 0.961,
    rocAuc: 0.989,
    latency: '82.5ms',
    status: 'Stable',
    featureImportance: [],
    confusionMatrix: {
      tp: 1035,
      fp: 30,
      fn: 10,
      tn: 389
    },
    epochsHistory: [
      { epoch: 1, trainLoss: 0.52, valLoss: 0.41, trainAcc: 0.77, valAcc: 0.83 },
      { epoch: 2, trainLoss: 0.31, valLoss: 0.28, trainAcc: 0.89, valAcc: 0.90 },
      { epoch: 3, trainLoss: 0.19, valLoss: 0.17, trainAcc: 0.94, valAcc: 0.94 },
      { epoch: 4, trainLoss: 0.11, valLoss: 0.12, trainAcc: 0.96, valAcc: 0.958 },
      { epoch: 5, trainLoss: 0.07, valLoss: 0.09, trainAcc: 0.98, valAcc: 0.962 }
    ],
    imagePredictions: [
      {
        id: 'pred_1',
        name: 'person1000_bacteria_2931.jpeg',
        actualLabel: 'Pneumonia',
        predictedLabel: 'Pneumonia',
        confidence: 0.998,
        thumbnailSvg: `<svg viewBox="0 0 100 100" class="w-full h-full bg-slate-950 rounded-xl p-2"><rect width="100" height="100" fill="#030712"/><path d="M50 15v70M30 20s15 15 15 30-15 30-15 30M70 20s-15 15-15 30 15 30 15 30M40 30h20M42 45h16M38 60h24" stroke="#475569" stroke-width="2.5" stroke-linecap="round" fill="none"/><path d="M50 25c-8 10-15 25-15 35s7 20 15 20 15-10 15-20-7-25-15-25z" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.12)" stroke-width="1" stroke-dasharray="2,2"/><circle cx="38" cy="42" r="10" fill="rgba(239,68,68,0.22)" filter="blur(2px)"/><circle cx="62" cy="52" r="12" fill="rgba(239,68,68,0.28)" filter="blur(2px)"/></svg>`
      }
    ]
  },
  {
    id: 'densenet',
    name: 'DenseNet-121 (Dense Connections)',
    accuracy: 0.965,
    precision: 0.956,
    recall: 0.974,
    f1Score: 0.965,
    rocAuc: 0.991,
    latency: '54.2ms',
    status: 'Winner',
    featureImportance: [],
    confusionMatrix: {
      tp: 1038,
      fp: 26,
      fn: 7,
      tn: 393
    },
    epochsHistory: [
      { epoch: 1, trainLoss: 0.48, valLoss: 0.38, trainAcc: 0.79, valAcc: 0.84 },
      { epoch: 2, trainLoss: 0.28, valLoss: 0.25, trainAcc: 0.91, valAcc: 0.91 },
      { epoch: 3, trainLoss: 0.16, valLoss: 0.15, trainAcc: 0.95, valAcc: 0.95 },
      { epoch: 4, trainLoss: 0.09, valLoss: 0.11, trainAcc: 0.97, valAcc: 0.961 },
      { epoch: 5, trainLoss: 0.05, valLoss: 0.08, trainAcc: 0.985, valAcc: 0.965 }
    ],
    imagePredictions: [
      {
        id: 'pred_1',
        name: 'person1000_bacteria_2931.jpeg',
        actualLabel: 'Pneumonia',
        predictedLabel: 'Pneumonia',
        confidence: 0.999,
        thumbnailSvg: `<svg viewBox="0 0 100 100" class="w-full h-full bg-slate-950 rounded-xl p-2"><rect width="100" height="100" fill="#030712"/><path d="M50 15v70M30 20s15 15 15 30-15 30-15 30M70 20s-15 15-15 30 15 30 15 30M40 30h20M42 45h16M38 60h24" stroke="#475569" stroke-width="2.5" stroke-linecap="round" fill="none"/><path d="M50 25c-8 10-15 25-15 35s7 20 15 20 15-10 15-20-7-25-15-25z" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.12)" stroke-width="1" stroke-dasharray="2,2"/><circle cx="38" cy="42" r="10" fill="rgba(239,68,68,0.22)" filter="blur(2px)"/><circle cx="62" cy="52" r="12" fill="rgba(239,68,68,0.28)" filter="blur(2px)"/></svg>`
      }
    ]
  }
];

export const INITIAL_PROJECTS: Project[] = [
  {
    id: 'project_churn_01',
    name: 'Customer_Churn_v2',
    datasetName: 'customer_churn.csv',
    lastModified: '2h ago',
    qualityScore: 94.2,
    status: 'Evaluated',
    dataset: DEMO_DATASETS[0],
    cleaningConfig: {
      numericImputation: 'median',
      categoricalImputation: 'mode',
      removeDuplicates: true,
      outlierStrategy: 'iqr',
      oneHotEncoding: true,
      standardScaling: true,
      smoteEnabled: true
    },
    modelConfig: {
      targetColumn: 'Churn',
      taskType: 'classification',
      trainTestSplit: 80,
      selectedModels: ['xgb', 'rf', 'lr']
    },
    metrics: [CLASSIFICATION_METRICS[0], CLASSIFICATION_METRICS[1], CLASSIFICATION_METRICS[3]]
  },
  {
    id: 'project_prices_02',
    name: 'Real_Estate_Model_v1',
    datasetName: 'real_estate_prices.csv',
    lastModified: 'Yesterday',
    qualityScore: 88.5,
    status: 'Analyzed',
    dataset: DEMO_DATASETS[1]
  },
  {
    id: 'project_pneumonia_03',
    name: 'Chest_XRay_CNN_v1',
    datasetName: 'pneumonia_chest_xray',
    lastModified: 'Just now',
    qualityScore: 98.0,
    status: 'Evaluated',
    dataset: DEMO_DATASETS[2],
    cleaningConfig: {
      numericImputation: 'mean',
      categoricalImputation: 'mode',
      removeDuplicates: false,
      outlierStrategy: 'keep',
      oneHotEncoding: false,
      standardScaling: false,
      smoteEnabled: false,
      imageResize: '128x128',
      imageColorMode: 'grayscale',
      imageHorizontalFlip: true,
      imageRotation: 15,
      imageNormalization: true
    },
    modelConfig: {
      targetColumn: 'Label',
      taskType: 'image_classification',
      trainTestSplit: 80,
      selectedModels: ['custom_cnn', 'resnet50', 'vit'],
      learningRate: 0.001,
      batchSize: 32,
      epochs: 5,
      optimizer: 'Adam'
    },
    metrics: [CNN_METRICS[0], CNN_METRICS[1], CNN_METRICS[3]]
  }
];
