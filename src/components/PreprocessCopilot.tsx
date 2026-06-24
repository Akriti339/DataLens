import { useState, useEffect } from 'react';
import { Sparkles, Brain, CheckSquare, Square, RefreshCw, AlertCircle, HelpCircle } from 'lucide-react';
import { DatasetInfo, CleaningConfig } from '../types';

interface PreprocessCopilotProps {
  activeDataset: DatasetInfo;
  cleaningConfig: CleaningConfig;
  onApplyConfig: (config: CleaningConfig) => void;
}

export default function PreprocessCopilot({ 
  activeDataset, 
  cleaningConfig, 
  onApplyConfig 
}: PreprocessCopilotProps) {
  const [loading, setLoading] = useState(false);
  const [advice, setAdvice] = useState<string>('');
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [selectedRecIds, setSelectedRecIds] = useState<string[]>([]);

  // Reset advice if dataset changes
  useEffect(() => {
    setAdvice('');
    setRecommendations([]);
    setError(null);
  }, [activeDataset.id]);

  const handleFetchAdvice = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/gemini/preprocess", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          datasetName: activeDataset.name,
          schema: activeDataset.schema,
          missingCount: activeDataset.missingCount,
          outlierCount: activeDataset.outlierCount,
          duplicateCount: activeDataset.duplicateCount,
          rows: activeDataset.rows,
          columns: activeDataset.columns,
          datasetType: activeDataset.datasetType || 'tabular'
        })
      });

      if (!response.ok) {
        throw new Error("Failed to communicate with AI Copilot backend server.");
      }

      const data = await response.json();
      setAdvice(data.copilotMarkdown || '');
      setRecommendations(data.recommendations || []);
      
      // Auto-select recommendations that are flagged as checked
      if (data.recommendations) {
        setSelectedRecIds(data.recommendations.filter((r: any) => r.checked).map((r: any) => r.id));
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unknown error occurred while retrieving AI assistance.");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleRec = (id: string) => {
    if (selectedRecIds.includes(id)) {
      setSelectedRecIds(selectedRecIds.filter(r => r !== id));
    } else {
      setSelectedRecIds([...selectedRecIds, id]);
    }
  };

  const handleApplySelected = () => {
    const updatedConfig = { ...cleaningConfig };
    
    recommendations.forEach(rec => {
      if (selectedRecIds.includes(rec.id)) {
        if (rec.action === 'numericImputation') {
          updatedConfig.numericImputation = rec.value || 'median';
        } else if (rec.action === 'removeDuplicates') {
          updatedConfig.removeDuplicates = true;
        } else if (rec.action === 'standardScaling') {
          updatedConfig.standardScaling = true;
        } else if (rec.action === 'smoteEnabled') {
          updatedConfig.smoteEnabled = true;
        }
      }
    });

    onApplyConfig(updatedConfig);
  };

  // Safe and clean local markdown parser rendering standard bullets and bold keywords
  const renderFormattedAdvice = (text: string) => {
    if (!text) return null;

    const lines = text.split('\n');
    return (
      <div className="space-y-3 font-sans text-xs text-slate-300 leading-relaxed">
        {lines.map((line, idx) => {
          let cleanedLine = line.trim();
          
          if (cleanedLine.startsWith('###')) {
            return (
              <h5 key={idx} className="font-display font-bold text-sm text-cyan-400 mt-4 mb-2 flex items-center gap-1.5 border-b border-slate-850 pb-1 uppercase tracking-wider">
                <Brain className="w-4 h-4 text-cyan-400 shrink-0" />
                {cleanedLine.replace('###', '').trim()}
              </h5>
            );
          }
          
          if (cleanedLine.startsWith('-') || cleanedLine.startsWith('*')) {
            const listContent = cleanedLine.substring(1).trim();
            // Match bold sections **text**
            const parts = listContent.split('**');
            return (
              <div key={idx} className="flex items-start gap-2 pl-2">
                <span className="text-cyan-400 shrink-0 mt-1">•</span>
                <span>
                  {parts.map((part, pIdx) => (
                    pIdx % 2 === 1 ? <strong key={pIdx} className="text-white font-semibold">{part}</strong> : part
                  ))}
                </span>
              </div>
            );
          }

          if (cleanedLine === '') {
            return <div key={idx} className="h-2" />;
          }

          // Plain text line
          const parts = cleanedLine.split('**');
          return (
            <p key={idx}>
              {parts.map((part, pIdx) => (
                pIdx % 2 === 1 ? <strong key={pIdx} className="text-white font-semibold">{part}</strong> : part
              ))}
            </p>
          );
        })}
      </div>
    );
  };

  return (
    <div className="glass-card p-6 rounded-2xl border border-slate-800 space-y-5 flex flex-col justify-between">
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-cyan-400 animate-pulse" />
            <h4 className="font-display font-black text-md text-white">Gemini Preprocessing Copilot</h4>
          </div>
          <span className="px-2 py-0.5 bg-cyan-500/10 text-cyan-400 rounded text-[9px] font-bold font-mono uppercase tracking-wider">
            Server API
          </span>
        </div>

        <p className="text-slate-400 text-xs leading-relaxed">
          Get real-time data cleaning recommendations directly from our Google Gemini language model, custom-compiled to address your active columns and profile anomalies.
        </p>

        {error && (
          <div className="p-3 bg-red-500/5 border border-red-500/15 rounded-xl text-xs text-red-400 flex items-start gap-2 font-mono">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="py-12 text-center space-y-4">
            <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin mx-auto" />
            <div className="space-y-1 font-mono text-[10px] text-slate-500 uppercase">
              <p className="animate-pulse">Profiling schema attributes...</p>
              <p className="opacity-60">Consulting Gemini knowledge systems...</p>
            </div>
          </div>
        ) : advice ? (
          <div className="space-y-4">
            <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-900 overflow-y-auto max-h-[300px] custom-scrollbar">
              {renderFormattedAdvice(advice)}
            </div>

            {recommendations.length > 0 && (
              <div className="space-y-2.5">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">
                  Actionable AI Directives
                </span>
                <div className="space-y-2">
                  {recommendations.map((rec) => {
                    const isSelected = selectedRecIds.includes(rec.id);
                    return (
                      <button
                        key={rec.id}
                        onClick={() => handleToggleRec(rec.id)}
                        className={`w-full text-left p-3 rounded-xl border flex items-center gap-3 transition-all cursor-pointer ${
                          isSelected 
                            ? 'bg-cyan-500/5 border-cyan-500/30 text-white' 
                            : 'bg-slate-900/40 border-slate-850 hover:border-slate-700 text-slate-400'
                        }`}
                      >
                        {isSelected ? (
                          <CheckSquare className="w-4 h-4 text-cyan-400 shrink-0" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-600 shrink-0" />
                        )}
                        <span className="text-xs font-mono">{rec.text}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="py-6 text-center">
            <button
              onClick={handleFetchAdvice}
              className="px-5 py-3 bg-slate-900 hover:bg-slate-800 text-cyan-400 hover:text-cyan-300 border border-cyan-500/10 hover:border-cyan-500/30 rounded-xl text-xs font-mono uppercase tracking-widest cursor-pointer font-bold shadow-lg shadow-cyan-500/5 transition-all flex items-center gap-2 mx-auto"
            >
              <Sparkles className="w-4 h-4" />
              Generate AI Preprocessing Blueprint
            </button>
          </div>
        )}
      </div>

      {advice && (
        <div className="pt-4 border-t border-slate-900">
          <button
            onClick={handleApplySelected}
            disabled={selectedRecIds.length === 0}
            className="w-full py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-mono uppercase tracking-wider text-xs font-bold rounded-xl shadow-lg shadow-cyan-500/10 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            Apply Recommended Directives
          </button>
        </div>
      )}
    </div>
  );
}
