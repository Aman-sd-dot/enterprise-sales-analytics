import React, { useState } from 'react';
import { Users, AlertTriangle, ShieldCheck, Heart, UserX, Clock, Award } from 'lucide-react';
import { DimCustomer } from '../types/analytics';

interface CustomerAnalyticsProps {
  dimCustomers: DimCustomer[];
}

export const CustomerAnalytics: React.FC<CustomerAnalyticsProps> = ({ dimCustomers }) => {
  const [selectedRfm, setSelectedRfm] = useState<string>('All');

  // RFM Counts
  const rfmCounts = {
    Champions: dimCustomers.filter(c => c.rfm_segment === 'Champions').length,
    Loyal: dimCustomers.filter(c => c.rfm_segment === 'Loyal Customers').length,
    AtRisk: dimCustomers.filter(c => c.rfm_segment === 'At Risk').length,
    NeedAttention: dimCustomers.filter(c => c.rfm_segment === 'Need Attention').length,
    Hibernating: dimCustomers.filter(c => c.rfm_segment === 'Hibernating').length,
  };

  const filteredCustomers = dimCustomers.filter(c => {
    if (selectedRfm === 'All') return true;
    return c.rfm_segment === selectedRfm;
  });

  const highRiskCustomers = dimCustomers
    .filter(c => c.churn_probability >= 0.40)
    .sort((a, b) => b.churn_probability - a.churn_probability);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="glass-panel p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2 font-sans">
            <Users className="w-6 h-6 text-indigo-400" />
            Customer Behavior & Churn Intelligence
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Recency, Frequency, & Monetary (RFM) segmentation matrix, Lifetime Value (LTV) distribution, and churn risk monitoring.
          </p>
        </div>
      </div>

      {/* RFM Segment Matrix Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Champions */}
        <div
          onClick={() => setSelectedRfm(selectedRfm === 'Champions' ? 'All' : 'Champions')}
          className={`glass-card p-4 rounded-xl border cursor-pointer transition-all ${selectedRfm === 'Champions' ? 'border-emerald-500 bg-emerald-950/30' : 'border-slate-800'
            }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
              <Award className="w-3.5 h-3.5" /> Champions
            </span>
            <span className="text-xs font-mono font-bold text-slate-200">{rfmCounts.Champions}</span>
          </div>
          <p className="text-[15px] text-slate-400 mt-2">Highest spend & recent buyers</p>
        </div>

        {/* Loyal Customers */}
        <div
          onClick={() => setSelectedRfm(selectedRfm === 'Loyal Customers' ? 'All' : 'Loyal Customers')}
          className={`glass-card p-4 rounded-xl border cursor-pointer transition-all ${selectedRfm === 'Loyal Customers' ? 'border-indigo-500 bg-indigo-950/30' : 'border-slate-800'
            }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-indigo-400 flex items-center gap-1">
              <Heart className="w-3.5 h-3.5" /> Loyal Accounts
            </span>
            <span className="text-xs font-mono font-bold text-slate-200">{rfmCounts.Loyal}</span>
          </div>
          <p className="text-[15px] text-slate-400 mt-2">Consistent repeat order frequency</p>
        </div>

        {/* Need Attention */}
        <div
          onClick={() => setSelectedRfm(selectedRfm === 'Need Attention' ? 'All' : 'Need Attention')}
          className={`glass-card p-4 rounded-xl border cursor-pointer transition-all ${selectedRfm === 'Need Attention' ? 'border-amber-500 bg-amber-950/30' : 'border-slate-800'
            }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-400 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> Need Attention
            </span>
            <span className="text-xs font-mono font-bold text-slate-200">{rfmCounts.NeedAttention}</span>
          </div>
          <p className="text-[15px] text-slate-400 mt-2">Above average spend, order gap widening</p>
        </div>

        {/* At Risk */}
        <div
          onClick={() => setSelectedRfm(selectedRfm === 'At Risk' ? 'All' : 'At Risk')}
          className={`glass-card p-4 rounded-xl border cursor-pointer transition-all ${selectedRfm === 'At Risk' ? 'border-rose-500 bg-rose-950/30' : 'border-slate-800'
            }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-rose-400 flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5" /> At Risk
            </span>
            <span className="text-xs font-mono font-bold text-slate-200">{rfmCounts.AtRisk}</span>
          </div>
          <p className="text-[15px] text-slate-400 mt-2">High past spend, no recent orders</p>
        </div>

        {/* Hibernating */}
        <div
          onClick={() => setSelectedRfm(selectedRfm === 'Hibernating' ? 'All' : 'Hibernating')}
          className={`glass-card p-4 rounded-xl border cursor-pointer transition-all ${selectedRfm === 'Hibernating' ? 'border-slate-600 bg-slate-900/50' : 'border-slate-800'
            }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 flex items-center gap-1">
              <UserX className="w-3.5 h-3.5" /> Hibernating
            </span>
            <span className="text-xs font-mono font-bold text-slate-200">{rfmCounts.Hibernating}</span>
          </div>
          <p className="text-[10px] text-slate-400 mt-2">Low spend, long period inactive</p>
        </div>
      </div>

      {/* High Churn Risk Accounts Table */}
      <div className="glass-panel p-6 rounded-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-rose-400" />
            <h3 className="text-lg font-bold text-white font-sans">
              High Churn Probability Accounts ({highRiskCustomers.length} Flagged)
            </h3>
          </div>
          <span className="text-xs text-rose-400 bg-rose-500/10 px-2.5 py-0.5 rounded-full border border-rose-500/20 font-mono">
            Action Required
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-xs font-sans">
            <thead className="bg-slate-900 text-slate-400 border-b border-slate-800 font-mono">
              <tr>
                <th className="p-3">Customer Account</th>
                <th className="p-3">Email</th>
                <th className="p-3">Region</th>
                <th className="p-3">Segment</th>
                <th className="p-3 text-right">LTV ($)</th>
                <th className="p-3 text-right">Churn Probability</th>
                <th className="p-3">RFM Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 bg-slate-950/40">
              {filteredCustomers.map((c) => (
                <tr key={c.customer_key} className="hover:bg-slate-900/60">
                  <td className="p-3 font-semibold text-slate-100">{c.customer_name}</td>
                  <td className="p-3 text-slate-400 font-mono">{c.email}</td>
                  <td className="p-3 text-slate-300">{c.region}</td>
                  <td className="p-3 text-slate-400">{c.segment}</td>
                  <td className="p-3 text-right font-mono font-bold text-emerald-400">${c.lifetime_value.toLocaleString()}</td>
                  <td className="p-3 text-right font-mono font-bold">
                    <span className={`px-2 py-0.5 rounded ${c.churn_probability >= 0.50 ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                      c.churn_probability >= 0.30 ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                        'text-emerald-400'
                      }`}>
                      {(c.churn_probability * 100).toFixed(0)}%
                    </span>
                  </td>
                  <td className="p-3">
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[10px] border border-slate-700">
                      {c.rfm_segment}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
