import { useState } from 'react';
import { 
  History, 
  Trash2, 
  FolderOpen, 
  Sparkles, 
  CheckCircle2, 
  Settings, 
  TableProperties,
  ArrowRight
} from 'lucide-react';
import { Project } from '../types';

interface HistoryViewProps {
  projects: Project[];
  onLoadProject: (project: Project) => void;
  onDeleteProject: (id: string) => void;
}

export default function HistoryView({ projects, onLoadProject, onDeleteProject }: HistoryViewProps) {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="font-display font-black text-2xl text-white">Sandbox Project History</h2>
        <p className="text-slate-500 text-xs font-mono mt-1 uppercase tracking-wider">Historical records & pipeline configurations</p>
      </div>

      <div className="space-y-4">
        {projects.length === 0 ? (
          <div className="glass-card rounded-3xl p-12 text-center space-y-4">
            <History className="w-12 h-12 text-slate-500 mx-auto" />
            <h4 className="font-display font-bold text-lg text-white">No Saved Projects</h4>
            <p className="text-slate-400 text-xs max-w-sm mx-auto">
              You haven't initialized or evaluated any sandbox models yet. Upload a CSV to get started!
            </p>
          </div>
        ) : (
          projects.map((proj) => (
            <div 
              key={proj.id}
              className="glass-card p-6 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 hover:border-cyan-500/30 transition-all border-l-4 border-cyan-400"
            >
              {/* Project Title & info */}
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-3">
                  <h4 className="font-display font-bold text-lg text-white">{proj.name}</h4>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-mono uppercase tracking-wider border ${
                    proj.status === 'Evaluated'
                      ? 'bg-green-500/10 border border-green-500/20 text-green-400'
                      : 'bg-cyan-500/10 border border-cyan-500/20 text-cyan-400'
                  }`}>
                    {proj.status}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 font-mono">
                  <span className="flex items-center gap-1">
                    <TableProperties className="w-3.5 h-3.5 text-slate-600" />
                    Dataset: {proj.datasetName}
                  </span>
                  <span>•</span>
                  <span>Modified: {proj.lastModified}</span>
                  {proj.dataset && (
                    <>
                      <span>•</span>
                      <span>Rows: {proj.dataset.rows.toLocaleString()}</span>
                    </>
                  )}
                </div>
              </div>

              {/* Stats metric bar */}
              <div className="w-full md:w-48 space-y-2 shrink-0">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-500">Data Quality Score</span>
                  <span className="text-cyan-400 font-bold">{proj.qualityScore}%</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-cyan-400 to-blue-500 h-1.5 rounded-full" 
                    style={{ width: `${proj.qualityScore}%` }}
                  ></div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3 w-full md:w-auto">
                <button
                  onClick={() => onDeleteProject(proj.id)}
                  className="p-2.5 bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 text-red-400 rounded-xl transition-colors cursor-pointer"
                  title="Delete Project Record"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onLoadProject(proj)}
                  className="flex-1 md:flex-none flex items-center justify-center gap-1.5 px-5 py-2.5 bg-cyan-500/10 border border-cyan-500/20 hover:bg-cyan-500/20 text-cyan-400 font-mono uppercase tracking-wider text-[10px] font-bold rounded-xl shadow-lg transition-all cursor-pointer whitespace-nowrap"
                >
                  <FolderOpen className="w-4 h-4" />
                  Load Project
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
