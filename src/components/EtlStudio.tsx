import React, { useState } from 'react';
import { Play, RefreshCw, CheckCircle2, Clock, FileText, Sparkles, AlertCircle, ArrowRight, ShieldCheck } from 'lucide-react';
import { RawTransaction, EtlLogMessage } from '../types/analytics';
import { generateSyntheticRawTransactions } from '../services/mockDataGenerator';

interface EtlStudioProps {
  rawTransactions: RawTransaction[];
  setRawTransactions: (txns: RawTransaction[]) => void;
  etlLogs: EtlLogMessage[];
  isProcessing: boolean;
  onRunEtl: (raw: RawTransaction[]) => void;
  cleanedCount: number;
}

export const EtlStudio: React.FC<EtlStudioProps> = ({
  rawTransactions,
  setRawTransactions,
  etlLogs,
  isProcessing,
  onRunEtl,
  cleanedCount
}) => {
  const [dataVolume, setDataVolume] = useState<number>(300);

  const handleGenerateNewData = () => {
    const newData = generateSyntheticRawTransactions(dataVolume);
    setRawTransactions(newData);
    onRunEtl(newData);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Control Bar */}
      <div className="glass-panel p-6 rounded-2xl flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2 font-sans">
            <Sparkles className="w-6 h-6 text-indigo-400" />
            Automated ETL Pipeline Studio
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Simulated Extract, Transform, & Load engine with raw data sanitization, schema validation, and real-time execution logs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {/* Volume Selector */}
          <div className="flex items-center gap-3 bg-slate-900/80 px-4 py-2 rounded-xl border border-slate-800">
            <span className="text-xs text-slate-400 font-mono">Volume:</span>
            <select
              value={dataVolume}
              onChange={(e) => setDataVolume(Number(e.target.value))}
              className="bg-transparent text-xs text-slate-200 font-mono focus:outline-none cursor-pointer"
            >
              <option value={150} className="bg-slate-900">150 Records</option>
              <option value={300} className="bg-slate-900">300 Records</option>
              <option value={500} className="bg-slate-900">500 Records</option>
              <option value={1000} className="bg-slate-900">1000 Records</option>
            </select>
          </div>

          <button
            onClick={handleGenerateNewData}
            disabled={isProcessing}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-all cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isProcessing ? 'animate-spin' : ''}`} />
            Regenerate Raw Payload
          </button>

          <button
            onClick={() => onRunEtl(rawTransactions)}
            disabled={isProcessing}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/30 transition-all cursor-pointer disabled:opacity-50"
          >
            <Play className="w-4 h-4 fill-current" />
            {isProcessing ? 'Executing ETL...' : 'Run Pipeline Now'}
          </button>
        </div>
      </div>

      {/* Live Pipeline Steps Visualizer */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Step 1: Extract */}
        <div className="glass-card p-4 rounded-xl border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Step 1</span>
            <h4 className="text-sm font-bold text-white">Extract Raw Data</h4>
            <p className="text-xs text-slate-400 mt-0.5">{rawTransactions.length} raw events</p>
          </div>
          <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 font-mono text-xs font-bold">
            01
          </div>
        </div>

        {/* Step 2: Clean & Standardize */}
        <div className="glass-card p-4 rounded-xl border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Step 2</span>
            <h4 className="text-sm font-bold text-white">Sanitize & Filter</h4>
            <p className="text-xs text-slate-400 mt-0.5">{cleanedCount} sanitized</p>
          </div>
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-mono text-xs font-bold">
            02
          </div>
        </div>

        {/* Step 3: Transform & Metrics */}
        <div className="glass-card p-4 rounded-xl border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Step 3</span>
            <h4 className="text-sm font-bold text-white">LTV & Churn Engine</h4>
            <p className="text-xs text-slate-400 mt-0.5">RFM Segmentation</p>
          </div>
          <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 font-mono text-xs font-bold">
            03
          </div>
        </div>

        {/* Step 4: Load Star Schema */}
        <div className="glass-card p-4 rounded-xl border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Step 4</span>
            <h4 className="text-sm font-bold text-white">Load Star Schema</h4>
            <p className="text-xs text-slate-400 mt-0.5">fact_sales updated</p>
          </div>
          <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 font-mono text-xs font-bold">
            04
          </div>
        </div>
      </div>

      {/* Main Execution Log Console & Data Sanitization Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pipeline Execution Console */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white font-sans flex items-center gap-2">
                <FileText className="w-5 h-5 text-indigo-400" />
                Pipeline Execution Logs
              </h3>
              <span className="text-xs text-slate-400 font-mono">
                {etlLogs.length} events logged
              </span>
            </div>

            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {etlLogs.map((log) => (
                <div key={log.id} className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs space-y-1.5 font-mono">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 text-[10px]">{log.timestamp}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      log.status === 'success' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                      log.status === 'running' ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 animate-pulse' :
                      'bg-slate-800 text-slate-400'
                    }`}>
                      {log.step} ➔ {log.status.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-slate-200 font-sans text-xs">{log.details}</p>
                  <div className="flex items-center gap-4 text-[10px] text-slate-400 pt-1 border-t border-slate-800/80">
                    <span>Processed: <strong className="text-indigo-300">{log.recordsProcessed}</strong></span>
                    <span>Duration: <strong className="text-emerald-300">{log.executionTimeMs} ms</strong></span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Data Sanitization Inspector (Raw vs Cleaned) */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white font-sans flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                Raw Data Sanitization Inspector
              </h3>
              <span className="text-xs text-emerald-400 font-mono bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                Rule Engine Active
              </span>
            </div>

            <p className="text-xs text-slate-400 mb-4">
              Demonstrating how raw, unstandardized category strings & whitespace are sanitized before loading into the Data Warehouse.
            </p>

            <div className="space-y-3 overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-slate-900 text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="p-2.5">TXN ID</th>
                    <th className="p-2.5">Raw Unsanitized Category</th>
                    <th className="p-2.5">Standardized Warehouse Category</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 bg-slate-950/40">
                  {rawTransactions.slice(0, 7).map((t) => {
                    let cleaned = t.product_category.trim();
                    if (cleaned.toLowerCase().includes('cloud')) cleaned = 'Cloud Infrastructure';
                    else if (cleaned.toLowerCase().includes('analytics')) cleaned = 'Analytics Suite';
                    else if (cleaned.toLowerCase().includes('cyber')) cleaned = 'Cyber Security';
                    else if (cleaned.toLowerCase().includes('developer')) cleaned = 'Developer Tools';
                    else cleaned = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);

                    const isQuirky = t.product_category !== cleaned;

                    return (
                      <tr key={t.transaction_id} className="hover:bg-slate-900/60">
                        <td className="p-2.5 text-indigo-300">{t.transaction_id}</td>
                        <td className="p-2.5 text-amber-400 font-bold">
                          "{t.product_category}"
                          {isQuirky && (
                            <span className="ml-1.5 text-[9px] bg-amber-500/20 text-amber-300 px-1 py-0.5 rounded">
                              sanitized
                            </span>
                          )}
                        </td>
                        <td className="p-2.5 text-emerald-400 font-bold flex items-center gap-1.5">
                          <ArrowRight className="w-3 h-3 text-slate-500 shrink-0" />
                          {cleaned}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
