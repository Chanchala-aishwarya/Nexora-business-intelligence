import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  ShoppingBag,
  Package,
  AlertTriangle,
  Sparkles,
  Trophy,
  PieChart,
  ArrowRight,
  Plus,
  Calendar,
  Layers
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';

export function Dashboard({ onOpenAddSale, onOpenAddProduct, onNavigate }) {
  const { business, isDemo, exploreDemo, showToast } = useAuth();
  const [data, setData] = useState(null);
  const [period, setPeriod] = useState('30d');
  const [loading, setLoading] = useState(true);

  const loadData = async (selectedPeriod = period) => {
    try {
      setLoading(true);
      const res = await api.analytics.overview(selectedPeriod);
      setData(res);
    } catch (err) {
      showToast('Failed to load dashboard metrics', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(period);
  }, [period]);

  const currency = business?.currency || '₹ INR';
  const sym = currency.includes('₹') ? '₹' : (currency.includes('$') ? '$' : (currency.includes('€') ? '€' : (currency.includes('£') ? '£' : '₹')));

  const kpis = data?.kpis || {
    totalSales: 0,
    revenue: 0,
    estimatedProfit: 0,
    unitsSold: 0,
    lowStockItemsCount: 0,
    profitMargin: 0,
    growth: { revenue: 0, profit: 0, transactions: 0 }
  };

  const isEmpty = kpis.totalSales === 0 && (!data?.charts?.topSellingByUnits || data.charts.topSellingByUnits.length === 0);

  // Time-aware greeting
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : (hour < 18 ? 'Good afternoon' : 'Good evening');

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Greeting & Period Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            {greeting}, {business?.name || 'Partner'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Here's how your business is performing.
          </p>
        </div>

        {/* Period Selector */}
        <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200 shadow-xs self-start sm:self-auto text-xs font-semibold">
          {[
            { id: '7d', label: '7 Days' },
            { id: '30d', label: '30 Days' },
            { id: '90d', label: '90 Days' },
            { id: 'all', label: 'All Time' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setPeriod(tab.id)}
              className={`px-3 py-1.5 rounded-lg transition ${
                period === tab.id
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Empty State Guard if User has NO data and NOT in demo */}
      {isEmpty && !loading && (
        <div className="p-8 rounded-2xl bg-white border border-dashed border-slate-300 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
            <Package className="w-6 h-6" />
          </div>
          <div className="max-w-md mx-auto">
            <h3 className="text-base font-bold text-slate-900">No Business Records Found</h3>
            <p className="text-xs text-slate-500 mt-1">
              Nexora never fabricates or hallucinates business numbers. Add your catalog items and record sales transactions to populate real intelligence dashboards.
            </p>
          </div>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={onOpenAddProduct}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-xs transition"
            >
              + Add First Product
            </button>
            <button
              onClick={exploreDemo}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 transition"
            >
              Explore Bloom & Knot Demo
            </button>
          </div>
        </div>
      )}

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {/* KPI 1: Total Sales */}
        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:border-slate-300 transition">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-1">
            <span>Total Sales</span>
            <ShoppingBag className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-xl sm:text-2xl font-bold text-slate-900">
            {kpis.totalSales}
          </div>
          <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
            {kpis.growth.transactions >= 0 ? (
              <span className="text-emerald-600 font-semibold flex items-center">
                <TrendingUp className="w-3 h-3 mr-0.5" /> +{kpis.growth.transactions}%
              </span>
            ) : (
              <span className="text-rose-600 font-semibold flex items-center">
                <TrendingDown className="w-3 h-3 mr-0.5" /> {kpis.growth.transactions}%
              </span>
            )}
            <span className="text-slate-400 truncate">vs prev</span>
          </div>
        </div>

        {/* KPI 2: Revenue */}
        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:border-slate-300 transition">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-1">
            <span>Revenue</span>
            <DollarSign className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-xl sm:text-2xl font-bold text-slate-900">
            {sym}{kpis.revenue.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
            {kpis.growth.revenue >= 0 ? (
              <span className="text-emerald-600 font-semibold flex items-center">
                <TrendingUp className="w-3 h-3 mr-0.5" /> +{kpis.growth.revenue}%
              </span>
            ) : (
              <span className="text-rose-600 font-semibold flex items-center">
                <TrendingDown className="w-3 h-3 mr-0.5" /> {kpis.growth.revenue}%
              </span>
            )}
            <span className="text-slate-400 truncate">vs prev</span>
          </div>
        </div>

        {/* KPI 3: Estimated Profit */}
        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:border-slate-300 transition">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-1">
            <span>Estimated Profit</span>
            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded">
              {kpis.profitMargin}% margin
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-bold text-emerald-700">
            {sym}{kpis.estimatedProfit.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
            {kpis.growth.profit >= 0 ? (
              <span className="text-emerald-600 font-semibold flex items-center">
                <TrendingUp className="w-3 h-3 mr-0.5" /> +{kpis.growth.profit}%
              </span>
            ) : (
              <span className="text-rose-600 font-semibold flex items-center">
                <TrendingDown className="w-3 h-3 mr-0.5" /> {kpis.growth.profit}%
              </span>
            )}
            <span className="text-slate-400 truncate">net margin</span>
          </div>
        </div>

        {/* KPI 4: Units Sold */}
        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:border-slate-300 transition">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-1">
            <span>Units Sold</span>
            <Package className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-xl sm:text-2xl font-bold text-slate-900">
            {kpis.unitsSold}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Across {kpis.totalSales} transactions
          </div>
        </div>

        {/* KPI 5: Low Stock Items */}
        <div
          onClick={() => onNavigate('inventory')}
          className={`p-4 rounded-2xl border shadow-xs cursor-pointer transition ${
            kpis.lowStockItemsCount > 0
              ? 'bg-amber-50/60 border-amber-200 hover:border-amber-300'
              : 'bg-white border-slate-200/80 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-medium mb-1">
            <span className={kpis.lowStockItemsCount > 0 ? 'text-amber-800' : 'text-slate-500'}>
              Low Stock Items
            </span>
            <AlertTriangle className={`w-4 h-4 ${kpis.lowStockItemsCount > 0 ? 'text-amber-600' : 'text-slate-400'}`} />
          </div>
          <div className={`text-xl sm:text-2xl font-bold ${kpis.lowStockItemsCount > 0 ? 'text-amber-900' : 'text-slate-900'}`}>
            {kpis.lowStockItemsCount}
          </div>
          <div className="text-[11px] text-amber-700 font-medium mt-1 flex items-center gap-1">
            {kpis.lowStockItemsCount > 0 ? 'Review & restock' : 'All healthy'}
            <ArrowRight className="w-3 h-3" />
          </div>
        </div>
      </div>

      {/* Automated Nexora Insights Cards */}
      {data?.insights && data.insights.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Nexora Insights</h3>
            </div>
            <span className="text-[11px] text-slate-400 font-medium">Computed from recorded transactions</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {data.insights.slice(0, 3).map((insight, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-2xl bg-white border border-slate-200/90 shadow-xs flex items-start gap-3 hover:border-indigo-200 transition"
              >
                <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
                  {insight.icon === 'trophy' ? (
                    <Trophy className="w-3.5 h-3.5" />
                  ) : insight.icon === 'alert-triangle' ? (
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                  ) : insight.icon === 'pie-chart' ? (
                    <PieChart className="w-3.5 h-3.5" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">{insight.title}</h4>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{insight.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Primary Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Chart 1: Revenue & Profit Trend Over Time (7 cols) */}
        <div className="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Revenue & Estimated Profit</h3>
              <p className="text-xs text-slate-500">Trajectory over selected time window</p>
            </div>
            <div className="flex items-center gap-3 text-xs font-medium">
              <span className="flex items-center gap-1.5 text-slate-600">
                <span className="w-2.5 h-2.5 rounded-sm bg-indigo-600 inline-block" /> Revenue
              </span>
              <span className="flex items-center gap-1.5 text-slate-600">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" /> Est. Profit
              </span>
            </div>
          </div>

          <div className="h-64 w-full">
            {data?.charts?.salesOverTime && data.charts.salesOverTime.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.charts.salesOverTime} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#4F46E5" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorProf" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis
                    dataKey="date"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: '#94a3b8', fontSize: 11 }}
                    tickFormatter={(val) => val.slice(5)}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: '#94a3b8', fontSize: 11 }}
                    tickFormatter={(val) => `${sym}${val}`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                      fontSize: '12px'
                    }}
                    formatter={(val, name) => [
                      `${sym}${val.toLocaleString()}`,
                      name === 'revenue' ? 'Revenue' : 'Est. Profit'
                    ]}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="#4F46E5" strokeWidth={2} fillOpacity={1} fill="url(#colorRev)" />
                  <Area type="monotone" dataKey="profit" stroke="#10B981" strokeWidth={2} fillOpacity={1} fill="url(#colorProf)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                No transaction records in this period
              </div>
            )}
          </div>
        </div>

        {/* Chart 2: Top Selling Products by Units (5 cols) */}
        <div className="lg:col-span-5 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Top-Selling Products</h3>
              <p className="text-xs text-slate-500">Volume sold by item</p>
            </div>
            <button
              onClick={() => onNavigate('products')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
            >
              View All
            </button>
          </div>

          <div className="h-64 w-full">
            {data?.charts?.topSellingByUnits && data.charts.topSellingByUnits.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.charts.topSellingByUnits} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                  <XAxis type="number" tickLine={false} axisLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <YAxis
                    dataKey="name"
                    type="category"
                    tickLine={false}
                    axisLine={false}
                    width={110}
                    tick={{ fill: '#475569', fontSize: 11 }}
                    tickFormatter={(val) => val.length > 15 ? `${val.slice(0, 14)}…` : val}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      fontSize: '12px'
                    }}
                    formatter={(val) => [`${val} units`, 'Units Sold']}
                  />
                  <Bar dataKey="unitsSold" fill="#4F46E5" radius={[0, 6, 6, 0]} barSize={16} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                No product volume records available
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Secondary Row: Profit Contribution by Product + Quick Action Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Estimated Profit by Product */}
        <div className="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Estimated Profit by Product</h3>
              <p className="text-xs text-slate-500">Gross margin contribution per catalog item</p>
            </div>
          </div>

          <div className="h-60 w-full">
            {data?.charts?.topByProfit && data.charts.topByProfit.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.charts.topByProfit} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis
                    dataKey="name"
                    tickLine={false}
                    axisLine={false}
                    interval={0}
                    tick={{ fill: '#475569', fontSize: 10 }}
                    tickFormatter={(val) => val.length > 12 ? `${val.slice(0, 11)}…` : val}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: '#94a3b8', fontSize: 11 }}
                    tickFormatter={(val) => `${sym}${val}`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      fontSize: '12px'
                    }}
                    formatter={(val) => [`${sym}${val.toLocaleString()}`, 'Estimated Profit']}
                  />
                  <Bar dataKey="profit" fill="#10B981" radius={[6, 6, 0, 0]} barSize={28} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                No profit data available
              </div>
            )}
          </div>
        </div>

        {/* Action Center / Quick Help */}
        <div className="lg:col-span-5 bg-gradient-to-br from-indigo-900 to-slate-900 text-white p-6 rounded-2xl shadow-md flex flex-col justify-between">
          <div className="space-y-3">
            <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center text-indigo-300">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold">Have a business question?</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Ask Nexora analyzes your actual sales transactions and inventory levels in real-time. No assumptions, zero hallucination.
            </p>

            <div className="pt-2 space-y-2 text-xs">
              <button
                onClick={() => onNavigate('ai')}
                className="w-full text-left p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition text-slate-200"
              >
                "What is my best-selling product this month?" →
              </button>
              <button
                onClick={() => onNavigate('ai')}
                className="w-full text-left p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition text-slate-200"
              >
                "Which items are low in stock and need reordering?" →
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs">
            <span className="text-slate-400">Grounded decision support</span>
            <button
              onClick={() => onNavigate('ai')}
              className="font-semibold text-indigo-300 hover:text-white flex items-center gap-1 transition"
            >
              Open Ask Nexora <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
