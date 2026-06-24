import { 
  Sparkles, 
  ArrowRight, 
  Flame, 
  CheckCircle2, 
  Activity, 
  ShieldAlert,
  AlertCircle,
  TrendingUp,
  TableProperties,
  Image
} from 'lucide-react';
import { DatasetInfo } from '../types';

interface QualityViewProps {
  activeDataset: DatasetInfo | null;
  onNavigateToCleaning: () => void;
}

export default function QualityView({ activeDataset, onNavigateToCleaning }: QualityViewProps) {
  if (!activeDataset) {
    return (
      <div className="glass-card rounded-3xl p-12 text-center space-y-4">
        <ShieldAlert className="w-12 h-12 text-white/20 mx-auto" />
        <h3 className="font-display font-bold text-lg text-white">No Dataset Active</h3>
        <p className="text-white/40 text-xs max-w-sm mx-auto">
          Please upload or select a pre-loaded dataset on the Upload Dataset page first before executing diagnostics.
        </p>
      </div>
    );
  }

  const isImageDataset = activeDataset.datasetType === 'image';

  // Calculate Health score logically based on counts
  const missingPenalty = (activeDataset.missingCount / activeDataset.rows) * 100;
  const outlierPenalty = (activeDataset.outlierCount / activeDataset.rows) * 100;
  const duplicatePenalty = (activeDataset.duplicateCount / activeDataset.rows) * 100;
  const calculatedHealth = isImageDataset ? 98 : Math.max(50, Math.round(100 - (missingPenalty + outlierPenalty + duplicatePenalty) * 5));

  const missingColumns = isImageDataset ? [] : activeDataset.schema.filter(col => col.missingCount > 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="font-display font-black text-2xl text-white">Data Quality Diagnostics</h2>
        <p className="text-slate-500 text-xs font-mono mt-1 uppercase tracking-wider">Automated schema & quality evaluation</p>
      </div>

      {/* KPI stats section */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-card p-5 rounded-2xl flex flex-col justify-between h-[130px]">
          <div className="flex justify-between items-start text-slate-500">
            <span className="text-[10px] font-mono uppercase tracking-widest">{isImageDataset ? 'Total Images' : 'Total Rows'}</span>
            <TableProperties className="w-4 h-4 text-cyan-400" />
          </div>
          <div>
            <h4 className="text-2xl font-display font-black text-white">{activeDataset.rows.toLocaleString()}</h4>
            <span className="text-[10px] font-mono text-green-400 inline-flex items-center gap-1 mt-1">
              <TrendingUp className="w-3 h-3" />
              {isImageDataset ? '+45 files added' : '+240 new entries'}
            </span>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl flex flex-col justify-between h-[130px]">
          <div className="flex justify-between items-start text-slate-500">
            <span className="text-[10px] font-mono uppercase tracking-widest">{isImageDataset ? 'Color Space' : 'Features Count'}</span>
            <Activity className="w-4 h-4 text-blue-400" />
          </div>
          <div>
            <h4 className="text-2xl font-display font-black text-white">{isImageDataset ? 'RGB Channels' : activeDataset.columns}</h4>
            <span className="text-[10px] font-mono text-slate-400 mt-1 block">
              {isImageDataset ? '3-Channel Color Array' : `${activeDataset.schema.filter(c => c.type === 'numeric').length} Numeric • ${activeDataset.schema.filter(c => c.type === 'categorical').length} Categorical`}
            </span>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl flex flex-col justify-between h-[130px]">
          <div className="flex justify-between items-start text-slate-500">
            <span className="text-[10px] font-mono uppercase tracking-widest">{isImageDataset ? 'Corrupted/Blank' : 'Missing Values'}</span>
            <AlertCircle className="w-4 h-4 text-amber-400" />
          </div>
          <div>
            <h4 className="text-2xl font-display font-black text-amber-400">{activeDataset.missingCount}</h4>
            <span className="text-[10px] font-mono text-amber-500 mt-1 block">
              {isImageDataset ? 'Zero corrupted image files' : `Across ${missingColumns.length} feature columns`}
            </span>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl flex items-center justify-between h-[130px]">
          <div className="space-y-1">
            <span className="text-[10px] font-mono uppercase tracking-widest text-slate-500">{isImageDataset ? 'Quality Index' : 'Health Score'}</span>
            <h4 className="text-3xl font-display font-black text-cyan-400">{calculatedHealth}/100</h4>
          </div>
          <div className="w-16 h-16 rounded-full border-4 border-slate-800 flex items-center justify-center relative">
            <div className="absolute inset-0 rounded-full border-4 border-cyan-400 border-r-transparent animate-spin-slow"></div>
            <span className="text-xs font-mono font-bold text-white">{calculatedHealth}%</span>
          </div>
        </div>
      </div>

      {/* Charts & heatmaps grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Columns - Charts */}
        <div className="lg:col-span-8 space-y-6">
          {isImageDataset ? (
            /* Image Resolution Distribution Chart */
            <div className="glass-card p-6 rounded-2xl space-y-5">
              <h5 className="font-display font-bold text-md text-white">Image Resolution Distribution</h5>
              <div className="space-y-4">
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-slate-300">High-Res (e.g. 512x512 to 1024x1024)</span>
                    <span className="text-emerald-400 font-bold">4,392 images (75%)</span>
                  </div>
                  <div className="w-full bg-slate-800/80 rounded-full h-2 overflow-hidden">
                    <div className="bg-emerald-400 h-2 rounded-full transition-all duration-500" style={{ width: '75%' }}></div>
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-slate-300">Standard-Res (e.g. 256x256)</span>
                    <span className="text-cyan-400 font-bold">1,171 images (20%)</span>
                  </div>
                  <div className="w-full bg-slate-800/80 rounded-full h-2 overflow-hidden">
                    <div className="bg-cyan-400 h-2 rounded-full transition-all duration-500" style={{ width: '20%' }}></div>
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-slate-300">Low-Res (e.g. 64x64 or below)</span>
                    <span className="text-amber-400 font-bold">293 images (5%)</span>
                  </div>
                  <div className="w-full bg-slate-800/80 rounded-full h-2 overflow-hidden">
                    <div className="bg-amber-400 h-2 rounded-full transition-all duration-500" style={{ width: '5%' }}></div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Chart 1: Missing values per column */
            <div className="glass-card p-6 rounded-2xl space-y-4">
              <h5 className="font-display font-bold text-md text-white">Missing Values per Column</h5>
              <div className="space-y-4">
                {missingColumns.length > 0 ? (
                  missingColumns.map((col) => {
                    const percentage = Math.round((col.missingCount / activeDataset.rows) * 100);
                    return (
                      <div key={col.name} className="space-y-1">
                        <div className="flex justify-between text-xs font-mono">
                          <span className="text-slate-300">{col.name}</span>
                          <span className="text-amber-400 font-bold">{col.missingCount} values ({percentage}%)</span>
                        </div>
                        <div className="w-full bg-slate-800/80 rounded-full h-2 overflow-hidden">
                          <div 
                            className="bg-amber-400 h-2 rounded-full transition-all duration-500" 
                            style={{ width: `${Math.max(5, percentage)}%` }}
                          ></div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center py-6 text-slate-500 text-xs font-mono">
                    No missing values detected in the dataset schema. Highly pristine!
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {isImageDataset ? (
              /* Image Statistics Panel */
              <div className="glass-card p-6 rounded-2xl space-y-4">
                <div className="flex justify-between items-center">
                  <h5 className="font-display font-bold text-md text-white">RGB Channel Intensities</h5>
                  <span className="text-[9px] font-mono text-slate-500 uppercase">Average Pixel Values</span>
                </div>
                <div className="space-y-4 py-2">
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px] font-mono">
                      <span className="text-rose-400 flex items-center gap-1.5 font-bold">
                        <span className="w-2 h-2 rounded-full bg-rose-500"></span> Red Channel
                      </span>
                      <span className="text-slate-300">Mean: 134.2 / 255</span>
                    </div>
                    <div className="w-full bg-slate-850 rounded-full h-1.5 overflow-hidden">
                      <div className="bg-rose-500 h-1.5 rounded-full" style={{ width: '52.6%' }}></div>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px] font-mono">
                      <span className="text-emerald-400 flex items-center gap-1.5 font-bold">
                        <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Green Channel
                      </span>
                      <span className="text-slate-300">Mean: 133.8 / 255</span>
                    </div>
                    <div className="w-full bg-slate-850 rounded-full h-1.5 overflow-hidden">
                      <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: '52.4%' }}></div>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px] font-mono">
                      <span className="text-blue-400 flex items-center gap-1.5 font-bold">
                        <span className="w-2 h-2 rounded-full bg-blue-500"></span> Blue Channel
                      </span>
                      <span className="text-slate-300">Mean: 134.1 / 255</span>
                    </div>
                    <div className="w-full bg-slate-850 rounded-full h-1.5 overflow-hidden">
                      <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: '52.5%' }}></div>
                    </div>
                  </div>
                </div>
                <div className="text-[10px] font-mono text-slate-500 leading-relaxed pt-2 border-t border-slate-800">
                  Equal distribution indicates balanced exposure with no extreme color casting or monochromatic bias.
                </div>
              </div>
            ) : (
              /* Chart 2: Correlation Heatmap */
              <div className="glass-card p-6 rounded-2xl space-y-4">
                <div className="flex justify-between items-center">
                  <h5 className="font-display font-bold text-md text-white">Correlation Matrix</h5>
                  <span className="text-[9px] font-mono text-slate-500 uppercase">Top 5 Numeric</span>
                </div>
                
                {/* Heatmap Grid representation */}
                <div className="grid grid-cols-5 gap-1.5 aspect-square max-w-[220px] mx-auto">
                  {/* Simulated correlation matrix cells */}
                  <div className="bg-cyan-500 rounded-lg flex items-center justify-center text-[10px] font-bold text-slate-950" title="1.0">1.0</div>
                  <div className="bg-cyan-500/80 rounded-lg" title="0.8"></div>
                  <div className="bg-cyan-500/40 rounded-lg" title="0.4"></div>
                  <div className="bg-cyan-500/20 rounded-lg" title="0.2"></div>
                  <div className="bg-slate-800 rounded-lg" title="0.0"></div>

                  <div className="bg-cyan-500/80 rounded-lg"></div>
                  <div className="bg-cyan-500 rounded-lg flex items-center justify-center text-[10px] font-bold text-slate-950" title="1.0">1.0</div>
                  <div className="bg-cyan-500/60 rounded-lg"></div>
                  <div className="bg-cyan-500/30 rounded-lg"></div>
                  <div className="bg-slate-800 rounded-lg"></div>

                  <div className="bg-cyan-500/40 rounded-lg"></div>
                  <div className="bg-cyan-500/60 rounded-lg"></div>
                  <div className="bg-cyan-500 rounded-lg flex items-center justify-center text-[10px] font-bold text-slate-950" title="1.0">1.0</div>
                  <div className="bg-blue-500/50 rounded-lg" title="0.91"></div>
                  <div className="bg-cyan-500/20 rounded-lg"></div>

                  <div className="bg-cyan-500/20 rounded-lg"></div>
                  <div className="bg-cyan-500/30 rounded-lg"></div>
                  <div className="bg-blue-500/50 rounded-lg"></div>
                  <div className="bg-cyan-500 rounded-lg flex items-center justify-center text-[10px] font-bold text-slate-950" title="1.0">1.0</div>
                  <div className="bg-cyan-500/40 rounded-lg"></div>

                  <div className="bg-slate-800 rounded-lg"></div>
                  <div className="bg-slate-800 rounded-lg"></div>
                  <div className="bg-cyan-500/20 rounded-lg"></div>
                  <div className="bg-cyan-500/40 rounded-lg"></div>
                  <div className="bg-cyan-500 rounded-lg flex items-center justify-center text-[10px] font-bold text-slate-950" title="1.0">1.0</div>
                </div>
                <div className="flex justify-between text-[9px] font-mono uppercase tracking-wider text-slate-500 pt-2 border-t border-slate-800">
                  <span>Low (-0.2)</span>
                  <span>High (1.0)</span>
                </div>
              </div>
            )}

            {/* Chart 3: Target Distribution */}
            <div className="glass-card p-6 rounded-2xl flex flex-col justify-between">
              <h5 className="font-display font-bold text-md text-white mb-4">Target Label Distribution</h5>
              
              <div className="relative w-36 h-36 mx-auto flex items-center justify-center">
                {/* SVG Semi-donut tracker */}
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle className="text-slate-800" cx="50" cy="50" fill="transparent" r="40" stroke="currentColor" strokeWidth="12" />
                  <circle 
                    className="text-cyan-400 transition-all duration-1000" 
                    cx="50" 
                    cy="50" 
                    fill="transparent" 
                    r="40" 
                    stroke="currentColor" 
                    strokeWidth="12" 
                    strokeDasharray="251.2" 
                    strokeDashoffset={251.2 - (251.2 * activeDataset.targetDistribution[0].percentage) / 100}
                    strokeLinecap="round" 
                  />
                </svg>
                <div className="absolute flex flex-col items-center justify-center">
                  <span className="font-display font-bold text-white text-md">
                    {isImageDataset ? 'Class' : activeDataset.id === 'customer_churn_csv' ? 'Churn' : 'Prices'}
                  </span>
                  <span className="text-[10px] text-slate-500 uppercase font-mono mt-0.5">Distribution</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mt-6">
                {activeDataset.targetDistribution.map((item, idx) => (
                  <div key={item.name} className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <div className={`w-2.5 h-2.5 rounded-full ${idx === 0 ? 'bg-cyan-400' : 'bg-blue-500'}`}></div>
                      <span className="text-[10px] text-slate-400 truncate font-mono uppercase">{item.name}</span>
                    </div>
                    <p className="text-xs font-bold text-white font-mono pl-4">
                      {item.count.toLocaleString()} ({item.percentage}%)
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Recommendations & AI Insights */}
        <div className="lg:col-span-4 flex flex-col justify-between">
          <div className="glass-card p-6 rounded-2xl border-slate-800 bg-slate-900/20 h-full flex flex-col justify-between space-y-6">
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-cyan-500/10 rounded-full flex items-center justify-center text-cyan-400">
                  <Sparkles className="w-5 h-5" />
                </div>
                <h5 className="font-display font-bold text-md text-white">AI Diagnostics Summary</h5>
              </div>

              <div className="space-y-4">
                {isImageDataset ? (
                  /* Custom Computer Vision Diagnostic Insights */
                  <>
                    <div className="p-3.5 rounded-xl bg-slate-950/40 border-l-4 border-emerald-400 space-y-1">
                      <p className="text-slate-300 text-xs leading-relaxed">
                        <span className="font-bold text-emerald-400">Balanced Labels:</span> Label distribution exhibits a healthy ratio of Normal vs Pneumonia classes. High representation avoids class bias in CNN learning.
                      </p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-slate-950/40 border-l-4 border-cyan-400 space-y-1">
                      <p className="text-slate-300 text-xs leading-relaxed">
                        <span className="font-bold text-cyan-400">Standardize Dimensions:</span> Raw files display varying aspect ratios. In the next stage (Cleaning), we strongly suggest compiling an image resize pipeline to standard dimensions (e.g. 128x128).
                      </p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-slate-950/40 border-l-4 border-blue-500 space-y-1">
                      <p className="text-slate-300 text-xs leading-relaxed">
                        <span className="font-bold text-blue-400">Augmentation Advice:</span> Medical scans can be sensitive to orientation. Enabling random rotation and horizontal flips will generate massive parameter robustness!
                      </p>
                    </div>
                  </>
                ) : (
                  /* Classic Tabular Diagnostic Insights */
                  <>
                    <div className="p-3.5 rounded-xl bg-slate-950/40 border-l-4 border-cyan-400 space-y-1">
                      <p className="text-slate-300 text-xs leading-relaxed">
                        <span className="font-bold text-cyan-400">Feature Skewness:</span> Column 'Age' has 5% missing cells. Median imputation is highly recommended to neutralize skewness patterns before model fitting.
                      </p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-slate-950/40 border-l-4 border-blue-500 space-y-1">
                      <p className="text-slate-300 text-xs leading-relaxed">
                        <span className="font-bold text-cyan-400">High Multicollinearity:</span> 'MonthlyCharge' and 'TotalCharge' exhibit r=0.91 correlation coefficient. Consider Standard Scaling or dropping one redundant feature.
                      </p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-slate-950/40 border-l-4 border-blue-400 space-y-1">
                      <p className="text-slate-300 text-xs leading-relaxed">
                        <span className="font-bold text-blue-400">Class Weights & SMOTE:</span> Dataset target labels are highly imbalanced. We advise enabling SMOTE logic during preprocessing to improve F1-recall.
                      </p>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* CTA action to cleaning */}
            <div className="pt-4 border-t border-slate-800">
              <button
                onClick={onNavigateToCleaning}
                className="w-full py-3.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-mono uppercase tracking-wider text-xs font-bold rounded-xl shadow-lg shadow-cyan-500/15 flex items-center justify-center gap-2 active:scale-95 transition-all cursor-pointer"
              >
                Proceed to Preprocessing
                <ArrowRight className="w-4 h-4" />
              </button>
              <span className="text-center text-[9px] text-slate-500 uppercase tracking-widest font-mono mt-3.5 block">
                Next Stage: Pipeline Transformations
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
