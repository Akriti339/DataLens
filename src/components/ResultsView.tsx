import { useState } from 'react';
import { 
  Award, 
  HelpCircle, 
  Flame, 
  CheckCircle2, 
  Activity, 
  TrendingUp, 
  TrendingDown, 
  ArrowRight,
  Download,
  Percent,
  TrendingUpIcon,
  HelpCircleIcon,
  Check,
  AlertTriangle,
  Layers,
  Sparkles
} from 'lucide-react';
import { DatasetInfo, ModelMetric } from '../types';
import PredictorPlayground from './PredictorPlayground';

interface ResultsViewProps {
  activeDataset: DatasetInfo | null;
  metrics: ModelMetric[];
}

export default function ResultsView({ activeDataset, metrics }: ResultsViewProps) {
  const [selectedModelId, setSelectedModelId] = useState<string>(metrics[0]?.id || 'xgb');
  const [activeCurveTab, setActiveCurveTab] = useState<'accuracy' | 'loss'>('accuracy');

  if (!activeDataset || metrics.length === 0) {
    return (
      <div className="glass-card rounded-3xl p-12 text-center space-y-4 animate-fade-in">
        <Award className="w-12 h-12 text-white/20 mx-auto animate-pulse" />
        <h3 className="font-display font-bold text-lg text-white">No Evaluation Results Available</h3>
        <p className="text-white/40 text-xs max-w-sm mx-auto">
          Please upload a dataset, set up preprocessing parameters, select your model configuration, and trigger training to compile evaluation diagnostics.
        </p>
      </div>
    );
  }

  const selectedMetric = metrics.find(m => m.id === selectedModelId) || metrics[0];
  const isImageDataset = activeDataset.datasetType === 'image';
  const isCnnModel = ['cnn_v1', 'resnet50', 'mobilenet'].includes(selectedMetric.id);

  // SVG dimensions for the curve chart
  const padding = 40;
  const chartWidth = 500;
  const chartHeight = 220;

  // Custom function to render CNN epoch curves using beautiful SVG line overlays
  const renderCnnCurves = () => {
    const history = selectedMetric.epochsHistory || [
      { epoch: 1, trainLoss: 0.65, valLoss: 0.58, trainAcc: 74, valAcc: 76 },
      { epoch: 2, trainLoss: 0.42, valLoss: 0.38, trainAcc: 81, valAcc: 83 },
      { epoch: 3, trainLoss: 0.28, valLoss: 0.24, trainAcc: 89, valAcc: 90 },
      { epoch: 4, trainLoss: 0.18, valLoss: 0.16, trainAcc: 94, valAcc: 93 },
      { epoch: 5, trainLoss: 0.11, valLoss: 0.09, trainAcc: 97.2, valAcc: 96.8 }
    ];

    const maxEpoch = history.length;
    const isAcc = activeCurveTab === 'accuracy';

    // Min & Max bounds
    const minY = isAcc ? 50 : 0;
    const maxY = isAcc ? 100 : 1;

    const getX = (epochNum: number) => {
      return padding + ((epochNum - 1) / (maxEpoch - 1)) * (chartWidth - 2 * padding);
    };

    const getY = (val: number) => {
      const percentage = (val - minY) / (maxY - minY);
      return chartHeight - padding - percentage * (chartHeight - 2 * padding);
    };

    // Construct SVG path points
    let trainPath = '';
    let valPath = '';

    history.forEach((h, idx) => {
      const tx = getX(h.epoch);
      const ty = getY(isAcc ? h.trainAcc : h.trainLoss);
      const vx = getX(h.epoch);
      const vy = getY(isAcc ? h.valAcc : h.valLoss);

      if (idx === 0) {
        trainPath = `M ${tx} ${ty}`;
        valPath = `M ${vx} ${vy}`;
      } else {
        trainPath += ` L ${tx} ${ty}`;
        valPath += ` L ${vx} ${vy}`;
      }
    });

    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div className="flex gap-2.5">
            <button
              onClick={() => setActiveCurveTab('accuracy')}
              className={`px-3 py-1.5 rounded-xl font-mono text-[10px] uppercase tracking-wider font-bold transition-all cursor-pointer ${
                activeCurveTab === 'accuracy'
                  ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                  : 'text-slate-500 hover:text-white'
              }`}
            >
              Accuracy Curves
            </button>
            <button
              onClick={() => setActiveCurveTab('loss')}
              className={`px-3 py-1.5 rounded-xl font-mono text-[10px] uppercase tracking-wider font-bold transition-all cursor-pointer ${
                activeCurveTab === 'loss'
                  ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                  : 'text-slate-500 hover:text-white'
              }`}
            >
              Loss Minimization
            </button>
          </div>
          <span className="text-[10px] font-mono text-slate-500 uppercase">Interactive Tensor Tracking</span>
        </div>

        <div className="relative w-full bg-slate-950/30 border border-slate-850 rounded-2xl p-4 overflow-hidden">
          <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-auto overflow-visible">
            {/* Grid lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((r, i) => {
              const y = padding + r * (chartHeight - 2 * padding);
              const labelVal = isAcc 
                ? (100 - r * 50).toFixed(0) + '%'
                : (1.0 - r).toFixed(1);
              return (
                <g key={i} className="opacity-10">
                  <line x1={padding} y1={y} x2={chartWidth - padding} y2={y} stroke="#ffffff" strokeWidth="1" strokeDasharray="3,3" />
                  <text x={padding - 8} y={y + 4} fill="#ffffff" fontSize="9" textAnchor="end" fontFamily="monospace">{labelVal}</text>
                </g>
              );
            })}

            {/* Epoch ticks */}
            {history.map((h, i) => {
              const x = getX(h.epoch);
              return (
                <g key={i} className="opacity-30">
                  <line x1={x} y1={chartHeight - padding} x2={x} y2={chartHeight - padding + 5} stroke="#ffffff" strokeWidth="1.5" />
                  <text x={x} y={chartHeight - padding + 18} fill="#ffffff" fontSize="9" textAnchor="middle" fontFamily="monospace">E{h.epoch}</text>
                </g>
              );
            })}

            {/* Gradients */}
            <defs>
              <linearGradient id="trainGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.8"/>
                <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.8"/>
              </linearGradient>
              <linearGradient id="valGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#e11d48" stopOpacity="0.8"/>
                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.8"/>
              </linearGradient>
            </defs>

            {/* Render Paths */}
            <path d={trainPath} fill="none" stroke="url(#trainGrad)" strokeWidth="3" strokeLinecap="round" className="drop-shadow-[0_0_4px_rgba(34,211,238,0.3)] animate-dash" />
            <path d={valPath} fill="none" stroke="url(#valGrad)" strokeWidth="3" strokeLinecap="round" strokeDasharray="4,4" className="drop-shadow-[0_0_4px_rgba(225,29,72,0.3)]" />

            {/* Legend indicators */}
            <g transform={`translate(${chartWidth - 140}, ${padding - 15})`} fontSize="9" fontFamily="monospace" className="opacity-80">
              <rect x="0" y="0" width="8" height="8" rx="2" fill="#22d3ee" />
              <text x="14" y="8" fill="#cbd5e1">Train Set</text>

              <rect x="75" y="0" width="8" height="8" rx="2" fill="#e11d48" />
              <text x="89" y="8" fill="#cbd5e1">Val Set</text>
            </g>
          </svg>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="font-display font-black text-2xl text-white">Model Evaluation & Benchmarks</h2>
          <p className="text-slate-500 text-xs font-mono mt-1 uppercase tracking-wider">Multi-model leaderboard & validation diagnostics</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => {
              // Export CSV metrics
              const element = document.createElement("a");
              const content = "model_name,accuracy,precision,recall,f1\n" + metrics.map(m => `${m.name},${m.accuracy},${m.precision || ''},${m.recall || ''},${m.f1Score || ''}`).join("\n");
              const file = new Blob([content], {type: 'text/csv'});
              element.href = URL.createObjectURL(file);
              element.download = "data_lens_leaderboard.csv";
              document.body.appendChild(element);
              element.click();
              document.body.removeChild(element);
            }}
            className="px-4 py-2 hover:bg-slate-800 text-slate-400 border border-slate-800 hover:text-white rounded-xl text-xs font-mono uppercase tracking-wider cursor-pointer flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
          <button 
            onClick={() => {
              alert("Exporting model pipeline ONNX weights block. Ready for browser deployment!");
            }}
            className="px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-mono uppercase tracking-wider text-[11px] font-bold rounded-xl shadow-lg shadow-cyan-500/10 transition-all cursor-pointer"
          >
            Export ONNX weights
          </button>
        </div>
      </div>

      {/* Model Selection Tabs */}
      <div className="flex overflow-x-auto custom-scrollbar gap-2 pb-1 border-b border-slate-800">
        {metrics.map((m) => (
          <button
            key={m.id}
            onClick={() => setSelectedModelId(m.id)}
            className={`px-4 py-2 rounded-xl text-xs font-mono uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
              selectedModelId === m.id
                ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/25 font-bold shadow-[0_0_12px_rgba(34,211,238,0.1)]'
                : 'text-slate-500 hover:bg-slate-900/40 hover:text-white'
            }`}
          >
            {m.name}
          </button>
        ))}
      </div>

      {/* Primary KPI Stats for Selected Model */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-6">
        <div className="glass-card p-5 rounded-2xl flex flex-col justify-between h-[120px] relative overflow-hidden">
          <span className="text-[10px] font-mono uppercase tracking-widest text-slate-500 z-10">
            {isCnnModel ? 'Optimal F1 Recall' : (selectedMetric.f1Score !== undefined ? 'F1-Score' : 'R2 Score')}
          </span>
          <div className="z-10 mt-2">
            <h4 className="text-3xl font-display font-black text-cyan-400">
              {selectedMetric.f1Score !== undefined 
                ? (selectedMetric.f1Score * 100).toFixed(1) + '%' 
                : (selectedMetric.accuracy * 100).toFixed(1) + '%'}
            </h4>
            <span className="text-[9px] font-mono text-green-400 inline-flex items-center gap-1 mt-1">
              <TrendingUp className="w-3 h-3" />
              Optimal metric
            </span>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl flex flex-col justify-between h-[120px]">
          <span className="text-[10px] font-mono uppercase tracking-widest text-slate-500">Val Accuracy</span>
          <div className="mt-2">
            <h4 className="text-3xl font-display font-black text-white">
              {(selectedMetric.accuracy * 100).toFixed(1)}%
            </h4>
            <span className="text-[9px] font-mono text-slate-500 block mt-1">Generalization rate</span>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl flex flex-col justify-between h-[120px]">
          <span className="text-[10px] font-mono uppercase tracking-widest text-slate-500">Precision</span>
          <div className="mt-2">
            <h4 className="text-3xl font-display font-black text-white">
              {selectedMetric.precision !== undefined ? (selectedMetric.precision * 100).toFixed(1) + '%' : 'N/A'}
            </h4>
            <span className="text-[9px] font-mono text-slate-500 block mt-1">Positive predictive rate</span>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl flex flex-col justify-between h-[120px]">
          <span className="text-[10px] font-mono uppercase tracking-widest text-slate-500">Recall (Sensitivity)</span>
          <div className="mt-2">
            <h4 className="text-3xl font-display font-black text-white">
              {selectedMetric.recall !== undefined ? (selectedMetric.recall * 100).toFixed(1) + '%' : 'N/A'}
            </h4>
            <span className="text-[9px] font-mono text-slate-500 block mt-1">True positive recall</span>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl flex flex-col justify-between h-[120px]">
          <span className="text-[10px] font-mono uppercase tracking-widest text-slate-500">Inference Latency</span>
          <div className="mt-2">
            <h4 className="text-3xl font-display font-black text-amber-400">
              {selectedMetric.latency}
            </h4>
            <span className="text-[9px] font-mono text-amber-500/80 block mt-1">Per image query</span>
          </div>
        </div>
      </div>

      {/* Visual Diagnostics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {isCnnModel ? (
          /* CNN DIAGNOSTICS PANELS */
          <>
            {/* Left: Interactive Line curves */}
            <div className="lg:col-span-6 glass-card p-6 rounded-2xl space-y-4">
              <h5 className="font-display font-bold text-md text-white">Model Backpropagation Convergences</h5>
              {renderCnnCurves()}
            </div>

            {/* Right: Custom image predictions matrix */}
            <div className="lg:col-span-6 glass-card p-6 rounded-2xl space-y-4">
              <div className="flex justify-between items-center">
                <h5 className="font-display font-bold text-md text-white">Live Image Diagnostics predictions</h5>
                <span className="px-2 py-0.5 bg-cyan-500/10 text-cyan-400 font-mono text-[9px] uppercase font-bold tracking-wider rounded">Test set inference</span>
              </div>

              {selectedMetric.imagePredictions && selectedMetric.imagePredictions.length > 0 ? (
                <div className="grid grid-cols-2 gap-4 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
                  {selectedMetric.imagePredictions.map((pred) => {
                    const isCorrect = pred.actualLabel === pred.predictedLabel;
                    return (
                      <div 
                        key={pred.id} 
                        className={`p-3 rounded-xl border flex gap-3 bg-slate-950/40 relative overflow-hidden transition-all ${
                          isCorrect ? 'border-emerald-500/20 hover:border-emerald-500/35' : 'border-rose-500/20 hover:border-rose-500/35'
                        }`}
                      >
                        {/* Display SVG thumbnail */}
                        <div className="w-14 h-14 rounded-lg bg-slate-900 overflow-hidden flex items-center justify-center shrink-0 border border-slate-800">
                          {pred.thumbnailSvg ? (
                            <div className="w-full h-full text-slate-500" dangerouslySetInnerHTML={{ __html: pred.thumbnailSvg }} />
                          ) : (
                            <Layers className="w-6 h-6 text-slate-700" />
                          )}
                        </div>

                        <div className="flex-1 min-w-0 space-y-1">
                          <span className="text-[9px] font-mono text-slate-500 truncate block">{pred.name}</span>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className={`text-[10px] font-bold uppercase ${isCorrect ? 'text-emerald-400' : 'text-rose-400'}`}>
                              {pred.predictedLabel}
                            </span>
                            <span className="text-[9px] font-mono text-slate-400">({(pred.confidence * 100).toFixed(0)}%)</span>
                          </div>
                          <span className="text-[8px] font-mono text-slate-500 block">Actual: {pred.actualLabel}</span>
                        </div>

                        {/* Status tag */}
                        <div className="absolute top-2 right-2">
                          {isCorrect ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12 bg-slate-950/30 border border-slate-850 rounded-2xl text-xs font-mono text-slate-500">
                  No scan predictions recorded. Click Model Training to test weights.
                </div>
              )}

              <div className="p-3 bg-slate-950/30 text-slate-400 border border-slate-900/50 rounded-xl text-[10px] leading-relaxed font-mono">
                <strong>Medical diagnostics notice:</strong> Confidence indicates the sigmoid activation bounds of the terminal classification layer mapping normal chest layouts versus dense opacity regions.
              </div>
            </div>
          </>
        ) : (
          /* STANDARD TABULAR DIAGNOSTICS PANELS */
          <>
            {/* Left: Feature Importance SHAP values */}
            <div className="lg:col-span-7 glass-card p-6 rounded-2xl space-y-4">
              <h5 className="font-display font-bold text-md text-white">Feature Importance (SHAP values)</h5>
              <div className="space-y-4">
                {selectedMetric.featureImportance.map((f) => {
                  const importancePercent = Math.round(f.importance * 100);
                  return (
                    <div key={f.feature} className="space-y-1">
                      <div className="flex justify-between text-xs font-mono">
                        <span className="text-slate-300">{f.feature}</span>
                        <span className="text-cyan-400 font-bold">{f.importance.toFixed(3)}</span>
                      </div>
                      <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
                        <div 
                          className="bg-gradient-to-r from-cyan-400 to-blue-500 h-2.5 rounded-full transition-all duration-500 shadow-[0_0_8px_rgba(34,211,238,0.2)]" 
                          style={{ width: `${Math.max(5, importancePercent * 2.5)}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right: Confusion Matrix */}
            <div className="lg:col-span-5 glass-card p-6 rounded-2xl flex flex-col justify-between space-y-4">
              <div className="flex justify-between items-center">
                <h5 className="font-display font-bold text-md text-white">Confusion Matrix</h5>
                <span className="text-[10px] font-mono text-slate-500 uppercase">Validation Data</span>
              </div>

              {selectedMetric.confusionMatrix ? (
                <div className="grid grid-cols-2 gap-3 max-w-[280px] mx-auto w-full">
                  <div className="bg-green-500/5 border border-green-500/10 p-4 rounded-xl text-center space-y-1">
                    <p className="text-[9px] font-mono uppercase text-green-400">True Neg (TN)</p>
                    <h6 className="text-2xl font-display font-black text-green-400">{selectedMetric.confusionMatrix.tn}</h6>
                  </div>

                  <div className="bg-red-500/5 border border-red-500/10 p-4 rounded-xl text-center space-y-1">
                    <p className="text-[9px] font-mono uppercase text-red-400">False Pos (FP)</p>
                    <h6 className="text-2xl font-display font-black text-red-400">{selectedMetric.confusionMatrix.fp}</h6>
                  </div>

                  <div className="bg-red-500/5 border border-red-500/10 p-4 rounded-xl text-center space-y-1">
                    <p className="text-[9px] font-mono uppercase text-red-400">False Neg (FN)</p>
                    <h6 className="text-2xl font-display font-black text-red-400">{selectedMetric.confusionMatrix.fn}</h6>
                  </div>

                  <div className="bg-green-500/5 border border-green-500/10 p-4 rounded-xl text-center space-y-1">
                    <p className="text-[9px] font-mono uppercase text-green-400">True Pos (TP)</p>
                    <h6 className="text-2xl font-display font-black text-green-400">{selectedMetric.confusionMatrix.tp}</h6>
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center bg-slate-950/40 border border-slate-800 rounded-xl text-xs font-mono text-slate-500">
                  Confusion Matrix is unique to Classification objectives. Selected task is Regression.
                </div>
              )}

              <div className="p-3 bg-slate-950/30 text-slate-400 border border-slate-900/50 rounded-xl text-[10px] leading-relaxed font-mono">
                <strong>Diagnostic Interpretability:</strong> Higher values along the diagonal indicate accurate predictive bounds. Correct weights reduce bias.
              </div>
            </div>
          </>
        )}
      </div>

      {/* Interactive Inference What-If Playground */}
      <PredictorPlayground 
        activeDataset={activeDataset}
        selectedMetric={selectedMetric}
        availableModels={metrics}
      />

      {/* Leaderboard Table comparing all evaluated models */}
      <div className="glass-card rounded-2xl overflow-hidden border border-slate-800">
        <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-950/40">
          <span className="font-mono text-xs font-bold text-slate-500 uppercase tracking-widest">Model Leaderboard Comparison</span>
          <span className="text-[10px] text-cyan-400 font-mono">Sorted by validation score</span>
        </div>
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse text-xs font-mono">
            <thead>
              <tr className="bg-slate-900/60 text-slate-400">
                <th className="p-4 border-b border-slate-800 font-bold uppercase tracking-wider">Rank</th>
                <th className="p-4 border-b border-slate-800 font-bold uppercase tracking-wider">Model Architecture</th>
                <th className="p-4 border-b border-slate-800 font-bold uppercase tracking-wider">F1-Score / Recall</th>
                <th className="p-4 border-b border-slate-800 font-bold uppercase tracking-wider">Val Accuracy</th>
                <th className="p-4 border-b border-slate-800 font-bold uppercase tracking-wider">Inference Latency</th>
                <th className="p-4 border-b border-slate-800 font-bold uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {metrics.sort((a,b) => b.accuracy - a.accuracy).map((m, idx) => (
                <tr key={m.id} className="hover:bg-slate-900/40 transition-colors">
                  <td className="p-4 font-bold text-slate-400">#{idx + 1}</td>
                  <td className="p-4 font-semibold text-white">{m.name}</td>
                  <td className="p-4 text-cyan-400 font-bold">
                    {m.f1Score !== undefined ? (m.f1Score * 100).toFixed(1) + '%' : (m.accuracy * 100).toFixed(1) + '%'}
                  </td>
                  <td className="p-4 text-slate-300">{(m.accuracy * 100).toFixed(1)}%</td>
                  <td className="p-4 text-amber-400">{m.latency}</td>
                  <td className="p-4">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase border ${
                      m.status === 'Winner' 
                        ? 'bg-cyan-500/10 border border-cyan-500/20 text-cyan-400' 
                        : m.status === 'Stable'
                          ? 'bg-green-500/10 border border-green-500/20 text-green-400'
                          : 'bg-amber-500/10 border border-amber-500/20 text-amber-400'
                    }`}>
                      {m.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
