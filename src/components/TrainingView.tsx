import { useState, useEffect, ChangeEvent } from 'react';
import { 
  Cpu, 
  Settings, 
  HelpCircle, 
  Flame, 
  ShieldAlert, 
  Sparkles, 
  CheckCircle,
  Play,
  RotateCw,
  Info,
  Layers,
  Sliders,
  Check,
  Database,
  Activity,
  TrendingUp
} from 'lucide-react';
import { DatasetInfo, ModelConfig } from '../types';

interface TrainingViewProps {
  activeDataset: DatasetInfo | null;
  modelConfig: ModelConfig;
  onUpdateConfig: (config: ModelConfig) => void;
  onRunTraining: () => void;
}

export default function TrainingView({ 
  activeDataset, 
  modelConfig, 
  onUpdateConfig, 
  onRunTraining 
}: TrainingViewProps) {
  const [trainingInProgress, setTrainingInProgress] = useState(false);
  const [trainStep, setTrainStep] = useState('');
  const [epochProgress, setEpochProgress] = useState<string[]>([]);
  const [selectedPipelineStage, setSelectedPipelineStage] = useState<'ingestion' | 'diagnostics' | 'cleaning' | 'training' | 'evaluation'>('training');

  if (!activeDataset) {
    return (
      <div className="glass-card rounded-3xl p-12 text-center space-y-4 animate-fade-in">
        <Cpu className="w-12 h-12 text-white/20 mx-auto" />
        <h3 className="font-display font-bold text-lg text-white">No Dataset Loaded</h3>
        <p className="text-white/40 text-xs max-w-sm mx-auto">
          Please upload or import a dataset first to configure machine learning models.
        </p>
      </div>
    );
  }

  const isImageDataset = activeDataset.datasetType === 'image';

  // CNN and standard tabular models lists
  const cnnModels = [
    { id: 'custom_cnn', name: 'DataLens CNN-Light (v1)', desc: 'Custom 4-layer sequential Convolutional Neural Network. Highly lightweight and ideal for rapid chest scan segmentation.', badge: 'Recommended', badgeColor: 'text-cyan-400 bg-cyan-500/10 border-cyan-400/20' },
    { id: 'resnet50', name: 'ResNet-50 Transfer Net', desc: 'SOTA residual network with 50 deep layers. Utilizes weights pre-trained on ImageNet to capture high-order medical shapes.', badge: 'SOTA Accuracy', badgeColor: 'text-[#adc6ff] bg-blue-500/10 border-blue-400/20' },
    { id: 'mobilenet', name: 'MobileNet-v3 Compact', desc: 'Extremely efficient mobile convolution block designed for rapid GPU learning cycles with low parameter overhead.', badge: 'Highly Efficient', badgeColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
    { id: 'vit', name: 'Vision Transformer (ViT)', desc: 'Self-attention based visual block partition transformer. Captures global medical context relationships.', badge: 'SOTA Attention', badgeColor: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
    { id: 'densenet', name: 'DenseNet-121 Deep Scan', desc: 'Densely connected convolutional layers reinforcing continuous feature maps to capture medical tissue detail.', badge: 'Clinical Winner', badgeColor: 'text-purple-400 bg-purple-500/10 border-purple-500/20' }
  ];

  const classificationModels = [
    { id: 'xgb', name: 'XGBoost (Ensemble)', desc: 'Gradient boosted decision trees designed for high speed and performance.', badge: 'Recommended', badgeColor: 'text-[#adc6ff] bg-blue-500/10 border-blue-400/20' },
    { id: 'rf', name: 'Random Forest', desc: 'Ensemble forest model. Constructing multiple decision trees. Stable under noise.', badge: 'Stable', badgeColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
    { id: 'dt', name: 'Decision Tree', desc: 'Classic hierarchical tree. Highly interpretable node routes.', badge: 'Stable', badgeColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
    { id: 'lr', name: 'Logistic Regression', desc: 'Simple classification mapping logistic curve boundaries.', badge: 'Legacy', badgeColor: 'text-white/40 bg-white/5 border-white/10' },
    { id: 'knn', name: 'K-Nearest Neighbors (KNN)', desc: 'Distance based categorization on cluster density.', badge: 'Stable', badgeColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
    { id: 'svm', name: 'Support Vector Machine (SVM)', desc: 'High-dimensional hyperplane dividers. Great for small-to-mid rows.', badge: 'Compute Heavy', badgeColor: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
    { id: 'lgb', name: 'LightGBM (Fast Booster)', desc: 'Highly scalable histogram-based gradient booster designed for extreme speed and low footprint.', badge: 'Fast Booster', badgeColor: 'text-cyan-400 bg-cyan-500/10 border-cyan-400/20' },
    { id: 'cat', name: 'CatBoost (Categorical Booster)', desc: 'Optimized gradient booster with symmetric tree structures. Exceptional performance for categorical structures.', badge: 'Winner', badgeColor: 'text-purple-400 bg-purple-500/10 border-purple-500/20' },
    { id: 'mlp', name: 'Neural Network (MLP)', desc: 'Multi-layer perceptron neural layer mapping non-linear features with backpropagation weights.', badge: 'Deep Learning', badgeColor: 'text-pink-400 bg-pink-500/10 border-pink-500/20' },
    { id: 'gbm', name: 'Gradient Boosting (GBM)', desc: 'Classic sequential ensemble gradient boosting trees aiming for residual minimization.', badge: 'Robust', badgeColor: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20' }
  ];

  const regressionModels = [
    { id: 'rfr', name: 'Random Forest Regressor', desc: 'Multiple continuous decision trees aggregated to smooth out variance.', badge: 'Recommended', badgeColor: 'text-[#adc6ff] bg-blue-500/10 border-blue-400/20' },
    { id: 'lin_reg', name: 'Linear Regression', desc: 'Continuous standard linear fit targeting mean squared error minimization.', badge: 'Stable', badgeColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
    { id: 'ridge', name: 'Ridge Regression', desc: 'L2 Regularized continuous regression to mitigate extreme parameter scaling.', badge: 'Stable', badgeColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
    { id: 'gbr', name: 'Gradient Boosting Regressor', desc: 'Classic gradient boosted decision tree regressor building continuous residual minimizes.', badge: 'Stable', badgeColor: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20' },
    { id: 'xgbr', name: 'XGBoost Regressor', desc: 'Extreme gradient boosted regressor for precise predictive regression curves.', badge: 'Best Fit', badgeColor: 'text-cyan-400 bg-cyan-500/10 border-cyan-400/20' },
    { id: 'lasso', name: 'Lasso (L1) Regression', desc: 'L1 Regularization continuous fit forcing negligible coefficients to zero.', badge: 'Regularized', badgeColor: 'text-amber-400 bg-amber-500/10 border-amber-500/20' }
  ];

  const currentModels = isImageDataset 
    ? cnnModels 
    : (modelConfig.taskType === 'classification' ? classificationModels : regressionModels);

  // Auto set taskType if image dataset loaded
  useEffect(() => {
    if (isImageDataset && modelConfig.taskType !== 'image_classification') {
      onUpdateConfig({
        ...modelConfig,
        taskType: 'image_classification',
        targetColumn: 'Class',
        selectedModels: ['custom_cnn'],
        learningRate: 0.001,
        batchSize: 32,
        epochs: 10,
        optimizer: 'Adam'
      });
    }
  }, [isImageDataset]);

  const handleTaskTypeChange = (type: 'classification' | 'regression' | 'image_classification') => {
    const defaultTarget = type === 'image_classification' 
      ? 'Class' 
      : (type === 'classification' ? 'Churn' : 'Price');
    const defaultSelected = type === 'image_classification' 
      ? ['custom_cnn'] 
      : (type === 'classification' ? ['xgb', 'rf'] : ['rfr']);
    
    onUpdateConfig({
      ...modelConfig,
      taskType: type,
      targetColumn: defaultTarget,
      selectedModels: defaultSelected,
      learningRate: type === 'image_classification' ? 0.001 : undefined,
      batchSize: type === 'image_classification' ? 32 : undefined,
      epochs: type === 'image_classification' ? 10 : undefined,
      optimizer: type === 'image_classification' ? 'Adam' : undefined,
    });
  };

  const handleTargetChange = (e: ChangeEvent<HTMLSelectElement>) => {
    onUpdateConfig({ ...modelConfig, targetColumn: e.target.value });
  };

  const handleSplitChange = (e: ChangeEvent<HTMLInputElement>) => {
    onUpdateConfig({ ...modelConfig, trainTestSplit: parseInt(e.target.value) });
  };

  const handleToggleModel = (id: string) => {
    let updated = [...modelConfig.selectedModels];
    if (updated.includes(id)) {
      updated = updated.filter(m => m !== id);
    } else {
      updated.push(id);
    }
    onUpdateConfig({ ...modelConfig, selectedModels: updated });
  };

  const handleSelectAllModels = () => {
    const allIds = currentModels.map(m => m.id);
    onUpdateConfig({ ...modelConfig, selectedModels: allIds });
  };

  const executeTrainingSimulation = () => {
    if (modelConfig.selectedModels.length === 0) {
      alert("Please select at least one machine learning model architecture.");
      return;
    }
    setTrainingInProgress(true);
    setEpochProgress([]);

    if (modelConfig.taskType === 'image_classification') {
      // Custom Deep CNN training logs output
      setTrainStep('Initializing CUDA context & mapping GPU tensor buffers...');
      
      setTimeout(() => {
        setTrainStep('Loading images preview pipeline and standardizing layers...');
      }, 800);

      const maxEpochs = modelConfig.epochs || 10;
      // Stagger outputs of epochs
      for (let i = 1; i <= Math.min(5, maxEpochs); i++) {
        setTimeout(() => {
          const loss = (0.65 - (i * 0.05) + Math.random() * 0.02).toFixed(4);
          const valLoss = (0.58 - (i * 0.04) + Math.random() * 0.02).toFixed(4);
          const acc = (74 + i * 2.3 + Math.random() * 1.5).toFixed(1);
          const valAcc = (76 + i * 2.1 + Math.random() * 1.5).toFixed(1);
          
          setEpochProgress(prev => [
            ...prev,
            `Epoch ${i}/${maxEpochs} - Loss: ${loss} - Acc: ${acc}% - Val_Loss: ${valLoss} - Val_Acc: ${valAcc}%`
          ]);
          setTrainStep(`Running CNN SGD/Adam Optimization - Processing Epoch ${i} of ${maxEpochs}...`);
        }, 1000 + i * 650);
      }

      setTimeout(() => {
        setTrainStep('Compiling feature heatmaps & predictive confusion matrices...');
      }, 1000 + Math.min(5, maxEpochs) * 650 + 400);

      setTimeout(() => {
        setTrainingInProgress(false);
        onRunTraining();
      }, 1000 + Math.min(5, maxEpochs) * 650 + 1200);

    } else {
      // Tabular training logs
      setTrainStep('Allocating parallel sandbox workers...');

      setTimeout(() => {
        setTrainStep('Preprocessing dataset rows (applying scaling & normalization)...');
      }, 800);

      setTimeout(() => {
        setTrainStep('Fitting model 1 of ' + modelConfig.selectedModels.length + '...');
      }, 1800);

      setTimeout(() => {
        setTrainStep('Fitting remaining validation models & weights...');
      }, 2800);

      setTimeout(() => {
        setTrainStep('Compiling confusion matrices & SHAP explainability variables...');
      }, 3800);

      setTimeout(() => {
        setTrainingInProgress(false);
        onRunTraining();
      }, 4500);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in relative">
      {/* Simulation Screen Overlay */}
      {trainingInProgress && (
        <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-md flex flex-col items-center justify-center p-6 space-y-6">
          <div className="w-20 h-20 rounded-full border-4 border-slate-800 flex items-center justify-center relative shadow-2xl">
            <RotateCw className="w-8 h-8 text-cyan-400 animate-spin" />
            <div className="absolute inset-0 rounded-full border-4 border-t-cyan-400 border-slate-800"></div>
          </div>
          <div className="text-center space-y-2 max-w-lg">
            <h3 className="font-display font-bold text-xl text-white">DataLens ML training engine running</h3>
            <p className="text-cyan-400 font-mono text-xs">{trainStep}</p>
          </div>

          {epochProgress.length > 0 && (
            <div className="w-full max-w-xl bg-slate-950 border border-slate-850 p-4 rounded-xl font-mono text-[10px] text-slate-400 space-y-1 max-h-[160px] overflow-y-auto">
              <div className="text-slate-500 uppercase tracking-wider text-[8px] mb-2 font-bold flex justify-between">
                <span>GPU Terminal Live logs</span>
                <span className="text-green-400">CUDA active</span>
              </div>
              {epochProgress.map((line, idx) => (
                <div key={idx} className="flex gap-2 items-center text-emerald-400/90 animate-fade-in">
                  <Check className="w-3 h-3 text-emerald-500 shrink-0" />
                  <span>{line}</span>
                </div>
              ))}
            </div>
          )}

          <div className="w-48 bg-slate-800/80 h-1.5 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 shimmer-progress animate-pulse"></div>
          </div>
        </div>
      )}

      <div>
        <h2 className="font-display font-black text-2xl text-white">Model Selection & Pipeline Training</h2>
        <p className="text-slate-500 text-xs font-mono mt-1 uppercase tracking-wider">Configure analytical objective targets & sandbox models</p>
      </div>

      {/* Connected ML Pipeline Flow Visualizer */}
      <div className="glass-card p-5 rounded-3xl border border-slate-800 space-y-5 animate-fade-in">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
          <div>
            <h3 className="font-display font-bold text-sm text-white flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse"></span>
              End-to-End Machine Learning Workflow Pipeline
            </h3>
            <p className="text-slate-400 text-[11px] mt-0.5">Explore how DataLens processes, cleans, and models your files from start to finish. Click any stage to inspect techniques.</p>
          </div>
          <div className="px-3.5 py-1.5 bg-slate-900 rounded-xl border border-slate-800/80 text-[10px] font-mono text-cyan-400 uppercase tracking-wider">
            Pipeline Engine: ACTIVE
          </div>
        </div>

        {/* 5 Stages Grid flowchart */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 pt-1">
          {[
            {
              id: 'ingestion',
              step: '01',
              label: 'Ingestion & Profiling',
              icon: Database,
              status: 'Verified',
              statusColor: 'text-green-400 bg-green-400/10 border-green-400/20',
              description: 'Tabular structures analyzed, dimensions parsed, class target profiles mapped instantly.'
            },
            {
              id: 'diagnostics',
              step: '02',
              label: 'Health Diagnostics',
              icon: ShieldAlert,
              status: 'Analyzed',
              statusColor: 'text-green-400 bg-green-400/10 border-green-400/20',
              description: 'Missing values flagged, class skew measured, multidimensional outliers detected.'
            },
            {
              id: 'cleaning',
              step: '03',
              label: 'Preprocessing & Scaling',
              icon: Layers,
              status: 'Engineered',
              statusColor: 'text-green-400 bg-green-400/10 border-green-400/20',
              description: 'Vector imputation applied, labels encoded, arrays standardized, SMOTE class balanced.'
            },
            {
              id: 'training',
              step: '04',
              label: 'Parallel Sandbox Train',
              icon: Cpu,
              status: 'Active Selection',
              statusColor: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20 font-bold',
              description: 'Cross-validated GridSearchCV fitting estimators using backpropagation gradient descents.'
            },
            {
              id: 'evaluation',
              step: '05',
              label: 'Benchmark Results',
              icon: TrendingUp,
              status: 'Ready',
              statusColor: 'text-blue-400 bg-blue-400/10 border-blue-400/20',
              description: 'Estimators ranked, SHAP global attributions parsed, ONNX targets compiled for browser runtimes.'
            }
          ].map((stage) => {
            const isSelected = selectedPipelineStage === stage.id;
            const Icon = stage.icon;
            return (
              <div
                key={stage.id}
                onClick={() => setSelectedPipelineStage(stage.id as any)}
                className={`p-4 rounded-2xl border cursor-pointer transition-all duration-300 flex flex-col justify-between text-left space-y-3 relative group ${
                  isSelected
                    ? 'bg-cyan-500/[0.04] border-cyan-500/30 shadow-[0_0_15px_rgba(34,211,238,0.06)]'
                    : 'bg-slate-950/40 border-slate-850 hover:border-slate-700/80 hover:bg-slate-900/40'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div className={`p-2 rounded-xl border transition-colors ${
                    isSelected ? 'bg-cyan-400 text-slate-950 border-cyan-300' : 'bg-slate-900 text-slate-400 border-slate-800'
                  }`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-mono text-slate-600 group-hover:text-cyan-400/50 transition-colors">#{stage.step}</span>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white leading-snug group-hover:text-cyan-300 transition-colors">{stage.label}</h4>
                  <span className={`inline-block text-[8px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border mt-1.5 ${stage.statusColor}`}>
                    {stage.status}
                  </span>
                </div>
                {/* Visual Connector Lines for Desktop */}
                {parseInt(stage.step) < 5 && (
                  <div className="hidden md:block absolute top-1/2 -right-2.5 -translate-y-1/2 z-10 text-slate-700 font-bold text-xs pointer-events-none">
                    ➔
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Dynamic Detail Card depending on active pipeline stage selection */}
        <div className="p-5 rounded-2xl bg-slate-950/60 border border-slate-850/80 animate-fade-in flex flex-col md:flex-row gap-5">
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between shrink-0 md:w-[220px]">
            <div>
              <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block">Active Inspector</span>
              <h4 className="text-sm font-bold text-cyan-400 mt-1 capitalize">{selectedPipelineStage} Stage</h4>
            </div>
            <div className="text-[10px] font-mono text-slate-400 space-y-1.5 mt-4">
              <div className="flex justify-between">
                <span>Latency overhead:</span>
                <span className="text-slate-350">~0.15ms</span>
              </div>
              <div className="flex justify-between">
                <span>Parallelization:</span>
                <span className="text-slate-350">Enabled</span>
              </div>
              <div className="flex justify-between">
                <span>Memory Cache:</span>
                <span className="text-green-400">Optimized</span>
              </div>
            </div>
          </div>

          <div className="flex-1 space-y-3.5">
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">How Machine Learning operates here:</h4>
              <p className="text-slate-300 text-xs mt-1.5 leading-relaxed">
                {selectedPipelineStage === 'ingestion' && (
                  "Upon uploading, DataLens applies instant data-type classification algorithms. Rather than reading the entire dataset line-by-line in high complexity, it samples vectors and fits probability scores to infer schemas, parse channels, and structure training boundaries."
                )}
                {selectedPipelineStage === 'diagnostics' && (
                  "Diagnostics run unsupervised algorithms including Isolation Forests to score data point anomalies. It also calculates standard Gini-coefficient and class weights ratios to identify extreme skews, notifying you immediately about imbalance penalties."
                )}
                {selectedPipelineStage === 'cleaning' && (
                  "Data preprocessors transform text and continuous columns. Categorical classes undergo One-Hot Vector mapping. Numeric spaces undergo StandardScaler variance scaling. If class skew is extreme, SMOTE (Synthetic Minority Over-sampling) trains nearest-neighbor points to interpolate and produce balanced synthetic records."
                )}
                {selectedPipelineStage === 'training' && (
                  "Selected estimators are instantiated simultaneously. The framework splits your clean matrix into Train/Test partitions based on your slider, executing K-Fold cross validation. Backpropagation and gradient search iterate hyperparameter coefficients to fit optimal curves."
                )}
                {selectedPipelineStage === 'evaluation' && (
                  "Finalized estimators are cross-evaluated on reserved test arrays. It records exact true-positives, false-positives, precision gradients, and computes local feature contributions via SHAP values (by measuring game-theoretic marginal player payoffs) to display in the Predictor Playground."
                )}
              </p>
            </div>

            <div className="pt-2 border-t border-slate-850/80 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
              <div className="space-y-1">
                <span className="text-slate-500 uppercase text-[9px] tracking-wider block">Techniques & Models used from start:</span>
                <div className="flex flex-wrap gap-1">
                  {selectedPipelineStage === 'ingestion' && (
                    <>
                      <span className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 text-[10px] text-cyan-300 rounded">Statistical Profiler</span>
                      <span className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 text-[10px] text-cyan-300 rounded">Channel Detector</span>
                    </>
                  )}
                  {selectedPipelineStage === 'diagnostics' && (
                    <>
                      <span className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 text-[10px] text-amber-300 rounded">Isolation Forest</span>
                      <span className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 text-[10px] text-amber-300 rounded">Covariance Matrix</span>
                      <span className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 text-[10px] text-amber-300 rounded">Gini Impurity check</span>
                    </>
                  )}
                  {selectedPipelineStage === 'cleaning' && (
                    <>
                      <span className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 text-[10px] text-emerald-300 rounded">SMOTE (K-NN)</span>
                      <span className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 text-[10px] text-emerald-300 rounded">StandardScaler</span>
                      <span className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 text-[10px] text-emerald-300 rounded">One-Hot Encoder</span>
                    </>
                  )}
                  {selectedPipelineStage === 'training' && (
                    <>
                      <span className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 text-[10px] text-pink-300 rounded">Parallel Workers</span>
                      <span className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 text-[10px] text-pink-300 rounded">Cross Validation</span>
                      <span className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 text-[10px] text-pink-300 rounded">Adam Optimization</span>
                    </>
                  )}
                  {selectedPipelineStage === 'evaluation' && (
                    <>
                      <span className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 text-[10px] text-purple-300 rounded">SHAP attribution</span>
                      <span className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 text-[10px] text-purple-300 rounded">ONNX Compiler</span>
                      <span className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 text-[10px] text-purple-300 rounded">Confusion Matrix</span>
                    </>
                  )}
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-slate-500 uppercase text-[9px] tracking-wider block">Stage Outcome Objective:</span>
                <p className="text-slate-400 text-[11px] leading-relaxed">
                  {selectedPipelineStage === 'ingestion' && "Compile initial columns schema maps and type-checks for the diagnostics stage."}
                  {selectedPipelineStage === 'diagnostics' && "Flag severe outliers, high multi-variable correlations, and structural imbalances."}
                  {selectedPipelineStage === 'cleaning' && "Produce normalized multi-dimensional array tensors prepared for neural training."}
                  {selectedPipelineStage === 'training' && "Optimize neural network loss rates and tree splits to find local parameter fits."}
                  {selectedPipelineStage === 'evaluation' && "Compare prediction accuracy rankings and export robust models ready for browser inference."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left column - Config details */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="glass-card p-5 rounded-2xl flex flex-col justify-between h-full space-y-6">
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <span className="font-display font-bold text-sm text-white">Config Criteria</span>
                <Settings className="w-4 h-4 text-slate-500" />
              </div>

              {/* Classification vs Regression vs CNN choice */}
              <div className="space-y-2">
                <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Machine Learning Task</label>
                {isImageDataset ? (
                  <div className="w-full py-3 px-4 rounded-xl bg-cyan-500/5 border border-cyan-500/20 text-cyan-400 font-mono text-xs uppercase tracking-wider text-center font-bold">
                    Image Classification Lock
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => handleTaskTypeChange('classification')}
                      className={`py-2 px-3 text-xs font-mono uppercase tracking-wider rounded-xl border transition-all cursor-pointer ${
                        modelConfig.taskType === 'classification'
                          ? 'bg-cyan-500/10 border-cyan-500/25 text-cyan-400 font-bold'
                          : 'bg-slate-900/60 border-slate-800 text-slate-500 hover:text-white'
                      }`}
                    >
                      Classification
                    </button>
                    <button
                      onClick={() => handleTaskTypeChange('regression')}
                      className={`py-2 px-3 text-xs font-mono uppercase tracking-wider rounded-xl border transition-all cursor-pointer ${
                        modelConfig.taskType === 'regression'
                          ? 'bg-cyan-500/10 border-cyan-500/25 text-cyan-400 font-bold'
                          : 'bg-slate-900/60 border-slate-800 text-slate-500 hover:text-white'
                      }`}
                    >
                      Regression
                    </button>
                  </div>
                )}
              </div>

              {/* Target column selection */}
              <div className="space-y-2">
                <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Target Variable Column</label>
                <div className="relative">
                  <select
                    value={modelConfig.targetColumn}
                    onChange={handleTargetChange}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-300 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none appearance-none cursor-pointer"
                    disabled={isImageDataset}
                  >
                    {isImageDataset ? (
                      <option value="Class" className="bg-slate-950">Class (Categorized Binary Labels)</option>
                    ) : modelConfig.taskType === 'classification' ? (
                      <>
                        <option value="Churn" className="bg-slate-950">Churn (Binary Class Target)</option>
                        <option value="ContractType" className="bg-slate-950">ContractType (Multi-Class)</option>
                        <option value="Gender" className="bg-slate-950">Gender</option>
                      </>
                    ) : (
                      <>
                        <option value="Price" className="bg-slate-950">Price (Continuous Numeric)</option>
                        <option value="SquareFeet" className="bg-slate-950">SquareFeet</option>
                        <option value="MonthlyCharge" className="bg-slate-950">MonthlyCharge</option>
                      </>
                    )}
                  </select>
                </div>
              </div>

              {/* Train Test Split slider */}
              <div className="space-y-3">
                <div className="flex justify-between text-[10px] font-mono uppercase tracking-widest text-slate-500">
                  <span>Train Test Split Ratio</span>
                  <span className="text-cyan-400 font-bold">{modelConfig.trainTestSplit || 80}/{100 - (modelConfig.trainTestSplit || 80)}</span>
                </div>
                <input 
                  type="range"
                  min="50"
                  max="95"
                  value={modelConfig.trainTestSplit || 80}
                  onChange={handleSplitChange}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                />
                <div className="flex justify-between text-[9px] font-mono text-slate-500">
                  <span>Train: {modelConfig.trainTestSplit || 80}%</span>
                  <span>Test: {100 - (modelConfig.trainTestSplit || 80)}%</span>
                </div>
              </div>

              {/* Specialized CNN hyperparameters Section */}
              {modelConfig.taskType === 'image_classification' && (
                <div className="pt-4 border-t border-slate-800 space-y-4 animate-fade-in">
                  <div className="flex items-center gap-2">
                    <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                    <span className="text-[10px] font-mono text-white uppercase tracking-wider font-bold">CNN Gradient Tuning</span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-[11px] font-mono">
                    <div className="space-y-1">
                      <span className="text-slate-500 uppercase text-[9px]">Epochs</span>
                      <select
                        value={modelConfig.epochs || 10}
                        onChange={(e) => onUpdateConfig({ ...modelConfig, epochs: parseInt(e.target.value) })}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-slate-300 outline-none cursor-pointer"
                      >
                        <option value="5" className="bg-slate-950">5 Epochs</option>
                        <option value="10" className="bg-slate-950">10 (Standard)</option>
                        <option value="20" className="bg-slate-950">20 Epochs</option>
                        <option value="50" className="bg-slate-950">50 (Heavy)</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <span className="text-slate-500 uppercase text-[9px]">Batch Size</span>
                      <select
                        value={modelConfig.batchSize || 32}
                        onChange={(e) => onUpdateConfig({ ...modelConfig, batchSize: parseInt(e.target.value) })}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-slate-300 outline-none cursor-pointer"
                      >
                        <option value="16" className="bg-slate-950">16 Images</option>
                        <option value="32" className="bg-slate-950">32 Images</option>
                        <option value="64" className="bg-slate-950">64 Images</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <span className="text-slate-500 uppercase text-[9px]">Learning Rate</span>
                      <select
                        value={modelConfig.learningRate || 0.001}
                        onChange={(e) => onUpdateConfig({ ...modelConfig, learningRate: parseFloat(e.target.value) })}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-slate-300 outline-none cursor-pointer"
                      >
                        <option value="0.01" className="bg-slate-950">1e-2 (Fast)</option>
                        <option value="0.001" className="bg-slate-950">1e-3 (Standard)</option>
                        <option value="0.0001" className="bg-slate-950">1e-4 (Fine)</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <span className="text-slate-500 uppercase text-[9px]">Optimizer</span>
                      <select
                        value={modelConfig.optimizer || 'Adam'}
                        onChange={(e) => onUpdateConfig({ ...modelConfig, optimizer: e.target.value as any })}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-slate-300 outline-none cursor-pointer"
                      >
                        <option value="Adam" className="bg-slate-950">Adam Engine</option>
                        <option value="SGD" className="bg-slate-950">SGD Momentum</option>
                        <option value="RMSprop" className="bg-slate-950">RMSprop</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Preprocessing feedback badging */}
            <div className="pt-4 border-t border-slate-800 space-y-2">
              <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest">Active Preprocessing Stack</span>
              <div className="flex flex-wrap gap-1.5">
                {isImageDataset ? (
                  <>
                    <span className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 text-[9px] text-cyan-400 font-mono rounded">ImageResize</span>
                    <span className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 text-[9px] text-cyan-400 font-mono rounded">Augmentations</span>
                    <span className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 text-[9px] text-cyan-400 font-mono rounded">Min-Max Scaling</span>
                  </>
                ) : (
                  <>
                    <span className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 text-[9px] text-slate-300 font-mono rounded">StandardScaler</span>
                    <span className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 text-[9px] text-slate-300 font-mono rounded">One-Hot Encoding</span>
                    <span className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 text-[9px] text-slate-300 font-mono rounded">Deduplicated</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </aside>

        {/* Middle column - Model checklist */}
        <section className="lg:col-span-5 space-y-6">
          <div className="glass-card p-6 rounded-2xl flex flex-col justify-between h-full space-y-6">
            <div className="flex justify-between items-center">
              <h4 className="font-display font-bold text-md text-white">Model Architecture Selection</h4>
              <div className="flex items-center gap-3">
                <button 
                  onClick={handleSelectAllModels}
                  className="text-xs text-cyan-400 hover:text-cyan-300 font-mono uppercase cursor-pointer"
                >
                  Select All
                </button>
              </div>
            </div>

            <div className="space-y-3 overflow-y-auto max-h-[360px] pr-1.5 custom-scrollbar">
              {currentModels.map((model) => {
                const isSelected = modelConfig.selectedModels.includes(model.id);
                return (
                  <div
                    key={model.id}
                    onClick={() => handleToggleModel(model.id)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer group flex items-start gap-3.5 relative ${
                      isSelected
                        ? 'bg-cyan-500/5 border-cyan-500/25'
                        : 'bg-slate-950/20 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <input 
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => {}} // handled by parent onClick
                      className="mt-1 w-4 h-4 accent-cyan-400 text-cyan-500 bg-transparent border-slate-800 focus:ring-cyan-500 rounded"
                    />
                    <div className="flex-1 space-y-1">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-white group-hover:text-cyan-400 transition-colors">{model.name}</span>
                        <span className={`px-2 py-0.5 rounded text-[8px] font-mono font-bold uppercase border ${model.badgeColor}`}>
                          {model.badge}
                        </span>
                      </div>
                      <p className="text-slate-400 text-[11px] leading-relaxed pr-6">{model.desc}</p>
                    </div>
                    {isSelected && (
                      <div className="absolute top-1/2 right-3 -translate-y-1/2 w-1 h-8 bg-cyan-500 rounded-full"></div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="pt-2">
              <button
                onClick={executeTrainingSimulation}
                className="w-full py-4 bg-gradient-to-r from-cyan-500 via-blue-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-mono uppercase tracking-wider text-xs font-bold rounded-xl shadow-xl shadow-cyan-500/15 flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition-transform"
              >
                <Play className="w-4 h-4" />
                Train Selected Architectures
              </button>
            </div>
          </div>
        </section>

        {/* Right column - Recommendations & GPU info */}
        <aside className="lg:col-span-3 space-y-6">
          <div className="glass-card p-6 rounded-2xl flex flex-col h-full justify-between space-y-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-[200px] h-[200px] bg-cyan-500/5 rounded-full blur-[50px] pointer-events-none"></div>
            
            <div className="space-y-6 relative z-10">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <span className="font-mono text-[11px] font-bold text-white uppercase tracking-wider font-bold">Insights & Tips</span>
              </div>

              {/* Suggestion 1 */}
              {isImageDataset ? (
                <div className="p-3.5 bg-cyan-500/5 border border-cyan-500/10 rounded-xl space-y-1">
                  <div className="flex items-center gap-1.5 text-cyan-400 font-bold text-[11px]">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
                    <span>Medical Scan Optimization</span>
                  </div>
                  <p className="text-slate-300 text-xs leading-normal">
                    Medical imaging scans are highly responsive to spatial feature patterns. We suggest using ResNet-50 for deeper representations while maintaining a fine learning rate of 1e-4.
                  </p>
                </div>
              ) : (
                activeDataset.id === 'customer_churn_csv' && (
                  <div className="p-3.5 bg-cyan-500/5 border border-cyan-500/10 rounded-xl space-y-1">
                    <div className="flex items-center gap-1.5 text-cyan-400 font-bold text-[11px]">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
                      <span>Class Imbalance Notice</span>
                    </div>
                    <p className="text-slate-300 text-xs leading-normal">
                      Since target Churn represents imbalanced proportions, the sandbox recommends evaluating XGBoost using F1 recall coefficients rather than accuracy metrics.
                    </p>
                  </div>
                )
              )}

              {/* Suggestion 2 */}
              <div className="p-3.5 bg-slate-950/40 border border-slate-800 rounded-xl space-y-1">
                <div className="flex items-center gap-1.5 text-slate-400 font-bold text-[11px]">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-500"></span>
                  <span>{isImageDataset ? 'Adam Optimizer Advised' : 'Regularization Tip'}</span>
                </div>
                <p className="text-slate-400 text-xs leading-normal">
                  {isImageDataset 
                    ? 'Adam incorporates momentum tracking to climb out of steep local minima in backpropagation curves.'
                    : 'If you run Logistic Regression, please verify scaler normalization is active to avoid optimization bias across variables.'}
                </p>
              </div>

              {/* Suggestion 3 */}
              <div className="p-3.5 bg-slate-950/40 border border-slate-800 rounded-xl space-y-1">
                <div className="flex items-center gap-1.5 text-blue-400 font-bold text-[11px]">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                  <span>Validation Method</span>
                </div>
                <p className="text-slate-400 text-xs leading-normal">
                  We have defaulted cross-validation K-folds split parameter to k=5 to verify robust generalization limits.
                </p>
              </div>
            </div>

            {/* GPU Cluster tracker card */}
            <div className="pt-4 border-t border-slate-800 space-y-2 relative z-10">
              <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest">Workspace Host Status</span>
              <div className="flex justify-between items-center bg-slate-950/40 px-3.5 py-2.5 rounded-xl border border-slate-800">
                <span className="text-xs font-semibold text-white">GPU Cluster Nodes</span>
                <span className="text-[10px] font-mono text-green-400 font-bold uppercase tracking-wider flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-green-500 inline-block animate-ping"></span>
                  Active (0.4ms)
                </span>
              </div>
            </div>
          </div>
        </aside>

      </div>
    </div>
  );
}
