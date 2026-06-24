import { Bell, Settings, Plus, Play, ChevronRight, Check } from 'lucide-react';

interface TopNavProps {
  currentProjectName: string;
  currentPage: string;
  setCurrentPage: (page: string) => void;
  onNewProject: () => void;
  unlockedPages: { [key: string]: boolean };
}

export default function TopNav({ 
  currentProjectName, 
  currentPage, 
  setCurrentPage, 
  onNewProject, 
  unlockedPages 
}: TopNavProps) {
  
  const pipelineSteps = [
    { id: 'upload', label: 'Upload', stepNum: 1 },
    { id: 'quality', label: 'Analyze', stepNum: 2 },
    { id: 'cleaning', label: 'Clean', stepNum: 3 },
    { id: 'training', label: 'Train', stepNum: 4 },
    { id: 'results', label: 'Results', stepNum: 5 },
  ];

  return (
    <header className="w-full flex flex-col md:flex-row justify-between items-center gap-4 mb-6 pt-2 pb-4 border-b border-slate-800">
      {/* Mobile Title & Menu indicator */}
      <div className="md:hidden w-full flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center">
            <span className="font-display font-bold text-white text-sm">DL</span>
          </div>
          <span className="font-display font-bold text-white text-md">DataLens</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs px-2 py-1 bg-slate-900 border border-slate-800 rounded text-slate-300 font-mono text-[9px] uppercase tracking-wider">{currentProjectName}</span>
          <button 
            onClick={onNewProject} 
            className="p-1.5 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 rounded"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Project Status Info Badge */}
      <div className="hidden md:flex items-center gap-3">
        <div className="flex items-center gap-2 px-3.5 py-1.5 bg-slate-900 rounded-full border border-slate-800">
          <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 glow-pulse"></span>
          <span className="text-[11px] font-mono text-slate-300 uppercase tracking-widest">
            Project: {currentProjectName}
          </span>
        </div>
      </div>

      {/* Pipeline Stepper Progression (Middle) */}
      <div className="flex items-center bg-slate-900 px-4 py-1.5 rounded-full border border-slate-800 max-w-full overflow-x-auto custom-scrollbar gap-1">
        {pipelineSteps.map((step, idx) => {
          const isCurrent = currentPage === step.id;
          const isUnlocked = unlockedPages[step.id];
          
          return (
            <div key={step.id} className="flex items-center">
              <button
                disabled={!isUnlocked}
                onClick={() => setCurrentPage(step.id)}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider transition-all cursor-pointer ${
                  isCurrent
                    ? 'bg-cyan-500/10 text-cyan-400 font-semibold border border-cyan-500/20 shadow-[0_0_10px_rgba(34,211,238,0.1)]'
                    : isUnlocked
                      ? 'text-slate-300 hover:text-white hover:bg-slate-800'
                      : 'text-slate-600 cursor-not-allowed'
                }`}
              >
                <div className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold ${
                  isCurrent
                    ? 'bg-cyan-400 text-slate-950'
                    : isUnlocked
                      ? 'bg-slate-800 text-slate-300'
                      : 'border border-slate-800 text-slate-600'
                }`}>
                  {step.stepNum}
                </div>
                <span>{step.label}</span>
              </button>
              {idx < pipelineSteps.length - 1 && (
                <ChevronRight className="w-3 h-3 text-slate-700 mx-0.5" />
              )}
            </div>
          );
        })}
      </div>

      {/* Action triggers (Right) */}
      <div className="hidden md:flex items-center gap-4">
        <button className="p-2 hover:bg-slate-800 text-slate-400 hover:text-white rounded-full transition-colors relative">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></span>
        </button>
        <button className="p-2 hover:bg-slate-800 text-slate-400 hover:text-white rounded-full transition-colors">
          <Settings className="w-5 h-5" />
        </button>
        <button
          onClick={onNewProject}
          className="flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-mono uppercase tracking-wider text-[11px] font-bold rounded-xl shadow-lg shadow-cyan-500/10 active:scale-95 transition-transform cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          New Project
        </button>
      </div>
    </header>
  );
}
