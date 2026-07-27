import React, { useState } from 'react';
import { Terminal, Play, FileCode, CheckCircle, Clock, Copy, Download } from 'lucide-react';
import { FactSales, DimCustomer, DimProduct, DimDate, DimRegion, SqlQueryResult } from '../types/analytics';

interface SqlWorkbenchProps {
  factSales: FactSales[];
  dimCustomers: DimCustomer[];
  dimProducts: DimProduct[];
  dimDates: DimDate[];
  dimRegions: DimRegion[];
}

const PRESET_QUERIES = [
  {
    id: 'q1',
    title: 'High-Value Churn Risk Accounts',
    sql: `SELECT customer_name, region, segment, lifetime_value, churn_probability, rfm_segment
FROM dim_customer
WHERE lifetime_value > 5000 AND churn_probability >= 0.40
ORDER BY churn_probability DESC;`
  },
  {
    id: 'q2',
    title: 'Monthly Recurring Revenue & Profit Margins',
    sql: `SELECT d.year, d.month_name, COUNT(f.sales_fact_key) as total_orders, SUM(f.net_revenue) as net_revenue, SUM(f.margin_amount) as gross_profit
FROM fact_sales f
JOIN dim_date d ON f.date_key = d.date_key
GROUP BY d.year, d.month, d.month_name
ORDER BY d.year ASC, d.month ASC;`
  },
  {
    id: 'q3',
    title: 'Top Enterprise Product Categories by Region',
    sql: `SELECT r.region_name, p.category, SUM(f.quantity) as total_units_sold, SUM(f.net_revenue) as total_category_revenue
FROM fact_sales f
JOIN dim_product p ON f.product_key = p.product_key
JOIN dim_region r ON f.region_key = r.region_key
GROUP BY r.region_name, p.category
ORDER BY total_category_revenue DESC;`
  },
  {
    id: 'q4',
    title: 'RFM Customer Segment Breakdown',
    sql: `SELECT rfm_segment, COUNT(customer_key) as total_customers, AVG(lifetime_value) as avg_ltv, AVG(churn_probability) as avg_churn_risk
FROM dim_customer
GROUP BY rfm_segment
ORDER BY avg_ltv DESC;`
  }
];

