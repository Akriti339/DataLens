import { X, HelpCircle, ShieldCheck, Sparkles, Cpu, Award } from 'lucide-react';

interface DocumentationModalProps {
  onClose: () => void;
}

export default function DocumentationModal({ onClose }: DocumentationModalProps) {
  return (
    <div className="fixed inset-0 z-50 bg-[#0c0e12]/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="glass-card max-w-2xl w-full rounded-3xl overflow-hidden border border-slate-800 shadow-2xl animate-scale-up">
        {/* Header */}
        <div className="p-6 border-b border-slate-800 bg-slate-950/40 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-slate-950">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-display font-bold text-lg text-white">DataLens Documentation</h4>
              <p className="text-[10px] font-mono uppercase tracking-widest text-cyan-400/60 mt-0.5">Engine Operational Manual</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 overflow-y-auto max-h-[460px] custom-scrollbar text-xs leading-relaxed text-slate-300 font-sans">
          
          <section className="space-y-2">
            <h5 className="font-display font-bold text-sm text-white flex items-center gap-2">
              <span className="w-1.5 h-3 bg-cyan-400 rounded-full inline-block"></span>
              Welcome to the Sandbox Platform
            </h5>
            <p>
              DataLens is an interactive data cleaning and machine-learning evaluation platform. It streamlines raw CSV inputs into sanitized vector models, evaluates metrics, and compares leaderboard architectures to yield highly reproducible models.
            </p>
          </section>

          <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-950/40 space-y-1.5 border border-slate-800">
              <div className="flex items-center gap-2 text-cyan-400 font-bold">
                <ShieldCheck className="w-4 h-4" />
                <span>1. Quality Diagnostics</span>
              </div>
              <p className="text-slate-400">
                Identify multicollinearity correlations, target skews, duplicate logs, and missing value indices automatically.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/40 space-y-1.5 border border-slate-800">
              <div className="flex items-center gap-2 text-cyan-400 font-bold">
                <Sparkles className="w-4 h-4" />
                <span>2. Pipeline Cleaning</span>
              </div>
              <p className="text-slate-400">
                Configure robust median/mode imputation, IQR outlier culls, and SMOTE oversampling variables.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/40 space-y-1.5 border border-slate-800">
              <div className="flex items-center gap-2 text-blue-400 font-bold">
                <Cpu className="w-4 h-4" />
                <span>3. Sandbox Training</span>
              </div>
              <p className="text-slate-400">
                Construct training split ratios, define targeted variables, and fire up parallel training.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/40 space-y-1.5 border border-slate-800">
              <div className="flex items-center gap-2 text-blue-400 font-bold">
                <Award className="w-4 h-4" />
                <span>4. Model Benchmarks</span>
              </div>
              <p className="text-slate-400">
                Examine precision rates, ROC-AUC percentages, Confusion Matrices, and SHAP explainability variables.
              </p>
            </div>
          </section>

          <div className="p-4 bg-cyan-500/5 border border-cyan-500/15 rounded-2xl">
            <p className="text-cyan-400 font-semibold mb-1">💡 Engineering Pro-Tip:</p>
            <p className="text-slate-300">
              When working with skewed classification objectives (e.g. churn rate), use F1 weights to evaluate quality thresholds. Normalization features ensure that linear classifiers evaluate features with equal variance.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/40 flex justify-end">
          <button 
            onClick={onClose}
            className="px-5 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-mono uppercase tracking-wider text-[11px] font-bold rounded-xl cursor-pointer"
          >
            Acknowledge Manual
          </button>
        </div>
      </div>
    </div>
  );
}
