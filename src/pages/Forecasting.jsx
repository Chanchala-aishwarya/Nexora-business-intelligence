import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import {
  TrendingUp,
  AlertTriangle,
  Info,
  ShieldAlert,
  Clock,
  Sparkles,
  Calendar,
  Layers,
  ArrowRight
} from 'lucide-react';

export function Forecasting({ onOpenAddSale, onNavigate }) {
  const { business, showToast } = useAuth();
  const [forecasts, setForecasts] = useState([]);
  const [summary, setSummary] = useState(null);
  const [disclaimer, setDisclaimer] = useState('');
  const [loading, setLoading] = useState(true);

  const loadForecasts = async () => {
    try {
      setLoading(true);
      const res = await api.forecasting.get();
      setForecasts(res.forecasts || []);
      setSummary(res.overallSummary || null);
      setDisclaimer(res.disclaimer || '');
    } catch (err) {
      showToast('Failed to load demand forecasts', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadForecasts();
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Demand Forecasting</h1>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700 uppercase tracking-wider">
              Decision Support
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Statistical demand estimates derived from your actual transaction run-rates.
          </p>
        </div>
      </div>

      {/* Prominent Educational Notice */}
      <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200/80 text-xs text-indigo-950 flex items-start gap-3">
        <Info className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-slate-900">
            Estimated Forecasts vs Guaranteed Predictions
          </p>
          <p className="text-slate-600 leading-relaxed">
            {disclaimer ||
              'Nexora demand forecasting uses recent sales velocity to project upcoming weekly unit demand corridors. External disruptions, seasonal spikes, supplier delays, and marketing campaigns are not modeled. Use as decision support when planning inventory.'}
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
            <span className="text-xs text-slate-500 font-medium">Forecastable Products</span>
            <div className="text-xl font-bold text-slate-900 mt-0.5">
              {summary.totalForecastableProducts}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">Sufficient historical transactions</div>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
            <span className="text-xs text-slate-500 font-medium">Insufficient Data Items</span>
            <div className="text-xl font-bold text-slate-600 mt-0.5">
              {summary.insufficientDataProducts}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">Need at least 3 sales records</div>
          </div>

          <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200/80 shadow-xs">
            <span className="text-xs text-amber-800 font-medium">High Stockout Risk (&lt; 7 Days)</span>
            <div className="text-xl font-bold text-amber-900 mt-0.5">
              {summary.atRiskCount}
            </div>
            <div className="text-[11px] text-amber-700 mt-0.5">Estimated stock depletion soon</div>
          </div>
        </div>
      )}

      {/* Forecasts List */}
      <div className="space-y-4">
        {forecasts.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl border border-dashed border-slate-300 text-center text-xs text-slate-400">
            No products available to generate forecasts.
          </div>
        ) : (
          forecasts.map((f) => {
            const hasData = f.status === 'active';
            const isHighRisk = f.stockoutRisk === 'high';

            return (
              <div
                key={f.productId}
                className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs hover:border-slate-300 transition space-y-4"
              >
                {/* Title & Status */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-sm">
                      {f.productName[0]}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm">{f.productName}</h3>
                      <span className="text-[11px] text-slate-500">{f.category}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-600 font-medium">
                      Current Stock: <strong>{f.currentStock} units</strong>
                    </span>
                    {isHighRisk && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-amber-100 text-amber-800">
                        <AlertTriangle className="w-3 h-3" /> Stockout Risk: {f.daysOfStockRemaining} days left
                      </span>
                    )}
                  </div>
                </div>

                {hasData ? (
                  /* Active Forecast */
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Column 1: Historical Sales */}
                    <div className="p-3.5 rounded-xl bg-slate-50 space-y-1">
                      <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        Historical Baseline
                      </div>
                      <div className="text-xs font-semibold text-slate-800">
                        {f.historicalSales}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Run-rate velocity calculated from actual database sales.
                      </div>
                    </div>

                    {/* Column 2: Forecast Demand Range */}
                    <div className="p-3.5 rounded-xl bg-indigo-50/70 border border-indigo-200/60 space-y-1">
                      <div className="text-[11px] font-bold text-indigo-700 uppercase tracking-wider flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        <span>Estimated Demand ({f.forecastPeriod})</span>
                      </div>
                      <div className="text-xl font-extrabold text-indigo-950">
                        {f.estimatedDemand}
                      </div>
                      <div className="text-[11px] text-indigo-800">
                        Estimated weekly corridor based on past transaction run-rates.
                      </div>
                    </div>

                    {/* Column 3: Data Used & Limitations */}
                    <div className="p-3.5 rounded-xl bg-slate-50 space-y-1">
                      <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        Data Used &amp; Constraints
                      </div>
                      <div className="text-[11px] text-slate-600">
                        {f.dataUsed}
                      </div>
                      <div className="text-[10px] text-slate-400 italic">
                        {f.limitations}
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Insufficient Data State */
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
                    <Clock className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-xs font-bold text-slate-800">
                        Insufficient Historical Data
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                        {f.message} (Requires at least 3 transactions to prevent inaccurate run-rate projections).
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