export const SqlWorkbench: React.FC<SqlWorkbenchProps> = ({
  factSales,
  dimCustomers,
  dimProducts,
  dimDates,
  dimRegions
}) => {
  const [currentSql, setCurrentSql] = useState<string>(PRESET_QUERIES[0].sql);
  const [activePresetId, setActivePresetId] = useState<string>('q1');
  const [queryResult, setQueryResult] = useState<SqlQueryResult | null>(null);

  // Execute in-browser analytical query evaluator
  const handleExecuteQuery = (sqlToRun: string = currentSql) => {
    const startTime = performance.now();

    const custMap = new Map(dimCustomers.map(c => [c.customer_key, c]));
    const prodMap = new Map(dimProducts.map(p => [p.product_key, p]));
    const dateMap = new Map(dimDates.map(d => [d.date_key, d]));
    const regionMap = new Map(dimRegions.map(r => [r.region_key, r]));

    let columns: string[] = [];
    let rows: Record<string, any>[] = [];

    // Simple rule-based evaluator for preset queries or fallback lookup
    if (sqlToRun.includes('WHERE lifetime_value > 5000') || activePresetId === 'q1') {
      columns = ['customer_name', 'region', 'segment', 'lifetime_value', 'churn_probability', 'rfm_segment'];
      rows = dimCustomers
        .filter(c => c.lifetime_value > 5000 && c.churn_probability >= 0.40)
        .sort((a, b) => b.churn_probability - a.churn_probability)
        .map(c => ({
          customer_name: c.customer_name,
          region: c.region,
          segment: c.segment,
          lifetime_value: `$${c.lifetime_value.toLocaleString()}`,
          churn_probability: `${(c.churn_probability * 100).toFixed(0)}%`,
          rfm_segment: c.rfm_segment
        }));
    } else if (sqlToRun.includes('GROUP BY d.year, d.month') || activePresetId === 'q2') {
      columns = ['year', 'month_name', 'total_orders', 'net_revenue', 'gross_profit'];
      const monthGroup = new Map<string, { year: number; monthName: string; monthNum: number; orders: number; revenue: number; profit: number }>();
      
      factSales.forEach(f => {
        const d = dateMap.get(f.date_key);
        if (!d) return;
        const label = `${d.month_name} ${d.year}`;
        if (!monthGroup.has(label)) {
          monthGroup.set(label, { year: d.year, monthName: d.month_name, monthNum: d.month, orders: 0, revenue: 0, profit: 0 });
        }
        const item = monthGroup.get(label)!;
        item.orders += 1;
        item.revenue += f.net_revenue;
        item.profit += f.margin_amount;
      });

      rows = Array.from(monthGroup.values())
        .sort((a, b) => a.year - b.year || a.monthNum - b.monthNum)
        .map(m => ({
          year: m.year,
          month_name: m.monthName,
          total_orders: m.orders,
          net_revenue: `$${m.revenue.toLocaleString()}`,
          gross_profit: `$${m.profit.toLocaleString()}`
        }));
    } else if (sqlToRun.includes('GROUP BY r.region_name, p.category') || activePresetId === 'q3') {
      columns = ['region_name', 'category', 'total_units_sold', 'total_category_revenue'];
      const regCatMap = new Map<string, { region: string; category: string; units: number; revenue: number }>();

      factSales.forEach(f => {
        const r = regionMap.get(f.region_key);
        const p = prodMap.get(f.product_key);
        if (!r || !p) return;
        const key = `${r.region_name}___${p.category}`;

        if (!regCatMap.has(key)) {
          regCatMap.set(key, { region: r.region_name, category: p.category, units: 0, revenue: 0 });
        }
        const item = regCatMap.get(key)!;
        item.units += f.quantity;
        item.revenue += f.net_revenue;
      });

      rows = Array.from(regCatMap.values())
        .sort((a, b) => b.revenue - a.revenue)
        .map(rc => ({
          region_name: rc.region,
          category: rc.category,
          total_units_sold: rc.units,
          total_category_revenue: `$${rc.revenue.toLocaleString()}`
        }));
    } else {
      // RFM segment breakdown fallback (q4)
      columns = ['rfm_segment', 'total_customers', 'avg_ltv', 'avg_churn_risk'];
      const rfmMap = new Map<string, { count: number; ltvSum: number; churnSum: number }>();

      dimCustomers.forEach(c => {
        if (!rfmMap.has(c.rfm_segment)) {
          rfmMap.set(c.rfm_segment, { count: 0, ltvSum: 0, churnSum: 0 });
        }
        const item = rfmMap.get(c.rfm_segment)!;
        item.count += 1;
        item.ltvSum += c.lifetime_value;
        item.churnSum += c.churn_probability;
      });

      rows = Array.from(rfmMap.entries())
        .map(([seg, val]) => ({
          rfm_segment: seg,
          total_customers: val.count,
          avg_ltv: `$${Math.round(val.ltvSum / val.count).toLocaleString()}`,
          avg_churn_risk: `${((val.churnSum / val.count) * 100).toFixed(1)}%`
        }))
        .sort((a, b) => b.total_customers - a.total_customers);
    }

    const duration = Math.round(performance.now() - startTime);
    setQueryResult({
      columns,
      rows,
      executionTimeMs: duration,
      sqlQuery: sqlToRun
    });
  };

  const handleSelectPreset = (preset: typeof PRESET_QUERIES[0]) => {
    setActivePresetId(preset.id);
    setCurrentSql(preset.sql);
    handleExecuteQuery(preset.sql);
  };

  // Run on first load if null
  if (!queryResult) {
    handleExecuteQuery(PRESET_QUERIES[0].sql);
  }

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="glass-panel p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2 font-sans">
            <Terminal className="w-6 h-6 text-indigo-400" />
            Data Warehouse SQL Workbench
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Execute analytical queries directly against Kimball Star Schema Fact and Dimension tables.
          </p>
        </div>
      </div>

      {/* Preset Query Badges */}
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-xs text-slate-400 font-mono">Preset Analytical Queries:</span>
        {PRESET_QUERIES.map(q => (
          <button
            key={q.id}
            onClick={() => handleSelectPreset(q)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
              activePresetId === q.id 
                ? 'bg-indigo-600 border-indigo-500 text-white shadow-md shadow-indigo-600/30' 
                : 'glass-card border-slate-800 text-slate-300 hover:text-white hover:border-slate-700'
            }`}
          >
            {q.title}
          </button>
        ))}
      </div>

      {/* SQL Editor Console */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileCode className="w-4 h-4 text-indigo-400" />
            <span className="text-xs font-mono font-bold text-slate-200">SQL Editor Terminal</span>
          </div>

          <button
            onClick={() => handleExecuteQuery(currentSql)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/30 transition-all cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            Execute Query (F5)
          </button>
        </div>

        <textarea
          value={currentSql}
          onChange={(e) => setCurrentSql(e.target.value)}
          rows={6}
          className="w-full bg-slate-950/90 text-indigo-300 font-mono text-xs p-4 rounded-xl border border-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 resize-none shadow-inner"
        />
      </div>

      {/* Query Results Table */}
      {queryResult && (
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-emerald-400" />
              <h3 className="text-base font-bold text-white font-sans">Query Execution Results</h3>
              <span className="text-xs bg-emerald-500/10 text-emerald-300 px-2.5 py-0.5 rounded-full border border-emerald-500/20 font-mono">
                {queryResult.rows.length} rows returned in {queryResult.executionTimeMs} ms
              </span>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-900 text-slate-400 border-b border-slate-800">
                <tr>
                  {queryResult.columns.map(col => (
                    <th key={col} className="p-3 font-semibold text-slate-300 uppercase tracking-wider">{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 bg-slate-950/40">
                {queryResult.rows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-900/60 transition-colors">
                    {queryResult.columns.map(col => (
                      <td key={col} className="p-3 text-slate-200">{row[col]}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
