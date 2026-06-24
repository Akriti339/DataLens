import { ArrowRight, CloudUpload, HelpCircle, AlertCircle, Sparkles, FolderKanban, ShieldCheck } from 'lucide-react';
import { Project } from '../types';

interface DashboardViewProps {
  projects: Project[];
  onLoadProject: (project: Project) => void;
  onNavigate: (page: string) => void;
  onShowDocumentation: () => void;
}

export default function DashboardView({ 
  projects, 
  onLoadProject, 
  onNavigate,
  onShowDocumentation
}: DashboardViewProps) {
  return (
    <div className="space-y-10 animate-fade-in">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl p-8 md:p-12 bg-gradient-to-br from-slate-900/60 via-slate-950 to-slate-900 border border-slate-800">
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-cyan-500/5 rounded-full blur-[120px] pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-blue-500/5 rounded-full blur-[100px] pointer-events-none"></div>
        
        <div className="max-w-3xl relative z-10 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 bg-cyan-500/10 rounded-full border border-cyan-500/20 text-cyan-400 text-xs font-mono uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5" />
            Empowering Smart ML Engineering
          </div>
          <h2 className="font-display font-black text-4xl md:text-5xl text-white leading-tight tracking-tight">
            Turn Raw Data into{' '}
            <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
              Reliable Insights
            </span>
          </h2>
          <p className="font-sans text-slate-300 text-base md:text-lg leading-relaxed max-w-2xl">
            Upload, clean, analyze, and evaluate machine-learning models through one unified, premium guided workflow. DataLens provides the precision analytical tools you need for high-performance engineering.
          </p>
          <div className="flex flex-wrap gap-4 pt-4">
            <button 
              onClick={() => onNavigate('upload')}
              className="flex items-center gap-2 px-6 py-3.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-mono uppercase tracking-wider text-xs font-bold rounded-2xl shadow-xl shadow-cyan-500/10 active:scale-95 transition-all cursor-pointer"
            >
              <CloudUpload className="w-4 h-4" />
              Upload Dataset
            </button>
            <button 
              onClick={onShowDocumentation}
              className="flex items-center gap-2 px-6 py-3.5 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 font-mono uppercase tracking-wider text-xs font-bold rounded-2xl active:scale-95 transition-all cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
              View Documentation
            </button>
          </div>
        </div>
      </section>

      {/* Guided Workflow Section */}
      <section className="space-y-4">
        <h3 className="font-mono text-xs font-bold text-slate-500 uppercase tracking-widest">Guided Workflow Steps</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Item 1 */}
          <div 
            onClick={() => onNavigate('quality')}
            className="glass-card p-6 rounded-2xl flex flex-col gap-4 group cursor-pointer"
          >
            <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-transform">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h4 className="font-display font-bold text-lg text-white">Data Quality</h4>
              <p className="text-slate-400 text-xs leading-relaxed">
                Identify missing values, target skewness, outliers, and multicollinearity automatically.
              </p>
            </div>
            <div className="mt-auto pt-2 flex items-center gap-1.5 text-xs text-cyan-400 font-mono uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
              Analyze <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Item 2 */}
          <div 
            onClick={() => onNavigate('cleaning')}
            className="glass-card p-6 rounded-2xl flex flex-col gap-4 group cursor-pointer"
          >
            <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-transform">
              <Sparkles className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h4 className="font-display font-bold text-lg text-white">Guided Cleaning</h4>
              <p className="text-slate-400 text-xs leading-relaxed">
                Apply mean/median imputation, winsorization, outliers capping, and class weights SMOTE logic.
              </p>
            </div>
            <div className="mt-auto pt-2 flex items-center gap-1.5 text-xs text-cyan-400 font-mono uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
              Pipeline <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Item 3 */}
          <div 
            onClick={() => onNavigate('training')}
            className="glass-card p-6 rounded-2xl flex flex-col gap-4 group cursor-pointer"
          >
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 group-hover:scale-110 transition-transform">
              <FolderKanban className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h4 className="font-display font-bold text-lg text-white">Model Training</h4>
              <p className="text-slate-400 text-xs leading-relaxed">
                Configure train-test split, select from 9+ models (XGBoost, Random Forest, ridge) & initiate parallel run.
              </p>
            </div>
            <div className="mt-auto pt-2 flex items-center gap-1.5 text-xs text-blue-400 font-mono uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
              Configure <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Item 4 */}
          <div 
            onClick={() => onNavigate('results')}
            className="glass-card p-6 rounded-2xl flex flex-col gap-4 group cursor-pointer"
          >
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 group-hover:scale-110 transition-transform">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h4 className="font-display font-bold text-lg text-white">Model Eval</h4>
              <p className="text-slate-400 text-xs leading-relaxed">
                Benchmark Accuracy, recall, precision, confusion matrix, and explainable AI feature importances.
              </p>
            </div>
            <div className="mt-auto pt-2 flex items-center gap-1.5 text-xs text-blue-400 font-mono uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
              Compare <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>
      </section>

      {/* Recent Projects (Click to Load) */}
      <section className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-mono text-xs font-bold text-slate-500 uppercase tracking-widest">Recent Sandbox Projects</h3>
          <button 
            onClick={() => onNavigate('history')}
            className="text-xs text-cyan-400 font-mono hover:underline flex items-center gap-1 cursor-pointer"
          >
            View All Projects
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {projects.map((proj) => (
            <div 
              key={proj.id}
              onClick={() => onLoadProject(proj)}
              className="glass-card p-6 rounded-2xl relative border-l-4 border-cyan-500 cursor-pointer group hover:scale-[1.01]"
            >
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h4 className="font-display font-bold text-lg text-white group-hover:text-cyan-400 transition-colors">
                    {proj.name}
                  </h4>
                  <p className="text-[11px] font-mono text-slate-500 mt-1">
                    Dataset: {proj.datasetName} • {proj.lastModified}
                  </p>
                </div>
                <div className={`px-2 py-0.5 rounded text-[9px] font-mono uppercase tracking-wider ${
                  proj.status === 'Evaluated' 
                    ? 'bg-green-500/10 border border-green-500/20 text-green-400' 
                    : 'bg-cyan-500/10 border border-cyan-500/20 text-cyan-400'
                }`}>
                  {proj.status}
                </div>
              </div>

              <div className="space-y-2 mb-6">
                <div className="flex justify-between text-xs text-slate-400">
                  <span className="font-mono">Dataset Quality Score</span>
                  <span className="font-mono font-bold text-cyan-400">{proj.qualityScore}%</span>
                </div>
                <div className="w-full bg-slate-800/80 rounded-full h-1.5">
                  <div 
                    className="bg-gradient-to-r from-cyan-400 to-blue-500 h-1.5 rounded-full shadow-[0_0_8px_rgba(34,211,238,0.4)] transition-all duration-500" 
                    style={{ width: `${proj.qualityScore}%` }}
                  ></div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">
                  {proj.status === 'Evaluated' ? '✨ Ready for Deploy' : '⚙️ Pipeline Active'}
                </span>
                <span className="text-xs font-mono text-cyan-400 group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                  Load Project
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          ))}

          {/* Empty state / placeholder card for creation */}
          <div 
            onClick={() => onNavigate('upload')}
            className="border-2 border-dashed border-slate-800 hover:border-cyan-500/30 bg-slate-900/40 hover:bg-slate-900/85 rounded-2xl p-6 flex flex-col items-center justify-center text-center group cursor-pointer min-h-[180px] transition-all"
          >
            <CloudUpload className="w-10 h-10 text-slate-600 group-hover:text-cyan-400 group-hover:scale-110 transition-all mb-4" />
            <h4 className="font-display font-bold text-slate-300 group-hover:text-white">Initialize New Dataset</h4>
            <p className="text-slate-500 text-xs mt-1 max-w-xs">
              Load and pipeline your custom CSV to run instant ML diagnostics and benchmarks.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
