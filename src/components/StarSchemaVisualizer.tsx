import React, { useState } from 'react';
import { Database, Table, Key, Link2, Info, Eye, CheckCircle2 } from 'lucide-react';
import { FactSales, DimCustomer, DimProduct, DimDate, DimRegion } from '../types/analytics';

interface StarSchemaVisualizerProps {
  factSales: FactSales[];
  dimCustomers: DimCustomer[];
  dimProducts: DimProduct[];
  dimDates: DimDate[];
  dimRegions: DimRegion[];
}

export const StarSchemaVisualizer: React.FC<StarSchemaVisualizerProps> = ({
  factSales,
  dimCustomers,
  dimProducts,
  dimDates,
  dimRegions
}) => {
  const [selectedTable, setSelectedTable] = useState<'fact_sales' | 'dim_customer' | 'dim_product' | 'dim_date' | 'dim_region'>('fact_sales');

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="glass-panel p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2 font-sans">
            <Database className="w-6 h-6 text-indigo-400" />
            Kimball Star Schema Data Warehouse Visualizer
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Dimensional Model showing Fact and Dimension table relationships, surrogate keys, and live sample records.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-indigo-500/10 border border-indigo-500/30 px-3.5 py-2 rounded-xl text-xs text-indigo-300 font-mono flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            5 Warehouse Tables Active
          </div>
        </div>
      </div>

      {/* Interactive ER Diagram Canvas */}
      <div className="glass-panel p-8 rounded-2xl border border-slate-800 relative overflow-hidden bg-slate-950/60">
        <div className="absolute top-4 right-4 text-xs font-mono text-slate-500 bg-slate-900/80 px-3 py-1 rounded-lg border border-slate-800">
          Dimensional Architecture: Star Schema
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center relative z-10">
          {/* Left Dimensions */}
          <div className="space-y-6">
            {/* Dim Customer */}
            <div 
              onClick={() => setSelectedTable('dim_customer')}
              className={`p-4 rounded-xl border cursor-pointer transition-all ${
                selectedTable === 'dim_customer' 
                  ? 'bg-indigo-950/60 border-indigo-500 ring-2 ring-indigo-500/20 shadow-lg' 
                  : 'glass-card border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                  <Table className="w-3.5 h-3.5" /> dim_customer
                </span>
                <span className="text-[10px] bg-emerald-500/10 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-500/20 font-mono">
                  {dimCustomers.length} rows
                </span>
              </div>
              <div className="space-y-1 text-[11px] font-mono text-slate-400">
                <div className="text-indigo-400 font-semibold flex items-center gap-1">
                  <Key className="w-3 h-3 text-amber-400" /> PK: customer_key (INT)
                </div>
                <div>customer_id (VARCHAR)</div>
                <div>lifetime_value (DECIMAL)</div>
                <div>churn_probability (FLOAT)</div>
                <div>rfm_segment (VARCHAR)</div>
              </div>
            </div>

            {/* Dim Product */}
            <div 
              onClick={() => setSelectedTable('dim_product')}
              className={`p-4 rounded-xl border cursor-pointer transition-all ${
                selectedTable === 'dim_product' 
                  ? 'bg-indigo-950/60 border-indigo-500 ring-2 ring-indigo-500/20 shadow-lg' 
                  : 'glass-card border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-xs font-bold text-purple-400 flex items-center gap-1.5">
                  <Table className="w-3.5 h-3.5" /> dim_product
                </span>
                <span className="text-[10px] bg-purple-500/10 text-purple-300 px-2 py-0.5 rounded-full border border-purple-500/20 font-mono">
                  {dimProducts.length} rows
                </span>
              </div>
              <div className="space-y-1 text-[11px] font-mono text-slate-400">
                <div className="text-indigo-400 font-semibold flex items-center gap-1">
                  <Key className="w-3 h-3 text-amber-400" /> PK: product_key (INT)
                </div>
                <div>product_id (VARCHAR)</div>
                <div>product_name (VARCHAR)</div>
                <div>category (VARCHAR)</div>
                <div>unit_price (DECIMAL)</div>
              </div>
            </div>
          </div>

          {/* Central Fact Table */}
          <div className="relative">
            <div 
              onClick={() => setSelectedTable('fact_sales')}
              className={`p-6 rounded-2xl border cursor-pointer transition-all ${
                selectedTable === 'fact_sales' 
                  ? 'bg-indigo-900/40 border-indigo-400 ring-4 ring-indigo-500/20 shadow-2xl shadow-indigo-500/10' 
                  : 'glass-panel border-indigo-500/30 hover:border-indigo-500/60'
              }`}
            >
              <div className="flex items-center justify-between mb-3 border-b border-indigo-500/20 pb-2">
                <div className="flex items-center gap-2">
                  <Database className="w-5 h-5 text-indigo-400 animate-pulse" />
                  <span className="font-mono text-sm font-extrabold text-indigo-200">
                    fact_sales
                  </span>
                </div>
                <span className="text-xs bg-indigo-500/20 text-indigo-300 font-mono px-2.5 py-0.5 rounded-full border border-indigo-500/30">
                  {factSales.length} facts
                </span>
              </div>

              <div className="space-y-2 text-xs font-mono">
                <div className="text-amber-400 font-bold flex items-center gap-1.5 bg-amber-500/10 px-2 py-1 rounded-lg">
                  <Key className="w-3.5 h-3.5" /> PK: sales_fact_key
                </div>
                <div className="text-slate-300 pl-2 space-y-1">
                  <div className="flex items-center gap-1.5 text-indigo-300">
                    <Link2 className="w-3 h-3" /> FK: customer_key ➔ dim_customer
                  </div>
                  <div className="flex items-center gap-1.5 text-purple-300">
                    <Link2 className="w-3 h-3" /> FK: product_key ➔ dim_product
                  </div>
                  <div className="flex items-center gap-1.5 text-cyan-300">
                    <Link2 className="w-3 h-3" /> FK: date_key ➔ dim_date
                  </div>
                  <div className="flex items-center gap-1.5 text-amber-300">
                    <Link2 className="w-3 h-3" /> FK: region_key ➔ dim_region
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-800 text-slate-400 space-y-1 pl-2">
                  <div className="text-emerald-400 font-semibold">quantity (INT)</div>
                  <div className="text-emerald-400 font-semibold">gross_revenue (DECIMAL)</div>
                  <div className="text-emerald-400 font-semibold">net_revenue (DECIMAL)</div>
                  <div className="text-emerald-400 font-semibold">margin_amount (DECIMAL)</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Dimensions */}
          <div className="space-y-6">
            {/* Dim Date */}
            <div 
              onClick={() => setSelectedTable('dim_date')}
              className={`p-4 rounded-xl border cursor-pointer transition-all ${
                selectedTable === 'dim_date' 
                  ? 'bg-indigo-950/60 border-indigo-500 ring-2 ring-indigo-500/20 shadow-lg' 
                  : 'glass-card border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-xs font-bold text-cyan-400 flex items-center gap-1.5">
                  <Table className="w-3.5 h-3.5" /> dim_date
                </span>
                <span className="text-[10px] bg-cyan-500/10 text-cyan-300 px-2 py-0.5 rounded-full border border-cyan-500/20 font-mono">
                  {dimDates.length} rows
                </span>
              </div>
              <div className="space-y-1 text-[11px] font-mono text-slate-400">
                <div className="text-indigo-400 font-semibold flex items-center gap-1">
                  <Key className="w-3 h-3 text-amber-400" /> PK: date_key (YYYYMMDD)
                </div>
                <div>full_date (DATE)</div>
                <div>year, quarter, month</div>
                <div>month_name, day_of_week</div>
                <div>is_weekend (BOOLEAN)</div>
              </div>
            </div>

            {/* Dim Region */}
            <div 
              onClick={() => setSelectedTable('dim_region')}
              className={`p-4 rounded-xl border cursor-pointer transition-all ${
                selectedTable === 'dim_region' 
                  ? 'bg-indigo-950/60 border-indigo-500 ring-2 ring-indigo-500/20 shadow-lg' 
                  : 'glass-card border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-xs font-bold text-amber-400 flex items-center gap-1.5">
                  <Table className="w-3.5 h-3.5" /> dim_region
                </span>
                <span className="text-[10px] bg-amber-500/10 text-amber-300 px-2 py-0.5 rounded-full border border-amber-500/20 font-mono">
                  {dimRegions.length} rows
                </span>
              </div>
              <div className="space-y-1 text-[11px] font-mono text-slate-400">
                <div className="text-indigo-400 font-semibold flex items-center gap-1">
                  <Key className="w-3 h-3 text-amber-400" /> PK: region_key (INT)
                </div>
                <div>region_name (VARCHAR)</div>
                <div>country (VARCHAR)</div>
                <div>target_quarterly_revenue (DECIMAL)</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Live Table Data Inspector */}
      <div className="glass-panel p-6 rounded-2xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Eye className="w-5 h-5 text-indigo-400" />
            <h3 className="text-lg font-bold text-white font-sans">
              Live Data Inspector: <span className="text-indigo-400 font-mono">{selectedTable}</span>
            </h3>
          </div>
          <span className="text-xs text-slate-400 font-mono">
            Showing top 8 sample rows
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-800">
          {selectedTable === 'fact_sales' && (
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-900 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="p-3">sales_fact_key</th>
                  <th className="p-3">customer_key</th>
                  <th className="p-3">product_key</th>
                  <th className="p-3">date_key</th>
                  <th className="p-3">region_key</th>
                  <th className="p-3 text-right">quantity</th>
                  <th className="p-3 text-right">gross_revenue</th>
                  <th className="p-3 text-right">net_revenue</th>
                  <th className="p-3 text-right">margin_amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 bg-slate-950/40">
                {factSales.slice(0, 8).map(f => (
                  <tr key={f.sales_fact_key} className="hover:bg-slate-900/60">
                    <td className="p-3 text-amber-400 font-bold">{f.sales_fact_key}</td>
                    <td className="p-3 text-indigo-300">{f.customer_key}</td>
                    <td className="p-3 text-purple-300">{f.product_key}</td>
                    <td className="p-3 text-cyan-300">{f.date_key}</td>
                    <td className="p-3 text-amber-300">{f.region_key}</td>
                    <td className="p-3 text-right text-slate-200">{f.quantity}</td>
                    <td className="p-3 text-right text-slate-400">${f.gross_revenue.toLocaleString()}</td>
                    <td className="p-3 text-right text-emerald-400 font-bold">${f.net_revenue.toLocaleString()}</td>
                    <td className="p-3 text-right text-indigo-400">${f.margin_amount.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {selectedTable === 'dim_customer' && (
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-900 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="p-3">customer_key</th>
                  <th className="p-3">customer_id</th>
                  <th className="p-3">customer_name</th>
                  <th className="p-3">region</th>
                  <th className="p-3">segment</th>
                  <th className="p-3 text-right">lifetime_value</th>
                  <th className="p-3 text-right">churn_probability</th>
                  <th className="p-3">rfm_segment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 bg-slate-950/40">
                {dimCustomers.slice(0, 8).map(c => (
                  <tr key={c.customer_key} className="hover:bg-slate-900/60">
                    <td className="p-3 text-amber-400 font-bold">{c.customer_key}</td>
                    <td className="p-3 text-indigo-300">{c.customer_id}</td>
                    <td className="p-3 text-slate-100 font-sans font-medium">{c.customer_name}</td>
                    <td className="p-3 text-slate-400">{c.region}</td>
                    <td className="p-3 text-slate-300">{c.segment}</td>
                    <td className="p-3 text-right text-emerald-400 font-bold">${c.lifetime_value.toLocaleString()}</td>
                    <td className="p-3 text-right text-amber-400 font-bold">{(c.churn_probability * 100).toFixed(0)}%</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-[10px] border border-indigo-500/30">
                        {c.rfm_segment}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {selectedTable === 'dim_product' && (
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-900 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="p-3">product_key</th>
                  <th className="p-3">product_id</th>
                  <th className="p-3">product_name</th>
                  <th className="p-3">category</th>
                  <th className="p-3 text-right">unit_price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 bg-slate-950/40">
                {dimProducts.slice(0, 8).map(p => (
                  <tr key={p.product_key} className="hover:bg-slate-900/60">
                    <td className="p-3 text-amber-400 font-bold">{p.product_key}</td>
                    <td className="p-3 text-purple-300">{p.product_id}</td>
                    <td className="p-3 text-slate-100 font-sans font-medium">{p.product_name}</td>
                    <td className="p-3 text-indigo-300">{p.category}</td>
                    <td className="p-3 text-right text-emerald-400 font-bold">${p.unit_price.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {selectedTable === 'dim_date' && (
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-900 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="p-3">date_key</th>
                  <th className="p-3">full_date</th>
                  <th className="p-3">year</th>
                  <th className="p-3">quarter</th>
                  <th className="p-3">month_name</th>
                  <th className="p-3">day_of_week</th>
                  <th className="p-3">is_weekend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 bg-slate-950/40">
                {dimDates.slice(0, 8).map(d => (
                  <tr key={d.date_key} className="hover:bg-slate-900/60">
                    <td className="p-3 text-amber-400 font-bold">{d.date_key}</td>
                    <td className="p-3 text-cyan-300">{d.full_date}</td>
                    <td className="p-3 text-slate-300">{d.year}</td>
                    <td className="p-3 text-slate-400">Q{d.quarter}</td>
                    <td className="p-3 text-slate-200">{d.month_name}</td>
                    <td className="p-3 text-slate-300">{d.day_of_week}</td>
                    <td className="p-3 text-slate-400">{d.is_weekend ? 'TRUE' : 'FALSE'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {selectedTable === 'dim_region' && (
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-900 text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="p-3">region_key</th>
                  <th className="p-3">region_name</th>
                  <th className="p-3">country</th>
                  <th className="p-3 text-right">target_quarterly_revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 bg-slate-950/40">
                {dimRegions.map(r => (
                  <tr key={r.region_key} className="hover:bg-slate-900/60">
                    <td className="p-3 text-amber-400 font-bold">{r.region_key}</td>
                    <td className="p-3 text-amber-300 font-bold">{r.region_name}</td>
                    <td className="p-3 text-slate-300">{r.country}</td>
                    <td className="p-3 text-right text-emerald-400 font-bold">${r.target_quarterly_revenue.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
