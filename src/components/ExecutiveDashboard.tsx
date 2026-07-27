import React, { useState, useMemo } from 'react';
import {
  DollarSign,
  TrendingUp,
  Users,
  UserMinus,
  ShoppingBag,
  Globe,
  Filter,
  Calendar,
  Layers,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { FactSales, DimCustomer, DimProduct, DimDate, DimRegion, WarehouseStats } from '../types/analytics';

interface ExecutiveDashboardProps {
  factSales: FactSales[];
  dimCustomers: DimCustomer[];
  dimProducts: DimProduct[];
  dimDates: DimDate[];
  dimRegions: DimRegion[];
  stats: WarehouseStats;
}

const CATEGORY_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4'];

export const ExecutiveDashboard: React.FC<ExecutiveDashboardProps> = ({
  factSales,
  dimCustomers,
  dimProducts,
  dimDates,
  dimRegions,
  stats
}) => {
  const [selectedRegion, setSelectedRegion] = useState<string>('All');
  const [selectedSegment, setSelectedSegment] = useState<string>('All');

  // Lookups for quick join rendering
  const custMap = useMemo(() => new Map(dimCustomers.map(c => [c.customer_key, c])), [dimCustomers]);
  const prodMap = useMemo(() => new Map(dimProducts.map(p => [p.product_key, p])), [dimProducts]);
  const dateMap = useMemo(() => new Map(dimDates.map(d => [d.date_key, d])), [dimDates]);
  const regionMap = useMemo(() => new Map(dimRegions.map(r => [r.region_key, r])), [dimRegions]);

  // Filtered facts
  const filteredFacts = useMemo(() => {
    return factSales.filter(f => {
      const cust = custMap.get(f.customer_key);
      const reg = regionMap.get(f.region_key);

      if (selectedRegion !== 'All' && reg?.region_name !== selectedRegion) return false;
      if (selectedSegment !== 'All' && cust?.segment !== selectedSegment) return false;
      return true;
    });
  }, [factSales, custMap, regionMap, selectedRegion, selectedSegment]);

  // Calculate filtered KPIs
  const filteredMetrics = useMemo(() => {
    const netRev = filteredFacts.reduce((acc, f) => acc + f.net_revenue, 0);
    const completed = filteredFacts.filter(f => f.net_revenue > 0);
    const aov = completed.length > 0 ? Math.round(netRev / completed.length) : 0;

    // Filtered Customers
    const matchingCustKeys = new Set(filteredFacts.map(f => f.customer_key));
    const matchedCusts = dimCustomers.filter(c => matchingCustKeys.has(c.customer_key));
    const avgLtv = matchedCusts.length > 0
      ? Math.round(matchedCusts.reduce((a, c) => a + c.lifetime_value, 0) / matchedCusts.length)
      : stats.avgLtv;

    const churnRate = matchedCusts.length > 0
      ? Number((matchedCusts.reduce((a, c) => a + c.churn_probability, 0) / matchedCusts.length).toFixed(2))
      : stats.overallChurnRate;

    return { netRev, aov, avgLtv, churnRate, activeCustomers: matchedCusts.length };
  }, [filteredFacts, dimCustomers, stats]);

  // Monthly Revenue Trend Data
  const monthlyTrendData = useMemo(() => {
    const monthGroup = new Map<string, { monthName: string; key: number; revenue: number; margin: number }>();

    filteredFacts.forEach(f => {
      const d = dateMap.get(f.date_key);
      if (!d) return;
      const key = d.year * 100 + d.month;
      const label = `${d.month_name} ${d.year}`;

      if (!monthGroup.has(label)) {
        monthGroup.set(label, { monthName: label, key, revenue: 0, margin: 0 });
      }
      const item = monthGroup.get(label)!;
      item.revenue += f.net_revenue;
      item.margin += f.margin_amount;
    });

    return Array.from(monthGroup.values()).sort((a, b) => a.key - b.key);
  }, [filteredFacts, dateMap]);

  // Category Distribution
  const categoryData = useMemo(() => {
    const catMap = new Map<string, number>();
    filteredFacts.forEach(f => {
      const p = prodMap.get(f.product_key);
      if (!p) return;
      catMap.set(p.category, (catMap.get(p.category) || 0) + f.net_revenue);
    });

    return Array.from(catMap.entries()).map(([name, value]) => ({ name, value }));
  }, [filteredFacts, prodMap]);

  // Regional Performance vs Target
  const regionalPerformanceData = useMemo(() => {
    return dimRegions.map(r => {
      const regFacts = factSales.filter(f => f.region_key === r.region_key);
      const actual = regFacts.reduce((acc, f) => acc + f.net_revenue, 0);
      return {
        region: r.region_name,
        Actual: actual,
        Target: r.target_quarterly_revenue
      };
    });
  }, [dimRegions, factSales]);

  // Top Products Table
  const topProducts = useMemo(() => {
    const pStats = new Map<number, { product: DimProduct; units: number; revenue: number }>();
    filteredFacts.forEach(f => {
      const p = prodMap.get(f.product_key);
      if (!p) return;
      if (!pStats.has(p.product_key)) {
        pStats.set(p.product_key, { product: p, units: 0, revenue: 0 });
      }
      const item = pStats.get(p.product_key)!;
      item.units += f.quantity;
      item.revenue += f.net_revenue;
    });

    return Array.from(pStats.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  }, [filteredFacts, prodMap]);

  return (
    <div className="space-y-6">
      {/* Top Controls & Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 glass-panel p-5 rounded-2xl">
        <div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2 font-sans">
            Executive BI Analytics Dashboard
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-mono border border-emerald-500/30">
              Live Data Warehouse
            </span>
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Real-time KPIs, sales trends, and customer metrics extracted from Kimball Star Schema Data Warehouse.
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-slate-900/80 px-3 py-1.5 rounded-xl border border-slate-800">
            <Globe className="w-4 h-4 text-indigo-400" />
            <select
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              className="bg-transparent text-xs text-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="All" className="bg-slate-900">All Regions</option>
              {dimRegions.map(r => (
                <option key={r.region_key} value={r.region_name} className="bg-slate-900">{r.region_name}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 bg-slate-900/80 px-3 py-1.5 rounded-xl border border-slate-800">
            <Layers className="w-4 h-4 text-indigo-400" />
            <select
              value={selectedSegment}
              onChange={(e) => setSelectedSegment(e.target.value)}
              className="bg-transparent text-xs text-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="All" className="bg-slate-900">All Customer Segments</option>
              <option value="Enterprise" className="bg-slate-900">Enterprise</option>
              <option value="SMB" className="bg-slate-900">SMB</option>
              <option value="Consumer" className="bg-slate-900">Consumer</option>
            </select>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Total Net Revenue */}
        <div className="glass-card p-5 rounded-2xl relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Net Revenue</span>
            <div className="w-9 h-9 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-white font-mono">
              ${filteredMetrics.netRev.toLocaleString()}
            </span>
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>+14.2% vs prev quarter</span>
          </div>
        </div>

        {/* Card 2: Average Order Value */}
        <div className="glass-card p-5 rounded-2xl relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Average Order Value</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 border border-emerald-500/20">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-white font-mono">
              ${filteredMetrics.aov.toLocaleString()}
            </span>
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>+8.6% basket size increase</span>
          </div>
        </div>

        {/* Card 3: Avg Customer LTV */}
        <div className="glass-card p-5 rounded-2xl relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Avg Customer LTV</span>
            <div className="w-9 h-9 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400 border border-purple-500/20">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-white font-mono">
              ${filteredMetrics.avgLtv.toLocaleString()}
            </span>
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs text-purple-400 font-medium">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>Across {filteredMetrics.activeCustomers} accounts</span>
          </div>
        </div>

        {/* Card 4: Overall Churn Risk Rate */}
        <div className="glass-card p-5 rounded-2xl relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Predicted Churn Rate</span>
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400 border border-amber-500/20">
              <UserMinus className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-white font-mono">
              {(filteredMetrics.churnRate * 100).toFixed(1)}%
            </span>
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs text-amber-400 font-medium">
            <ArrowDownRight className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-emerald-400">-2.1% lower than industry avg</span>
          </div>
        </div>
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Trend Chart */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-white font-sans">Monthly Revenue & Gross Margin Trend</h3>
              <p className="text-xs text-slate-400">Net revenue vs gross profit margin aggregated over time</p>
            </div>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyTrendData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorMargin" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="monthName" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} tickFormatter={(v) => `$${v / 1000}k`} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff' }}
                  formatter={(val: any) => [`$${Number(val).toLocaleString()}`, '']}
                />
                <Area type="monotone" dataKey="revenue" name="Net Revenue" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRev)" />
                <Area type="monotone" dataKey="margin" name="Gross Margin" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorMargin)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Product Category Distribution */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-white font-sans">Product Category Distribution</h3>
            <p className="text-xs text-slate-400">Revenue split across standardized categories</p>
          </div>
          <div className="h-64 w-full my-auto">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#e1e4eaff', borderColor: '#334155', borderRadius: '12px' }}
                  formatter={(val: any) => [`$${Number(val).toLocaleString()}`, 'Revenue']}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800">
            {categoryData.map((c, i) => (
              <div key={c.name} className="flex items-center gap-2 text-xs">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: CATEGORY_COLORS[i % CATEGORY_COLORS.length] }}></span>
                <span className="text-slate-300 truncate">{c.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Secondary Row: Regional Performance & Top Selling Products Table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Regional Performance vs Target */}
        <div className="glass-panel p-6 rounded-2xl">
          <div className="mb-5">
            <h3 className="text-lg font-bold text-white font-sans">Regional Performance vs Quarterly Target</h3>
            <p className="text-xs text-slate-400">Comparing actual net revenue against regional targets</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={regionalPerformanceData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="region" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} tickFormatter={(v) => `$${v / 1000}k`} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
                  formatter={(val: any) => [`$${Number(val).toLocaleString()}`, '']}
                />
                <Bar dataKey="Actual" fill="#6366f1" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Target" fill="#334155" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Selling Products Table */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white font-sans">Top Performing Enterprise Products</h3>
              <span className="text-xs text-indigo-400 font-mono">By Net Revenue</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-slate-400 border-b border-slate-800">
                    <th className="pb-3 font-semibold">Product Name</th>
                    <th className="pb-3 font-semibold">Category</th>
                    <th className="pb-3 font-semibold text-right">Units</th>
                    <th className="pb-3 font-semibold text-right">Total Net Rev</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {topProducts.map(({ product, units, revenue }) => (
                    <tr key={product.product_id} className="hover:bg-slate-900/40 transition-colors">
                      <td className="py-3 font-medium text-slate-100 flex items-center gap-2">
                        <ShoppingBag className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                        {product.product_name}
                      </td>
                      <td className="py-3 text-slate-400">
                        <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[10px]">
                          {product.category}
                        </span>
                      </td>
                      <td className="py-3 text-right font-mono text-slate-300">{units}</td>
                      <td className="py-3 text-right font-mono font-bold text-indigo-400">${revenue.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
