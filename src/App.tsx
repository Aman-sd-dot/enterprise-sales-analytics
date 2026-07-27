import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  Database, 
  Zap, 
  Terminal, 
  Users, 
  Map, 
  Activity, 
  CheckCircle2, 
  Layers, 
  RefreshCw
} from 'lucide-react';
import { RawTransaction, DimCustomer, DimProduct, DimDate, DimRegion, FactSales, EtlLogMessage, WarehouseStats, RoadmapTask } from './types/analytics';
import { generateSyntheticRawTransactions } from './services/mockDataGenerator';
import { runEtlPipeline } from './services/etlPipeline';
import { getStoredRoadmap, saveStoredRoadmap } from './services/storage';

import { ExecutiveDashboard } from './components/ExecutiveDashboard';
import { StarSchemaVisualizer } from './components/StarSchemaVisualizer';
import { EtlStudio } from './components/EtlStudio';
import { SqlWorkbench } from './components/SqlWorkbench';
import { CustomerAnalytics } from './components/CustomerAnalytics';
import { RoadmapTracker } from './components/RoadmapTracker';

export function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'schema' | 'etl' | 'sql' | 'customers' | 'roadmap'>('dashboard');

  // Application Data States
  const [rawTransactions, setRawTransactions] = useState<RawTransaction[]>([]);
  const [dimCustomers, setDimCustomers] = useState<DimCustomer[]>([]);
  const [dimProducts, setDimProducts] = useState<DimProduct[]>([]);
  const [dimDates, setDimDates] = useState<DimDate[]>([]);
  const [dimRegions, setDimRegions] = useState<DimRegion[]>([]);
  const [factSales, setFactSales] = useState<FactSales[]>([]);
  const [etlLogs, setEtlLogs] = useState<EtlLogMessage[]>([]);
  const [stats, setStats] = useState<WarehouseStats | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [cleanedCount, setCleanedCount] = useState<number>(0);

  // Roadmap State
  const [roadmapTasks, setRoadmapTasks] = useState<RoadmapTask[]>(getStoredRoadmap());

  // Execute ETL Pipeline
  const executeEtl = async (transactionsToProcess: RawTransaction[]) => {
    setIsProcessing(true);
    const result = await runEtlPipeline(transactionsToProcess, (logs) => {
      setEtlLogs(logs);
    });

    setDimCustomers(result.dimCustomers);
    setDimProducts(result.dimProducts);
    setDimDates(result.dimDates);
    setDimRegions(result.dimRegions);
    setFactSales(result.factSales);
    setStats(result.stats);
    setCleanedCount(result.cleanedRawCount);
    setIsProcessing(false);
  };

  // Initial Data Load
  useEffect(() => {
    const initialRaw = generateSyntheticRawTransactions(300);
    setRawTransactions(initialRaw);
    executeEtl(initialRaw);
  }, []);

  const handleToggleRoadmapTask = (taskId: string) => {
    const updated = roadmapTasks.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t);
    setRoadmapTasks(updated);
    saveStoredRoadmap(updated);
  };

  const completedRoadmapCount = roadmapTasks.filter(t => t.completed).length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      {/* Top Header Bar */}
      <header className="border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-emerald-400 flex items-center justify-center text-white shadow-lg shadow-indigo-600/20 font-black text-lg">
              📊
            </div>
            <div>
              <h1 className="text-base font-black text-white tracking-tight font-sans flex items-center gap-2">
                Enterprise Analytics Platform
                <span className="hidden sm:inline-block text-[10px] bg-indigo-500/20 text-indigo-300 font-mono px-2 py-0.5 rounded-full border border-indigo-500/30">
                  Kimball DW v1.0
                </span>
              </h1>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                End-to-End Sales & Customer Behavior Pipeline Engine
              </p>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="flex items-center gap-3">
            {stats && (
              <div className="hidden md:flex items-center gap-2 bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-800 text-xs font-mono">
                <Activity className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-slate-400">Warehouse:</span>
                <strong className="text-emerald-400">${(stats.totalNetRevenue / 1000).toFixed(0)}k Net Rev</strong>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main App Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 w-full flex flex-col gap-6">
        {/* Navigation Tabs Bar */}
        <nav className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-800/60 no-scrollbar">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'dashboard'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            Executive BI Dashboard
          </button>

          <button
            onClick={() => setActiveTab('schema')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'schema'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Database className="w-4 h-4" />
            Star Schema Warehouse
          </button>

          <button
            onClick={() => setActiveTab('etl')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'etl'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Zap className="w-4 h-4" />
            ETL Pipeline Studio
            {isProcessing && <RefreshCw className="w-3 h-3 animate-spin text-emerald-400" />}
          </button>

          <button
            onClick={() => setActiveTab('sql')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'sql'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Terminal className="w-4 h-4" />
            SQL Workbench
          </button>

          <button
            onClick={() => setActiveTab('customers')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'customers'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Users className="w-4 h-4" />
            Customer & Churn Analytics
          </button>

          <button
            onClick={() => setActiveTab('roadmap')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'roadmap'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Map className="w-4 h-4" />
            8-10 Week Roadmap
            <span className="ml-1 bg-emerald-500/20 text-emerald-300 text-[10px] px-1.5 py-0.2 rounded-full font-mono">
              {completedRoadmapCount}/10
            </span>
          </button>
        </nav>

        {/* Tab Views */}
        <main className="flex-1">
          {activeTab === 'dashboard' && stats && (
            <ExecutiveDashboard
              factSales={factSales}
              dimCustomers={dimCustomers}
              dimProducts={dimProducts}
              dimDates={dimDates}
              dimRegions={dimRegions}
              stats={stats}
            />
          )}

          {activeTab === 'schema' && (
            <StarSchemaVisualizer
              factSales={factSales}
              dimCustomers={dimCustomers}
              dimProducts={dimProducts}
              dimDates={dimDates}
              dimRegions={dimRegions}
            />
          )}

          {activeTab === 'etl' && (
            <EtlStudio
              rawTransactions={rawTransactions}
              setRawTransactions={setRawTransactions}
              etlLogs={etlLogs}
              isProcessing={isProcessing}
              onRunEtl={executeEtl}
              cleanedCount={cleanedCount}
            />
          )}

          {activeTab === 'sql' && (
            <SqlWorkbench
              factSales={factSales}
              dimCustomers={dimCustomers}
              dimProducts={dimProducts}
              dimDates={dimDates}
              dimRegions={dimRegions}
            />
          )}

          {activeTab === 'customers' && (
            <CustomerAnalytics
              dimCustomers={dimCustomers}
            />
          )}

          {activeTab === 'roadmap' && (
            <RoadmapTracker
              tasks={roadmapTasks}
              onToggleTask={handleToggleRoadmapTask}
            />
          )}
        </main>
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-4 text-center text-xs text-slate-500 font-mono">
        Enterprise Sales & Customer Behavior Analytics Platform • Kimball Star Schema Engine • Deep Work Tracker
      </footer>
    </div>
  );
}

export default App;
