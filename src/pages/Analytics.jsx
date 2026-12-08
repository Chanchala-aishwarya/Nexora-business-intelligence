import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import {
  LineChart as LineChartIcon,
  TrendingUp,
  TrendingDown,
  Users,
  Repeat,
  ShoppingBag,
  Award,
  AlertCircle,
  Sparkles,
  ArrowUpRight,
  HelpCircle,
  UserCheck
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell
} from 'recharts';

export function Analytics() {
  const { business, showToast } = useAuth();
  const [data, setData] = useState(null);
  const [period, setPeriod] = useState('30d');
  const [loading, setLoading] = useState(true);

  const loadData = async (p = period) => {
    try {
      setLoading(true);
      const res = await api.analytics.overview(p);
      setData(res);
    } catch (err) {
      showToast('Failed to load analytics', 'error');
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
    profitMargin: 0,
    averageOrderValue: 0,
    growth: { revenue: 0, profit: 0, transactions: 0 }
  };

  const customerAnalytics = data?.customerAnalytics || {
    hasCustomerData: false,
    uniqueCustomersCount: 0,
    repeatCustomersCount: 0,
    repeatCustomerRate: 0,
    averageOrderValue: 0
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Header & Period Switch */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Dedicated Analytics</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Deep dive into sales trends, product velocity, and customer retention metrics.
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200 shadow-xs text-xs font-semibold self-start sm:self-auto">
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

      {/* SECTION 1: Sales Analytics */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-indigo-600" />
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
            1. Sales & Growth Analytics
          </h2>
        </div>

        {/* Growth Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
            <span className="text-xs text-slate-500 font-medium">Revenue Growth</span>
            <div className="text-xl font-bold text-slate-900 mt-0.5 flex items-center gap-1.5">
              <span>{kpis.growth.revenue >= 0 ? `+${kpis.growth.revenue}%` : `${kpis.growth.revenue}%`}</span>
              {kpis.growth.revenue >= 0 ? (
                <TrendingUp className="w-4 h-4 text-emerald-600" />
              ) : (
                <TrendingDown className="w-4 h-4 text-rose-600" />
              )}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">vs previous {period} window</div>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
            <span className="text-xs text-slate-500 font-medium">Net Profit Margin</span>
            <div className="text-xl font-bold text-emerald-700 mt-0.5">{kpis.profitMargin}%</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Overall gross margin rate</div>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
            <span className="text-xs text-slate-500 font-medium">Average Order Value (AOV)</span>
            <div className="text-xl font-bold text-slate-900 mt-0.5">
              {sym}{kpis.averageOrderValue.toFixed(2)}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">Per recorded transaction</div>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
            <span className="text-xs text-slate-500 font-medium">Units Velocity</span>
            <div className="text-xl font-bold text-slate-900 mt-0.5">
              {kpis.totalSales > 0 ? (kpis.unitsSold / kpis.totalSales).toFixed(1) : 0} units
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">Average basket size</div>
          </div>
        </div>

        {/* Daily Sales Chart */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <h3 className="font-bold text-slate-900 text-sm mb-1">Daily Sales & Transactions</h3>
          <p className="text-xs text-slate-500 mb-4">Daily revenue cadence over selected window</p>

          <div className="h-64 w-full">
            {data?.charts?.salesOverTime && data.charts.salesOverTime.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.charts.salesOverTime} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
                      fontSize: '12px'
                    }}
                    formatter={(val) => [`${sym}${val.toLocaleString()}`, 'Daily Revenue']}
                  />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke="#4F46E5"
                    strokeWidth={2.5}
                    dot={{ fill: '#4F46E5', r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                No recorded sales in this period
              </div>
            )}
          </div>
        </div>
      </div>

      {/* SECTION 2: Product Performance Analytics */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
            2. Product Velocity & Profitability
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Best Selling Products */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Best-Selling Products</h3>
                <p className="text-xs text-slate-500">Highest sales volume this period</p>
              </div>
              <Award className="w-4 h-4 text-amber-500" />
            </div>

            <div className="space-y-3">
              {data?.charts?.topSellingByUnits?.slice(0, 5).map((p, idx) => (
                <div key={p.id} className="p-3 rounded-xl bg-slate-50 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-lg bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center">
                      #{idx + 1}
                    </span>
                    <div>
                      <div className="font-semibold text-slate-900 text-xs">{p.name}</div>
                      <div className="text-[11px] text-slate-400">{p.category}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-slate-900 text-xs">{p.unitsSold} units</div>
                    <div className="text-[11px] text-emerald-700 font-medium">{sym}{p.revenue.toLocaleString()}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Slow-Moving Products */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Slow-Moving Products</h3>
                <p className="text-xs text-slate-500">Items with lowest transaction velocity</p>
              </div>
              <HelpCircle className="w-4 h-4 text-slate-400" />
            </div>

            <div className="space-y-3">
              {data?.charts?.slowMoving?.slice(0, 5).map((p) => (
                <div key={p.id} className="p-3 rounded-xl bg-slate-50 flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-slate-900 text-xs">{p.name}</div>
                    <div className="text-[11px] text-slate-400">
                      Current stock: {p.stock} units (Threshold: {p.threshold})
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-slate-600 text-xs">{p.unitsSold} units sold</div>
                    <div className="text-[10px] text-indigo-600 font-medium">Review for bundle/promo</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 3: Customer Analytics */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-blue-500" />
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
            3. Customer Analytics
          </h2>
        </div>

        {customerAnalytics.hasCustomerData ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-1">
                <span>Unique Customers</span>
                <Users className="w-4 h-4 text-indigo-600" />
              </div>
              <div className="text-2xl font-bold text-slate-900">
                {customerAnalytics.uniqueCustomersCount}
              </div>
              <div className="text-[11px] text-slate-400 mt-1">Recorded buyer contacts</div>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-1">
                <span>Repeat Customers</span>
                <Repeat className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-bold text-emerald-700">
                {customerAnalytics.repeatCustomersCount}
              </div>
              <div className="text-[11px] text-emerald-600 font-medium mt-1">
                {customerAnalytics.repeatCustomerRate}% repeat buyer rate
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-1">
                <span>Average Order Value</span>
                <ShoppingBag className="w-4 h-4 text-indigo-600" />
              </div>
              <div className="text-2xl font-bold text-slate-900">
                {sym}{customerAnalytics.averageOrderValue.toFixed(2)}
              </div>
              <div className="text-[11px] text-slate-400 mt-1">Spend per transaction</div>
            </div>
          </div>
        ) : (
          /* Clear, helpful requirement prompt as specified in the prompt */
          <div className="p-8 rounded-2xl bg-white border border-dashed border-slate-300 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
              <UserCheck className="w-6 h-6" />
            </div>
            <div className="max-w-md mx-auto">
              <h4 className="text-base font-bold text-slate-900">Customer Analytics Requires Customer Info</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                When recording future sales, simply fill in the customer name or phone number. Nexora will automatically compute repeat customer retention, customer lifetime volume, and personalized customer insights.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
