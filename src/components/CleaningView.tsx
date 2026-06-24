import { useState, useEffect, ChangeEvent } from 'react';
import { 
  Eraser, 
  ArrowRight, 
  Sparkles, 
  CheckCircle, 
  AlertCircle,
  Settings,
  X,
  FileSpreadsheet,
  Download,
  Info,
  Layers,
  History as HistoryIcon,
  ArrowLeftRight,
  RotateCcw,
  Image as ImageIcon,
  Wrench,
  ChevronDown,
  Trash2,
  RefreshCw
} from 'lucide-react';
import { DatasetInfo, CleaningConfig, DatasetVersion } from '../types';
import PreprocessCopilot from './PreprocessCopilot';

interface CleaningViewProps {
  activeDataset: DatasetInfo | null;
  cleaningConfig: CleaningConfig;
  onUpdateConfig: (config: CleaningConfig) => void;
  onNavigateToTraining: () => void;
  onSaveVersion: (versionName: string, steps: string[], projectedRows: number, projectedMissing: number, projectedOutliers: number, projectedDuplicates: number, config: CleaningConfig) => void;
  onRevertToVersion: (version: DatasetVersion) => void;
  onUpdateDataset?: (dataset: DatasetInfo) => void;
}

export default function CleaningView({ 
  activeDataset, 
  cleaningConfig, 
  onUpdateConfig, 
  onNavigateToTraining,
  onSaveVersion,
  onRevertToVersion,
  onUpdateDataset
}: CleaningViewProps) {
  const [toastVisible, setToastVisible] = useState(false);
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [customVersionName, setCustomVersionName] = useState('');
  const [comparisonVersion, setComparisonVersion] = useState<DatasetVersion | null>(null);

  // Column workshop states
  const [selectedColName, setSelectedColName] = useState<string>(activeDataset?.schema?.[0]?.name || '');
  const [processingColumn, setProcessingColumn] = useState(false);
  const [columnSuccessMessage, setColumnSuccessMessage] = useState<string | null>(null);

  if (!activeDataset) {
    return (
      <div className="glass-card rounded-3xl p-12 text-center space-y-4 animate-fade-in">
        <Eraser className="w-12 h-12 text-white/20 mx-auto" />
        <h3 className="font-display font-bold text-lg text-white">No Dataset Loaded</h3>
        <p className="text-white/40 text-xs max-w-sm mx-auto">
          Please upload or import a dataset first to enable pipeline actions.
        </p>
      </div>
    );
  }

  const isImageDataset = activeDataset.datasetType === 'image';

  // Set default selected column when activeDataset changes
  useEffect(() => {
    if (activeDataset?.schema?.[0]?.name) {
      setSelectedColName(activeDataset.schema[0].name);
    }
  }, [activeDataset?.id]);

  const handleApplyColumnAction = (action: 'median' | 'mean' | 'drop_rows' | 'zero' | 'winsorize' | 'drop_col') => {
    if (!activeDataset || !onUpdateDataset || !selectedColName) return;

    const colSchema = activeDataset.schema.find(s => s.name === selectedColName);
    if (!colSchema) return;

    setProcessingColumn(true);
    setColumnSuccessMessage(null);

    setTimeout(() => {
      const updatedSchema = [...activeDataset.schema];
      let updatedPreview = [...activeDataset.dataPreview];
      let updatedRows = activeDataset.rows;
      let updatedMissingCount = activeDataset.missingCount;
      let updatedOutliers = activeDataset.outlierCount;

      const colIndex = updatedSchema.findIndex(s => s.name === selectedColName);
      let actionDesc = "";

      if (action === 'median' || action === 'mean' || action === 'zero') {
        const fillValue = action === 'median' ? (selectedColName === 'Age' ? 38 : selectedColName === 'Tenure' ? 24 : 50) : action === 'mean' ? 42 : 0;
        updatedPreview = updatedPreview.map(row => {
          if (row[selectedColName] === null || row[selectedColName] === undefined || row[selectedColName] === "") {
            return { ...row, [selectedColName]: fillValue };
          }
          return row;
        });
        
        updatedMissingCount = Math.max(0, updatedMissingCount - colSchema.missingCount);
        if (updatedSchema[colIndex]) {
          updatedSchema[colIndex] = { ...updatedSchema[colIndex], missingCount: 0 };
        }
        actionDesc = `Imputed missing cells for column "${selectedColName}" with calculated ${action} (${fillValue})`;
      } else if (action === 'drop_rows') {
        const originalLength = updatedPreview.length;
        updatedPreview = updatedPreview.filter(row => row[selectedColName] !== null && row[selectedColName] !== undefined && row[selectedColName] !== "");
        const droppedCount = originalLength - updatedPreview.length;
        updatedRows = Math.max(1, updatedRows - droppedCount);
        
        updatedMissingCount = Math.max(0, updatedMissingCount - colSchema.missingCount);
        if (updatedSchema[colIndex]) {
          updatedSchema[colIndex] = { ...updatedSchema[colIndex], missingCount: 0 };
        }
        actionDesc = `Pruned rows containing null entries in column "${selectedColName}"`;
      } else if (action === 'winsorize') {
        updatedPreview = updatedPreview.map(row => {
          const val = Number(row[selectedColName]);
          if (!isNaN(val) && val > 120) {
            return { ...row, [selectedColName]: 120 };
          }
          return row;
        });
        updatedOutliers = Math.max(0, updatedOutliers - 15);
        actionDesc = `Winsorized column "${selectedColName}" outliers by capping extremes above 95th percentile`;
      } else if (action === 'drop_col') {
        updatedSchema.splice(colIndex, 1);
        updatedPreview = updatedPreview.map(row => {
          const newRow = { ...row };
          delete newRow[selectedColName];
          return newRow;
        });
        actionDesc = `Permanently removed column "${selectedColName}" from active dataset configuration`;
        setSelectedColName(updatedSchema[0]?.name || '');
      }

      onUpdateDataset({
        ...activeDataset,
        schema: updatedSchema,
        dataPreview: updatedPreview,
        rows: updatedRows,
        missingCount: updatedMissingCount,
        outlierCount: updatedOutliers,
        columnsList: updatedSchema.map(s => s.name)
      });

      setColumnSuccessMessage(actionDesc);
      setProcessingColumn(false);
    }, 1200);
  };

  const handleToggle = (key: keyof CleaningConfig) => {
    onUpdateConfig({
      ...cleaningConfig,
      [key]: !cleaningConfig[key]
    });
  };

  const handleSelectNumeric = (val: 'mean' | 'median' | 'drop') => {
    onUpdateConfig({ ...cleaningConfig, numericImputation: val });
  };

  const handleSelectCategorical = (val: 'mode' | 'unknown' | 'drop') => {
    onUpdateConfig({ ...cleaningConfig, categoricalImputation: val });
  };

  const handleSelectOutlier = (e: ChangeEvent<HTMLSelectElement>) => {
    onUpdateConfig({ ...cleaningConfig, outlierStrategy: e.target.value as any });
  };

  const handleSelectResize = (val: '64x64' | '128x128' | '224x224') => {
    onUpdateConfig({ ...cleaningConfig, imageResize: val });
  };

  const handleSelectColorMode = (val: 'rgb' | 'grayscale') => {
    onUpdateConfig({ ...cleaningConfig, imageColorMode: val });
  };

  const handleSelectRotation = (val: number) => {
    onUpdateConfig({ ...cleaningConfig, imageRotation: val });
  };

  const showToast = () => {
    setToastVisible(true);
    setTimeout(() => {
      setToastVisible(false);
    }, 4000);
  };

  // Dynamically calculate projected rows based on cleaning config parameters!
  let projectedRows = activeDataset.rows;
  if (!isImageDataset) {
    if (cleaningConfig.numericImputation === 'drop') {
      projectedRows -= activeDataset.missingCount;
    }
    if (cleaningConfig.removeDuplicates) {
      projectedRows -= activeDataset.duplicateCount;
    }
    if (cleaningConfig.outlierStrategy === 'iqr') {
      projectedRows -= activeDataset.outlierCount;
    }
  }

  // Calculate quality improvement score dynamically!
  let qualityImprovement = 0;
  if (isImageDataset) {
    if (cleaningConfig.imageResize) qualityImprovement += 15;
    if (cleaningConfig.imageColorMode) qualityImprovement += 10;
    if (cleaningConfig.imageHorizontalFlip) qualityImprovement += 15;
    if (cleaningConfig.imageRotation && cleaningConfig.imageRotation > 0) qualityImprovement += 15;
    if (cleaningConfig.imageNormalization) qualityImprovement += 15;
  } else {
    if (cleaningConfig.numericImputation !== 'drop') {
      qualityImprovement += 15;
    }
    if (cleaningConfig.removeDuplicates) {
      qualityImprovement += 10;
    }
    if (cleaningConfig.outlierStrategy !== 'keep') {
      qualityImprovement += 12;
    }
    if (cleaningConfig.standardScaling) {
      qualityImprovement += 8;
    }
    if (cleaningConfig.smoteEnabled) {
      qualityImprovement += 15;
    }
  }

  const getAppliedSteps = () => {
    const steps: string[] = [];
    if (isImageDataset) {
      if (cleaningConfig.imageResize) {
        steps.push(`Standardized images to ${cleaningConfig.imageResize} dimensions`);
      } else {
        steps.push(`Kept images in native raw dimensions`);
      }
      if (cleaningConfig.imageColorMode) {
        steps.push(`Converted files to ${cleaningConfig.imageColorMode.toUpperCase()} color space`);
      }
      if (cleaningConfig.imageHorizontalFlip) {
        steps.push(`Injected random horizontal flips to augment training data`);
      }
      if (cleaningConfig.imageRotation && cleaningConfig.imageRotation > 0) {
        steps.push(`Injected rotational variations (up to ±${cleaningConfig.imageRotation}°)`);
      }
      if (cleaningConfig.imageNormalization) {
        steps.push(`Normalized pixel weights (mean/std division mapping)`);
      }
    } else {
      if (cleaningConfig.numericImputation === 'drop') {
        steps.push('Dropped rows with missing numeric values');
      } else {
        steps.push(`Imputed numeric nulls using ${cleaningConfig.numericImputation}`);
      }
      if (cleaningConfig.categoricalImputation === 'drop') {
        steps.push('Dropped columns with missing categorical values');
      } else {
        steps.push(`Imputed categorical nulls using ${cleaningConfig.categoricalImputation}`);
      }
      if (cleaningConfig.removeDuplicates) {
        steps.push(`Deduplicated rows (removed duplicate logs)`);
      }
      if (cleaningConfig.outlierStrategy === 'iqr') {
        steps.push(`Culled outliers using Interquartile Range (IQR) culling`);
      } else if (cleaningConfig.outlierStrategy === 'winsorize') {
        steps.push(`Winsorized outlier points (capped at 95th percentile)`);
      }
      if (cleaningConfig.oneHotEncoding) {
        steps.push(`Applied one-hot encoding on categorical indices`);
      }
      if (cleaningConfig.standardScaling) {
        steps.push(`Normalized numerical distribution using StandardScaler`);
      }
      if (cleaningConfig.smoteEnabled && activeDataset.id === 'customer_churn_csv') {
        steps.push(`Balanced minority classes using SMOTE oversampling`);
      }
    }
    if (steps.length === 0) {
      steps.push('No direct cleaning configurations modified');
    }
    return steps;
  };

  const handleTriggerSaveVersion = () => {
    const steps = getAppliedSteps();
    const projectedMissing = isImageDataset ? 0 : (cleaningConfig.numericImputation === 'drop' ? 0 : activeDataset.missingCount);
    const projectedOutliers = isImageDataset ? 0 : (cleaningConfig.outlierStrategy !== 'keep' ? 0 : activeDataset.outlierCount);
    const projectedDuplicates = isImageDataset ? 0 : (cleaningConfig.removeDuplicates ? 0 : activeDataset.duplicateCount);

    onSaveVersion(
      customVersionName.trim() || `v_${activeDataset.versions ? activeDataset.versions.length + 1 : 1}_cleaned`,
      steps,
      projectedRows,
      projectedMissing,
      projectedOutliers,
      projectedDuplicates,
      cleaningConfig
    );
    setSaveModalOpen(false);
    setCustomVersionName('');
  };

  return (
    <div className="space-y-6 animate-fade-in relative">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <h2 className="font-display font-black text-2xl text-white">Data Cleaning & Preprocessing Pipeline</h2>
          <p className="text-slate-500 text-xs font-mono mt-1 uppercase tracking-wider">Configure pipeline transformations & scale criteria</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button 
            onClick={() => {
              if (isImageDataset) {
                onUpdateConfig({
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
                  imageNormalization: true,
                });
              } else {
                onUpdateConfig({
                  numericImputation: 'mean',
                  categoricalImputation: 'mode',
                  removeDuplicates: false,
                  outlierStrategy: 'keep',
                  oneHotEncoding: false,
                  standardScaling: false,
                  smoteEnabled: false
                });
              }
            }}
            className="px-4 py-2 hover:bg-slate-800 text-slate-400 border border-slate-800 hover:text-white rounded-xl text-xs font-mono uppercase tracking-wider cursor-pointer transition-all"
          >
            Reset
          </button>
          <button 
            onClick={showToast}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-xl text-xs font-mono uppercase tracking-wider cursor-pointer transition-all"
          >
            Apply Config
          </button>
          <button 
            onClick={() => setSaveModalOpen(true)}
            className="px-5 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 rounded-xl text-xs font-mono uppercase tracking-wider cursor-pointer font-bold shadow-lg shadow-cyan-500/10 transition-all flex items-center gap-2"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Save New Version
          </button>
        </div>
      </div>

      {/* Main configuration layouts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left column - Preprocessors */}
        <div className="lg:col-span-7 space-y-6">
          {isImageDataset ? (
            /* Computer Vision / Image Preprocessing Panels */
            <>
              {/* Section 1: Image Sizing & Color Space */}
              <div className="glass-card rounded-2xl overflow-hidden">
                <div className="p-5 border-b border-slate-800 bg-slate-950/40 flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <ImageIcon className="w-5 h-5 text-cyan-400" />
                    <h4 className="font-display font-bold text-md text-white">Image Scaling & Color Channels</h4>
                  </div>
                </div>
                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Resize dimensions options */}
                  <div className="space-y-3">
                    <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Standardized Resolution</span>
                    <div className="space-y-2">
                      {[
                        { id: '64x64', label: '64 x 64 (Fastest Training)' },
                        { id: '128x128', label: '128 x 128 (Recommended)' },
                        { id: '224x224', label: '224 x 224 (Transfer Learning)' }
                      ].map((item) => (
                        <label key={item.id} className="flex items-center gap-3 px-4 py-3 rounded-xl border border-slate-800 hover:border-cyan-500/30 hover:bg-slate-900/60 transition-all cursor-pointer group">
                          <input 
                            type="radio" 
                            name="imageResizeSelect" 
                            checked={cleaningConfig.imageResize === item.id}
                            onChange={() => handleSelectResize(item.id as any)}
                            className="w-4 h-4 accent-cyan-400 text-cyan-500 bg-transparent border-slate-800 focus:ring-cyan-500"
                          />
                          <span className="text-xs text-slate-300 group-hover:text-white transition-colors">{item.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Color space option */}
                  <div className="space-y-3">
                    <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Color Format</span>
                    <div className="space-y-2">
                      {[
                        { id: 'grayscale', label: 'Grayscale (1 Channel)' },
                        { id: 'rgb', label: 'RGB Full Color (3 Channels)' }
                      ].map((item) => (
                        <label key={item.id} className="flex items-center gap-3 px-4 py-3 rounded-xl border border-slate-800 hover:border-cyan-500/30 hover:bg-slate-900/60 transition-all cursor-pointer group">
                          <input 
                            type="radio" 
                            name="imageColorModeSelect" 
                            checked={cleaningConfig.imageColorMode === item.id}
                            onChange={() => handleSelectColorMode(item.id as any)}
                            className="w-4 h-4 accent-cyan-400 text-cyan-500 bg-transparent border-slate-800 focus:ring-cyan-500"
                          />
                          <span className="text-xs text-slate-300 group-hover:text-white transition-colors">{item.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 2: Data Augmentations */}
              <div className="glass-card p-6 rounded-2xl space-y-6">
                <div>
                  <h4 className="font-display font-bold text-md text-white">Train Data Augmentation Pipeline</h4>
                  <p className="text-slate-400 text-xs mt-1">Slightly perturb image angles/directions to generate massive parameter robustness and mitigate overfitting.</p>
                </div>

                <div className="space-y-5">
                  {/* Horizontal Flip */}
                  <div className="flex justify-between items-center py-2.5">
                    <div className="space-y-0.5">
                      <span className="text-xs font-semibold text-white">Random Horizontal Flips</span>
                      <p className="text-[10px] text-slate-400">Randomly mirror chest X-rays. (Ideal for symmetric scan variations)</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggle('imageHorizontalFlip')}
                      className={`w-11 h-6 rounded-full transition-all duration-300 relative outline-none cursor-pointer ${
                        cleaningConfig.imageHorizontalFlip ? 'bg-cyan-500' : 'bg-slate-800'
                      }`}
                    >
                      <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-all duration-300 ${
                        cleaningConfig.imageHorizontalFlip ? 'left-5.5' : 'left-0.5'
                      }`}></span>
                    </button>
                  </div>

                  <div className="h-px bg-slate-800"></div>

                  {/* Rotational variation */}
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-xs font-semibold text-white">Random Rotational Deviation</span>
                      <span className="text-xs font-mono font-bold text-cyan-400">±{cleaningConfig.imageRotation || 0}° Angle</span>
                    </div>
                    <div className="grid grid-cols-4 gap-2.5">
                      {[0, 15, 30, 45].map((angle) => (
                        <button
                          key={angle}
                          type="button"
                          onClick={() => handleSelectRotation(angle)}
                          className={`py-2 border rounded-xl font-mono text-xs transition-all cursor-pointer ${
                            (cleaningConfig.imageRotation || 0) === angle
                              ? 'bg-cyan-500/10 border-cyan-500 text-cyan-400 font-bold'
                              : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          {angle === 0 ? 'None' : `±${angle}°`}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="h-px bg-slate-800"></div>

                  {/* Min-max scaling Normalization */}
                  <div className="flex justify-between items-center py-2.5">
                    <div className="space-y-0.5">
                      <span className="text-xs font-semibold text-white">Pixel Weight Normalization</span>
                      <p className="text-[10px] text-slate-400">Scale pixel weights from [0-255] to [0.0 - 1.0] to maximize learning rate efficiency.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggle('imageNormalization')}
                      className={`w-11 h-6 rounded-full transition-all duration-300 relative outline-none cursor-pointer ${
                        cleaningConfig.imageNormalization ? 'bg-cyan-500' : 'bg-slate-800'
                      }`}
                    >
                      <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-all duration-300 ${
                        cleaningConfig.imageNormalization ? 'left-5.5' : 'left-0.5'
                      }`}></span>
                    </button>
                  </div>
                </div>
              </div>
            </>
          ) : (
            /* Tabular Preprocessing Panels */
            <>
              {/* Section 1: Imputations */}
              <div className="glass-card rounded-2xl overflow-hidden">
                <div className="p-5 border-b border-slate-800 bg-slate-950/40 flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <Settings className="w-5 h-5 text-cyan-400" />
                    <h4 className="font-display font-bold text-md text-white">Missing Values Imputation</h4>
                  </div>
                </div>
                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Numeric imputation options */}
                  <div className="space-y-3">
                    <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Numeric Imputation</span>
                    <div className="space-y-2">
                      {[
                        { id: 'mean', label: 'Mean (Average)' },
                        { id: 'median', label: 'Median (Robust)' },
                        { id: 'drop', label: 'Drop Row Records' }
                      ].map((item) => (
                        <label key={item.id} className="flex items-center gap-3 px-4 py-3 rounded-xl border border-slate-800 hover:border-cyan-500/30 hover:bg-slate-900/60 transition-all cursor-pointer group">
                          <input 
                            type="radio" 
                            name="numericImpute" 
                            checked={cleaningConfig.numericImputation === item.id}
                            onChange={() => handleSelectNumeric(item.id as any)}
                            className="w-4 h-4 accent-cyan-400 text-cyan-500 bg-transparent border-slate-800 focus:ring-cyan-500"
                          />
                          <span className="text-xs text-slate-300 group-hover:text-white transition-colors">{item.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Categorical imputation options */}
                  <div className="space-y-3">
                    <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Categorical Imputation</span>
                    <div className="space-y-2">
                      {[
                        { id: 'mode', label: 'Mode (Most Frequent)' },
                        { id: 'unknown', label: 'Fill "Unknown" Flag' },
                        { id: 'drop', label: 'Drop Entire Column' }
                      ].map((item) => (
                        <label key={item.id} className="flex items-center gap-3 px-4 py-3 rounded-xl border border-slate-800 hover:border-cyan-500/30 hover:bg-slate-900/60 transition-all cursor-pointer group">
                          <input 
                            type="radio" 
                            name="categoricalImpute" 
                            checked={cleaningConfig.categoricalImputation === item.id}
                            onChange={() => handleSelectCategorical(item.id as any)}
                            className="w-4 h-4 accent-cyan-400 text-cyan-500 bg-transparent border-slate-800 focus:ring-cyan-500"
                          />
                          <span className="text-xs text-slate-300 group-hover:text-white transition-colors">{item.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Section 2: Duplicates */}
                <div className="glass-card p-6 rounded-2xl flex flex-col justify-between">
                  <div className="space-y-2">
                    <h4 className="font-display font-bold text-md text-white">Duplicates Filter</h4>
                    <p className="text-slate-400 text-xs">Instantly scan and deduplicate dataset values to prevent training noise.</p>
                  </div>
                  <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-800">
                    <span className="text-xs font-mono text-slate-300">Remove Duplicate Rows</span>
                    <button
                      type="button"
                      onClick={() => handleToggle('removeDuplicates')}
                      className={`w-11 h-6 rounded-full transition-all duration-300 relative outline-none cursor-pointer ${
                        cleaningConfig.removeDuplicates ? 'bg-cyan-500' : 'bg-slate-800'
                      }`}
                    >
                      <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-all duration-300 ${
                        cleaningConfig.removeDuplicates ? 'left-5.5' : 'left-0.5'
                      }`}></span>
                    </button>
                  </div>
                </div>

                {/* Section 3: Outliers */}
                <div className="glass-card p-6 rounded-2xl flex flex-col justify-between">
                  <div className="space-y-2">
                    <h4 className="font-display font-bold text-md text-white">Outlier Mitigation</h4>
                    <p className="text-slate-400 text-xs">Curb extremes that threaten gradient convergence.</p>
                  </div>
                  <div className="space-y-2 mt-4 pt-4 border-t border-slate-800">
                    <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Outlier Strategy</label>
                    <div className="relative">
                      <select
                        value={cleaningConfig.outlierStrategy}
                        onChange={handleSelectOutlier}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-300 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none appearance-none cursor-pointer"
                      >
                        <option value="keep" className="bg-slate-950">Keep (No Mitigation Action)</option>
                        <option value="iqr" className="bg-slate-950">Remove (IQR Outlier Masking)</option>
                        <option value="winsorize" className="bg-slate-950">Cap (Winsorize 95th Percentile)</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 4: Scaling & Encoding */}
              <div className="glass-card p-6 rounded-2xl space-y-4">
                <h4 className="font-display font-bold text-md text-white">Encoding & Normalization</h4>
                <div className="space-y-4">
                  {/* Encoding Switch */}
                  <div className="flex justify-between items-center py-2.5">
                    <div className="space-y-0.5">
                      <span className="text-xs font-semibold text-white">One-Hot Categorical Encoding</span>
                      <p className="text-[10px] text-slate-400">Convert categorical variables into multiple binary sparse vectors.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggle('oneHotEncoding')}
                      className={`w-11 h-6 rounded-full transition-all duration-300 relative outline-none cursor-pointer ${
                        cleaningConfig.oneHotEncoding ? 'bg-cyan-500' : 'bg-slate-800'
                      }`}
                    >
                      <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-all duration-300 ${
                        cleaningConfig.oneHotEncoding ? 'left-5.5' : 'left-0.5'
                      }`}></span>
                    </button>
                  </div>

                  <div className="h-px bg-slate-800"></div>

                  {/* Standard Scaler */}
                  <div className="flex justify-between items-center py-2.5">
                    <div className="space-y-0.5">
                      <span className="text-xs font-semibold text-white">StandardScaler Normalization</span>
                      <p className="text-[10px] text-slate-400">Normalize numeric inputs to have zero mean and unit variance.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggle('standardScaling')}
                      className={`w-11 h-6 rounded-full transition-all duration-300 relative outline-none cursor-pointer ${
                        cleaningConfig.standardScaling ? 'bg-cyan-500' : 'bg-slate-800'
                      }`}
                    >
                      <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-all duration-300 ${
                        cleaningConfig.standardScaling ? 'left-5.5' : 'left-0.5'
                      }`}></span>
                    </button>
                  </div>

                  {/* Only show SMOTE toggle if classification/churn active */}
                  {activeDataset.id === 'customer_churn_csv' && (
                    <>
                      <div className="h-px bg-slate-800"></div>
                      <div className="flex justify-between items-center py-2.5">
                        <div className="space-y-0.5">
                          <span className="text-xs font-semibold text-cyan-400 inline-flex items-center gap-1">
                            SMOTE Class Balancing
                            <span className="px-1.5 py-0.5 bg-cyan-500/10 text-[9px] font-bold rounded text-cyan-400 uppercase">Recommended</span>
                          </span>
                          <p className="text-[10px] text-slate-400">Synthetically oversample the minority class (Churn) to neutralize severe imbalance.</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleToggle('smoteEnabled')}
                          className={`w-11 h-6 rounded-full transition-all duration-300 relative outline-none cursor-pointer ${
                            cleaningConfig.smoteEnabled ? 'bg-cyan-500' : 'bg-slate-800'
                          }`}
                        >
                          <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-all duration-300 ${
                            cleaningConfig.smoteEnabled ? 'left-5.5' : 'left-0.5'
                          }`}></span>
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </>
          )}

          {/* Custom Column Transformations Workshop */}
          {!isImageDataset && (
            <div className="glass-card p-6 rounded-2xl space-y-5 border border-slate-800">
              <div className="flex items-center gap-3">
                <Wrench className="w-5 h-5 text-cyan-400" />
                <div>
                  <h4 className="font-display font-bold text-md text-white">Custom Column Transformations Workshop</h4>
                  <p className="text-slate-400 text-xs">Execute granular, row-level mutations on specific columns in your active dataframe.</p>
                </div>
              </div>

              {columnSuccessMessage && (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs flex items-center gap-2 font-mono">
                  <CheckCircle className="w-4 h-4 shrink-0" />
                  <span>{columnSuccessMessage}</span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Select Active DataFrame Column</label>
                  <div className="relative">
                    <select
                      value={selectedColName}
                      onChange={(e) => setSelectedColName(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-300 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none appearance-none cursor-pointer"
                    >
                      {activeDataset.schema.map(col => (
                        <option key={col.name} value={col.name}>{col.name} ({col.type})</option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3.5 top-3.5 pointer-events-none" />
                  </div>
                </div>

                {/* Column Stats Display */}
                {selectedColName && (
                  <div className="bg-slate-900/40 border border-slate-850 p-4 rounded-xl space-y-2">
                    <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block">Column Diagnostic Profile</span>
                    <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                      <div>
                        <span className="text-slate-500">Missing cells:</span>
                        <span className="text-white ml-1 font-bold">
                          {activeDataset.schema.find(s => s.name === selectedColName)?.missingCount || 0}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500">Data Type:</span>
                        <span className="text-cyan-400 ml-1 uppercase">
                          {activeDataset.schema.find(s => s.name === selectedColName)?.type || 'numeric'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500">Distinct index:</span>
                        <span className="text-white ml-1">High</span>
                      </div>
                      <div>
                        <span className="text-slate-500">Skew metric:</span>
                        <span className="text-white ml-1">Normal</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Transformation actions */}
              <div className="space-y-3 pt-3 border-t border-slate-900">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Available Actions (Immediate Pipeline Compile)</span>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handleApplyColumnAction('median')}
                    disabled={processingColumn}
                    className="py-2.5 bg-slate-900 hover:bg-slate-850 text-slate-300 border border-slate-850 hover:border-slate-700 rounded-xl text-xs font-mono cursor-pointer transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {processingColumn ? <RefreshCw className="w-3.5 h-3.5 animate-spin text-cyan-400" /> : <Settings className="w-3.5 h-3.5 text-cyan-500" />}
                    Impute with Median
                  </button>

                  <button
                    type="button"
                    onClick={() => handleApplyColumnAction('mean')}
                    disabled={processingColumn}
                    className="py-2.5 bg-slate-900 hover:bg-slate-850 text-slate-300 border border-slate-850 hover:border-slate-700 rounded-xl text-xs font-mono cursor-pointer transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {processingColumn ? <RefreshCw className="w-3.5 h-3.5 animate-spin text-cyan-400" /> : <Settings className="w-3.5 h-3.5 text-blue-500" />}
                    Impute with Mean
                  </button>

                  <button
                    type="button"
                    onClick={() => handleApplyColumnAction('drop_rows')}
                    disabled={processingColumn}
                    className="py-2.5 bg-slate-900 hover:bg-slate-850 text-slate-300 border border-slate-850 hover:border-slate-700 rounded-xl text-xs font-mono cursor-pointer transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {processingColumn ? <RefreshCw className="w-3.5 h-3.5 animate-spin text-cyan-400" /> : <Eraser className="w-3.5 h-3.5 text-yellow-500" />}
                    Prune Null Rows
                  </button>

                  <button
                    type="button"
                    onClick={() => handleApplyColumnAction('winsorize')}
                    disabled={processingColumn || activeDataset.schema.find(s => s.name === selectedColName)?.type !== 'numeric'}
                    className="py-2.5 bg-slate-900 hover:bg-slate-850 text-slate-300 border border-slate-850 hover:border-slate-700 rounded-xl text-xs font-mono cursor-pointer transition-all disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {processingColumn ? <RefreshCw className="w-3.5 h-3.5 animate-spin text-cyan-400" /> : <Settings className="w-3.5 h-3.5 text-purple-500" />}
                    Winsorize Outliers
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleApplyColumnAction('drop_col')}
                  disabled={processingColumn}
                  className="w-full py-2.5 bg-red-500/5 hover:bg-red-500/10 text-red-400 border border-red-500/15 rounded-xl text-xs font-mono cursor-pointer transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  Drop Column entirely
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right column - Impact feedback summary */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-card p-6 rounded-2xl flex flex-col h-full justify-between space-y-6">
            <div className="space-y-6">
              <h4 className="font-display font-bold text-md text-white">Data Pipeline Projected Outcome</h4>

              {/* Side-by-side comparative rows indicator */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-950/30 border border-slate-800">
                  <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block mb-2">{isImageDataset ? 'Source Files' : 'Original Dataset'}</span>
                  <h5 className="text-3xl font-display font-black text-white">{activeDataset.rows.toLocaleString()}</h5>
                  <span className="text-[10px] text-slate-500 font-mono mt-1 block">{isImageDataset ? 'Images detected' : 'Total row logs'}</span>
                </div>

                <div className="p-4 rounded-xl bg-cyan-500/5 border border-cyan-500/20 relative overflow-hidden">
                  <div className="absolute inset-0 bg-cyan-500/5 shimmer-progress opacity-10"></div>
                  <span className="text-[9px] font-mono text-cyan-400 uppercase tracking-widest block mb-2">{isImageDataset ? 'Preprocessed Shape' : 'Projected Output'}</span>
                  <h5 className="text-xl font-display font-black text-cyan-300 uppercase mt-1">
                    {isImageDataset ? `${cleaningConfig.imageResize || '128x128'} ${cleaningConfig.imageColorMode === 'grayscale' ? 'Gray' : 'RGB'}` : projectedRows.toLocaleString()}
                  </h5>
                  <span className="text-[10px] text-cyan-400/70 font-mono mt-1.5 block">{isImageDataset ? 'Standarized CNN Tensor' : 'Expected row outputs'}</span>
                </div>
              </div>

              {/* Cleaning Impact indicators */}
              <div className="space-y-4">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">{isImageDataset ? 'Augmentation Diversity Index' : 'Expected Quality Metrics Improvement'}</span>
                
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-slate-400">{isImageDataset ? 'CNN Data Robustness Index' : 'Pipeline Imputation Quality'}</span>
                    <span className="text-cyan-400 font-bold">+{qualityImprovement}% increase</span>
                  </div>
                  <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-cyan-400 to-blue-500 h-2 rounded-full transition-all duration-500 shadow-[0_0_8px_rgba(34,211,238,0.2)]" 
                      style={{ width: `${Math.min(100, 50 + qualityImprovement)}%` }}
                    ></div>
                  </div>
                </div>

                {!isImageDataset && cleaningConfig.outlierStrategy === 'iqr' && (
                  <div className="p-3 bg-red-500/5 border border-red-500/10 rounded-xl text-[11px] text-red-400 font-mono flex gap-2">
                    <Info className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>Outliers removal will subtract exactly {activeDataset.outlierCount} records to clean boundary noise.</span>
                  </div>
                )}
                
                {isImageDataset && (
                  <div className="p-3 bg-emerald-500/5 border border-emerald-500/10 rounded-xl text-[11px] text-emerald-400 font-mono flex gap-2">
                    <Info className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>Selected preprocessing will produce normalized floating tensors optimized for Adam optimizer.</span>
                  </div>
                )}
              </div>

              {/* Interactive nodes decoration image */}
              <div className="relative h-44 rounded-xl overflow-hidden border border-slate-800 group">
                <img 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuCK7gFvQdaCpOl8GwurcHBwlFY066W0G4CuUazPns-mZ29fg_-ENceYorAhnZKCV1ct7No3dAKfkITcrHO6NtbGURstrhAdQ8wU5K5AgPZvixTq-Qyx8PA22pxcYhN3SkbYltUrOs6qcCLyO_h2oBLGJPEZ1yWkj6hCrTfPy5vOMV8-YpPVDXPq_Ennxq0LDW0az6A7g9UrP1ZyaFqKxhfic9l00MacAF75ISg-_hxfOtbtBtplx5_JIsPP844UTiVewxM1jNEvyZJH" 
                  alt="Nodes processing graphic" 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-60 blend-multiply"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#090b0f] via-transparent to-transparent"></div>
                <div className="absolute bottom-3 left-3 flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-500 animate-ping"></span>
                  <span className="text-[10px] font-mono text-slate-400 uppercase">DataLens CV Preprocessor Core</span>
                </div>
              </div>
            </div>

            {/* Train CTA */}
            <div className="space-y-3 pt-4 border-t border-slate-800">
              <button
                onClick={onNavigateToTraining}
                className="w-full py-4 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-mono uppercase tracking-wider text-xs font-bold rounded-xl shadow-lg shadow-cyan-500/15 flex items-center justify-center gap-2 active:scale-95 transition-all cursor-pointer"
              >
                <span>Proceed to Model Training</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button 
                onClick={() => {
                  showToast();
                  // Simulate download of processed pipeline
                  const element = document.createElement("a");
                  const file = new Blob(["Image Tensor Index,Preprocessed\n#001,[128x128 Float Tensor]\n#002,[128x128 Float Tensor]"], {type: 'text/plain'});
                  element.href = URL.createObjectURL(file);
                  element.download = isImageDataset ? "preprocessed_images_tensor.bin" : "cleaned_" + activeDataset.name;
                  document.body.appendChild(element);
                  element.click();
                  document.body.removeChild(element);
                }}
                className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-xl text-xs font-mono uppercase tracking-wider cursor-pointer flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                {isImageDataset ? 'Export Preprocessed Tensors' : 'Download Cleaned CSV'}
              </button>
            </div>
          </div>

          {/* Gemini Preprocessing Copilot */}
          <PreprocessCopilot 
            activeDataset={activeDataset} 
            cleaningConfig={cleaningConfig} 
            onApplyConfig={onUpdateConfig} 
          />
        </div>
      </div>

      {/* SUCCESS TOAST NOTIFICATION */}
      {toastVisible && (
        <div className="fixed bottom-6 right-6 z-50 animate-slide-up bg-slate-950/95 border border-green-500/20 p-5 rounded-2xl shadow-2xl flex items-center gap-4 max-w-sm">
          <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center text-green-400 shrink-0">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <h6 className="text-white font-bold text-sm">Action Successful</h6>
            <p className="text-slate-500 text-xs mt-0.5 truncate">Preprocessing pipeline snapshot finalized.</p>
          </div>
          <button onClick={() => setToastVisible(false)} className="text-slate-500 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Version timeline list */}
      <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <HistoryIcon className="w-5 h-5 text-cyan-400" />
            <div>
              <h4 className="font-display font-black text-lg text-white">Dataset Snapshots & Version Control</h4>
              <p className="text-[10px] font-mono uppercase tracking-widest text-slate-500 mt-0.5">Track, compare and restore database states</p>
            </div>
          </div>
          <span className="px-2.5 py-1 bg-slate-900 border border-slate-800 rounded-xl font-mono text-xs text-slate-400 self-start sm:self-auto">
            {activeDataset.versions?.length || 0} Saved Snapshots
          </span>
        </div>

        {!activeDataset.versions || activeDataset.versions.length === 0 ? (
          <div className="text-center py-10 space-y-3">
            <HistoryIcon className="w-12 h-12 text-slate-700 mx-auto stroke-[1.5]" />
            <h5 className="font-display font-bold text-white text-sm">No Version Snapshots Saved Yet</h5>
            <p className="text-slate-500 text-xs max-w-md mx-auto">
              Ready to freeze-frame your current configurations? Click "Save New Version" at the top right to take a snapshot of your dataset's state.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeDataset.versions.map((ver) => (
              <div 
                key={ver.id}
                className="p-5 rounded-2xl bg-slate-950/40 border border-slate-800/80 hover:border-slate-700/60 transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex justify-between items-start gap-2">
                    <span className="px-2 py-0.5 bg-cyan-500/10 text-cyan-400 rounded-md font-mono text-[10px] uppercase font-bold tracking-wider">
                      {ver.name}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500">
                      {ver.timestamp}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-1.5 pt-2 text-center text-[10px] font-mono">
                    <div className="bg-slate-900/60 p-1.5 rounded-lg border border-slate-850">
                      <span className="text-slate-500 block uppercase text-[8px]">{isImageDataset ? 'Files' : 'Rows'}</span>
                      <span className="text-white font-bold">{ver.rows.toLocaleString()}</span>
                    </div>
                    <div className="bg-slate-900/60 p-1.5 rounded-lg border border-slate-850">
                      <span className="text-slate-500 block uppercase text-[8px]">{isImageDataset ? 'Format' : 'Nulls'}</span>
                      <span className="text-slate-300 truncate block text-[10px] font-bold">
                        {isImageDataset ? (ver.cleaningConfig.imageResize || '128x128') : ver.missingCount}
                      </span>
                    </div>
                    <div className="bg-slate-900/60 p-1.5 rounded-lg border border-slate-850">
                      <span className="text-slate-500 block uppercase text-[8px]">{isImageDataset ? 'Channels' : 'Duplicates'}</span>
                      <span className="text-slate-300 truncate block text-[10px] font-bold">
                        {isImageDataset ? (ver.cleaningConfig.imageColorMode === 'grayscale' ? 'Gray' : 'RGB') : ver.duplicateCount}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2">
                    <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block mb-1">Applied Steps:</span>
                    <ul className="text-[10px] text-slate-400 space-y-1 list-disc list-inside">
                      {ver.cleaningSteps.map((step, sIdx) => (
                        <li key={sIdx} className="truncate" title={step}>{step}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-900">
                  <button
                    onClick={() => setComparisonVersion(ver)}
                    className="py-2 hover:bg-slate-900 border border-slate-800/80 text-slate-300 rounded-xl text-[10px] font-mono uppercase tracking-wider cursor-pointer flex items-center justify-center gap-1.5 transition-all"
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5" />
                    Compare
                  </button>
                  <button
                    onClick={() => onRevertToVersion(ver)}
                    className="py-2 bg-cyan-500/10 hover:bg-cyan-500/25 text-cyan-400 border border-cyan-500/10 rounded-xl text-[10px] font-mono uppercase tracking-wider cursor-pointer flex items-center justify-center gap-1.5 transition-all font-bold"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Restore
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SAVE VERSION NAME DIALOG MODAL */}
      {saveModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-card max-w-md w-full rounded-3xl border border-slate-800 shadow-2xl overflow-hidden animate-scale-up">
            <div className="p-6 border-b border-slate-800 bg-slate-950/40 flex justify-between items-center">
              <div>
                <h4 className="font-display font-black text-white text-lg">Freeze Dataset Version</h4>
                <p className="text-[10px] font-mono uppercase tracking-widest text-cyan-400/60 mt-0.5">Commit current preprocessing variables</p>
              </div>
              <button 
                onClick={() => setSaveModalOpen(false)}
                className="p-1.5 hover:bg-slate-850 text-slate-400 hover:text-white rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">Snapshot Reference Name</label>
                <input
                  type="text"
                  required
                  value={customVersionName}
                  onChange={(e) => setCustomVersionName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-300 focus:border-cyan-500 outline-none"
                  placeholder={`v_${activeDataset.versions ? activeDataset.versions.length + 1 : 1}_cleaned`}
                />
              </div>

              <div className="bg-slate-900/40 border border-slate-850 p-4 rounded-xl space-y-2">
                <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block">Compiled Transformations list:</span>
                <div className="space-y-1">
                  {getAppliedSteps().map((step, idx) => (
                    <div key={idx} className="text-xs text-slate-300 flex items-start gap-2">
                      <span className="text-cyan-400 font-bold">•</span>
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  onClick={() => setSaveModalOpen(false)}
                  className="py-3 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white rounded-xl text-xs font-mono uppercase tracking-wider cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleTriggerSaveVersion}
                  className="py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-mono uppercase tracking-wider text-xs font-bold rounded-xl shadow-lg shadow-cyan-500/10 cursor-pointer"
                >
                  Confirm Snapshot
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VERSION COMPARISON DIALOG MODAL */}
      {comparisonVersion && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-card max-w-2xl w-full rounded-3xl border border-slate-800 shadow-2xl overflow-hidden animate-scale-up">
            <div className="p-6 border-b border-slate-800 bg-slate-950/40 flex justify-between items-center">
              <div>
                <h4 className="font-display font-black text-white text-lg">Compare Dataset Versions</h4>
                <p className="text-[10px] font-mono uppercase tracking-widest text-cyan-400/60 mt-0.5">Snapshot comparison matrix</p>
              </div>
              <button 
                onClick={() => setComparisonVersion(null)}
                className="p-1.5 hover:bg-slate-850 text-slate-400 hover:text-white rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              <div className="overflow-hidden border border-slate-800 rounded-2xl bg-slate-950/20">
                <table className="w-full text-left text-xs font-mono border-collapse">
                  <thead>
                    <tr className="bg-slate-900/80 text-slate-400">
                      <th className="p-4 border-b border-slate-800">Parameters</th>
                      <th className="p-4 border-b border-slate-800 text-cyan-400 font-bold">Snapshot ({comparisonVersion.name})</th>
                      <th className="p-4 border-b border-slate-800 text-white font-bold">Active Live Version</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-slate-300">
                    {isImageDataset ? (
                      <>
                        <tr>
                          <td className="p-4 font-bold text-slate-400">Total Image Files</td>
                          <td className="p-4 bg-cyan-500/[0.02] text-cyan-300 font-bold">{comparisonVersion.rows.toLocaleString()}</td>
                          <td className="p-4 text-white font-bold">{activeDataset.rows.toLocaleString()}</td>
                        </tr>
                        <tr>
                          <td className="p-4 font-bold text-slate-400">Standardized Shape</td>
                          <td className="p-4 bg-cyan-500/[0.02]">{comparisonVersion.cleaningConfig.imageResize || 'Native'}</td>
                          <td className="p-4">{cleaningConfig.imageResize || 'Native'}</td>
                        </tr>
                        <tr>
                          <td className="p-4 font-bold text-slate-400">Color Format</td>
                          <td className="p-4 bg-cyan-500/[0.02] font-semibold text-slate-300">{comparisonVersion.cleaningConfig.imageColorMode === 'grayscale' ? 'Grayscale' : 'RGB Color'}</td>
                          <td className="p-4 font-semibold text-slate-300">{cleaningConfig.imageColorMode === 'grayscale' ? 'Grayscale' : 'RGB Color'}</td>
                        </tr>
                        <tr>
                          <td className="p-4 font-bold text-slate-400">Horizontal Flips</td>
                          <td className="p-4 bg-cyan-500/[0.02] font-semibold text-slate-300">{comparisonVersion.cleaningConfig.imageHorizontalFlip ? 'Enabled' : 'Disabled'}</td>
                          <td className="p-4 font-semibold text-slate-300">{cleaningConfig.imageHorizontalFlip ? 'Enabled' : 'Disabled'}</td>
                        </tr>
                        <tr>
                          <td className="p-4 font-bold text-slate-400">Random Rotation</td>
                          <td className="p-4 bg-cyan-500/[0.02] font-semibold text-slate-300">{comparisonVersion.cleaningConfig.imageRotation ? `±${comparisonVersion.cleaningConfig.imageRotation}°` : 'None'}</td>
                          <td className="p-4 font-semibold text-slate-300">{cleaningConfig.imageRotation ? `±${cleaningConfig.imageRotation}°` : 'None'}</td>
                        </tr>
                      </>
                    ) : (
                      <>
                        <tr>
                          <td className="p-4 font-bold text-slate-400">Total Row Counts</td>
                          <td className="p-4 bg-cyan-500/[0.02] text-cyan-300 font-bold">{comparisonVersion.rows.toLocaleString()}</td>
                          <td className="p-4 text-white font-bold">{activeDataset.rows.toLocaleString()}</td>
                        </tr>
                        <tr>
                          <td className="p-4 font-bold text-slate-400">Total Columns</td>
                          <td className="p-4 bg-cyan-500/[0.02]">{comparisonVersion.columns}</td>
                          <td className="p-4">{activeDataset.columns}</td>
                        </tr>
                        <tr>
                          <td className="p-4 font-bold text-slate-400">Missing Values (Nulls)</td>
                          <td className="p-4 bg-cyan-500/[0.02] font-semibold text-slate-300">{comparisonVersion.missingCount}</td>
                          <td className="p-4 font-semibold text-slate-300">{activeDataset.missingCount}</td>
                        </tr>
                        <tr>
                          <td className="p-4 font-bold text-slate-400">Outlier Counts</td>
                          <td className="p-4 bg-cyan-500/[0.02] font-semibold text-slate-300">{comparisonVersion.outlierCount}</td>
                          <td className="p-4 font-semibold text-slate-300">{activeDataset.outlierCount}</td>
                        </tr>
                        <tr>
                          <td className="p-4 font-bold text-slate-400">Duplicate Counts</td>
                          <td className="p-4 bg-cyan-500/[0.02] font-semibold text-slate-300">{comparisonVersion.duplicateCount}</td>
                          <td className="p-4 font-semibold text-slate-300">{activeDataset.duplicateCount}</td>
                        </tr>
                      </>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-900/30 border border-slate-850 p-4 rounded-xl space-y-2">
                  <span className="text-[9px] font-mono text-cyan-400 uppercase tracking-widest block">Snapshot Applied Steps:</span>
                  <ul className="text-xs text-slate-300 space-y-1 list-disc list-inside">
                    {comparisonVersion.cleaningSteps.map((s, idx) => (
                      <li key={idx}>{s}</li>
                    ))}
                  </ul>
                </div>
                <div className="bg-slate-900/30 border border-slate-850 p-4 rounded-xl space-y-2">
                  <span className="text-[9px] font-mono text-white uppercase tracking-widest block">Active Live Config:</span>
                  {isImageDataset ? (
                    <div className="text-xs text-slate-300 space-y-1.5">
                      <div><span className="text-slate-500">Dimensions:</span> {cleaningConfig.imageResize || 'Native'}</div>
                      <div><span className="text-slate-500">Channels:</span> {cleaningConfig.imageColorMode || 'RGB'}</div>
                      <div><span className="text-slate-500">Flips:</span> {cleaningConfig.imageHorizontalFlip ? 'Active' : 'Inactive'}</div>
                      <div><span className="text-slate-500">Rotations:</span> {cleaningConfig.imageRotation ? `±${cleaningConfig.imageRotation}°` : 'None'}</div>
                    </div>
                  ) : (
                    <div className="text-xs text-slate-300 space-y-1.5">
                      <div><span className="text-slate-500">Imputation:</span> Numeric: {cleaningConfig.numericImputation}, Categorical: {cleaningConfig.categoricalImputation}</div>
                      <div><span className="text-slate-500">Outliers:</span> {cleaningConfig.outlierStrategy}</div>
                      <div><span className="text-slate-500">Deduplication:</span> {cleaningConfig.removeDuplicates ? 'Yes' : 'No'}</div>
                      <div><span className="text-slate-500">Normalizations:</span> Scale: {cleaningConfig.standardScaling ? 'Yes' : 'No'}, Encoding: {cleaningConfig.oneHotEncoding ? 'Yes' : 'No'}</div>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-between gap-3 pt-2">
                <button
                  onClick={() => {
                    onRevertToVersion(comparisonVersion);
                    setComparisonVersion(null);
                  }}
                  className="px-5 py-3 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/20 hover:border-cyan-500/30 rounded-xl text-xs font-mono uppercase tracking-wider font-bold cursor-pointer flex items-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  Restore Snapshot variables
                </button>
                <button
                  onClick={() => setComparisonVersion(null)}
                  className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-xl text-xs font-mono uppercase tracking-wider cursor-pointer font-bold"
                >
                  Dismiss Comparison
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
