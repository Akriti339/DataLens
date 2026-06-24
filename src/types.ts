export interface DatasetVersion {
  id: string;
  name: string;
  timestamp: string;
  rows: number;
  columns: number;
  missingCount: number;
  outlierCount: number;
  duplicateCount: number;
  qualityScore: number;
  cleaningSteps: string[];
  cleaningConfig: CleaningConfig;
  dataPreview: Record<string, any>[];
  imagesPreview?: { id: string; url: string; label: string; name: string; thumbnailSvg?: string }[];
}

export interface DatasetInfo {
  id: string;
  name: string;
  size: string;
  rows: number;
  columns: number;
  uploadTime: string;
  columnsList: string[];
  schema: { name: string; type: 'numeric' | 'categorical' | 'datetime'; missingCount: number }[];
  missingCount: number;
  outlierCount: number;
  duplicateCount: number;
  dataPreview: Record<string, any>[];
  targetDistribution: { name: string; count: number; percentage: number }[];
  versions?: DatasetVersion[];
  datasetType?: 'tabular' | 'image';
  imagesPreview?: { id: string; url: string; label: string; name: string; thumbnailSvg?: string }[];
}

export interface CleaningConfig {
  numericImputation: 'mean' | 'median' | 'drop';
  categoricalImputation: 'mode' | 'unknown' | 'drop';
  removeDuplicates: boolean;
  outlierStrategy: 'keep' | 'iqr' | 'winsorize';
  oneHotEncoding: boolean;
  standardScaling: boolean;
  smoteEnabled: boolean;
  // Image augmentations
  imageResize?: '64x64' | '128x128' | '224x224';
  imageColorMode?: 'rgb' | 'grayscale';
  imageHorizontalFlip?: boolean;
  imageRotation?: number; // degree
  imageNormalization?: boolean;
}

export interface ModelConfig {
  targetColumn: string;
  taskType: 'classification' | 'regression' | 'image_classification';
  trainTestSplit: number; // e.g. 80
  selectedModels: string[]; // array of model IDs
  // CNN Parameters
  learningRate?: number;
  batchSize?: number;
  epochs?: number;
  optimizer?: 'Adam' | 'SGD' | 'RMSprop';
}

export interface ModelMetric {
  id: string;
  name: string;
  accuracy: number; // or R2 for regression
  precision?: number;
  recall?: number;
  f1Score?: number;
  rocAuc?: number;
  mae?: number; // for regression
  rmse?: number; // for regression
  latency: string;
  status: string;
  featureImportance: { feature: string; importance: number }[];
  confusionMatrix?: {
    tp: number;
    fp: number;
    fn: number;
    tn: number;
  };
  // CNN Specific Metrics
  epochsHistory?: { epoch: number; trainLoss: number; valLoss: number; trainAcc: number; valAcc: number }[];
  imagePredictions?: { id: string; name: string; actualLabel: string; predictedLabel: string; confidence: number; thumbnailSvg?: string }[];
}

export interface Project {
  id: string;
  name: string;
  datasetName: string;
  lastModified: string;
  qualityScore: number;
  status: 'Uploaded' | 'Analyzed' | 'Cleaned' | 'Evaluated';
  dataset?: DatasetInfo;
  cleaningConfig?: CleaningConfig;
  modelConfig?: ModelConfig;
  metrics?: ModelMetric[];
}
