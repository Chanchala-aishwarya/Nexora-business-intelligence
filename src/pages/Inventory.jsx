import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import {
  Boxes,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Plus,
  RefreshCw,
  Search,
  Filter,
  DollarSign,
  TrendingUp,
  X
} from 'lucide-react';

export function Inventory({ onOpenAddProduct }) {
  const { business, showToast } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('All');
  const [search, setSearch] = useState('');

  // Restock modal state
  const [restockItem, setRestockItem] = useState(null);
  const [restockAmount, setRestockAmount] = useState('10');
  const [newThreshold, setNewThreshold] = useState('');
  const [submittingRestock, setSubmittingRestock] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await api.inventory.overview();
      setData(res);
    } catch (err) {
      showToast('Failed to load inventory data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenRestock = (item) => {
    setRestockItem(item);
    setRestockAmount('10');
    setNewThreshold(String(item.threshold));
  };

  const handleConfirmRestock = async (e) => {
    e.preventDefault();
    if (!restockItem) return;

    try {
      setSubmittingRestock(true);
      const adjustment = parseInt(restockAmount) || 0;
      const thresholdVal = parseInt(newThreshold) || restockItem.threshold;

      await api.inventory.restock({
        productId: restockItem.id,
        adjustment,
        threshold: thresholdVal,
      });

      showToast(`Restocked ${restockItem.name} (+${adjustment} units)`);
      setRestockItem(null);
      loadData();
    } catch (err) {
      showToast(err.message || 'Failed to restock', 'error');
    } finally {
      setSubmittingRestock(false);
    }
  };

  const currency = business?.currency || '₹ INR';
  const sym = currency.includes('₹') ? '₹' : (currency.includes('$') ? '$' : (currency.includes('€') ? '€' : (currency.includes('£') ? '£' : '₹')));

  const summary = data?.summary || {
    totalProducts: 0,
    totalUnits: 0,
    lowStockCount: 0,
    outOfStockCount: 0,
    healthyStockCount: 0,
    inventoryCostValue: 0,
    inventoryRetailValue: 0,
    potentialGrossMargin: 0,
  };

  const items = data?.items || [];

  const filteredItems = items.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase()) ||
                          item.category.toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      filterStatus === 'All' ||
      (filterStatus === 'Healthy' && item.statusCode === 'healthy') ||
      (filterStatus === 'Low Stock' && item.statusCode === 'low_stock') ||
      (filterStatus === 'Out of Stock' && item.statusCode === 'out_of_stock');

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Inventory Intelligence</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Monitor real-time stock levels, prevent stockouts, and manage inventory valuation.
          </p>
        </div>
        <button
          onClick={onOpenAddProduct}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm transition self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Product</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3.5">
        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
          <span className="text-xs text-slate-500 font-medium">Total Products</span>
          <div className="text-xl font-bold text-slate-900 mt-0.5">{summary.totalProducts}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">{summary.totalUnits} total units in stock</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
          <span className="text-xs text-slate-500 font-medium">Healthy Stock</span>
          <div className="text-xl font-bold text-emerald-700 mt-0.5">{summary.healthyStockCount}</div>
          <div className="text-[11px] text-emerald-600 mt-0.5">Above reorder threshold</div>
        </div>

        <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200/80 shadow-xs">
          <span className="text-xs text-amber-800 font-medium">Low Stock</span>
          <div className="text-xl font-bold text-amber-900 mt-0.5">{summary.lowStockCount}</div>
          <div className="text-[11px] text-amber-700 mt-0.5">Requires reorder attention</div>
        </div>

        <div className="p-4 rounded-2xl bg-rose-50/60 border border-rose-200/80 shadow-xs">
          <span className="text-xs text-rose-800 font-medium">Out of Stock</span>
          <div className="text-xl font-bold text-rose-900 mt-0.5">{summary.outOfStockCount}</div>
          <div className="text-[11px] text-rose-700 mt-0.5">Zero stock available</div>
        </div>

        <div className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100 shadow-xs col-span-2 sm:col-span-4 lg:col-span-1">
          <span className="text-xs text-indigo-900 font-medium">Tied-Up Capital (Cost)</span>
          <div className="text-xl font-bold text-indigo-950 mt-0.5">
            {sym}{summary.inventoryCostValue.toLocaleString()}
          </div>
          <div className="text-[11px] text-indigo-700 mt-0.5">
            Retail: {sym}{summary.inventoryRetailValue.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Filter Tabs & Search */}
      <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search inventory items..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
          {['All', 'Healthy', 'Low Stock', 'Out of Stock'].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                filterStatus === st
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Inventory Items Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="px-5 py-3.5">Product</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5 text-center">Current Stock</th>
                <th className="px-4 py-3.5 text-center">Threshold</th>
                <th className="px-4 py-3.5 text-center">Status</th>
                <th className="px-4 py-3.5 text-right">Cost Value</th>
                <th className="px-4 py-3.5 text-right">Retail Potential</th>
                <th className="px-5 py-3.5 text-right">Restock Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-6 py-12 text-center text-slate-400">
                    No items found matching the selected filter.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const isHealthy = item.statusCode === 'healthy';
                  const isLow = item.statusCode === 'low_stock';
                  const isOut = item.statusCode === 'out_of_stock';

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/60 transition">
                      <td className="px-5 py-4 font-semibold text-slate-900">
                        <div className="flex items-center gap-2">
                          <span className="truncate max-w-xs">{item.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-slate-500">{item.category}</td>
                      <td className="px-4 py-4 text-center font-bold text-slate-900">
                        <span className={`text-sm ${isLow ? 'text-amber-800' : isOut ? 'text-rose-700' : 'text-slate-900'}`}>
                          {item.stock}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-center text-slate-500">
                        {item.threshold}
                      </td>
                      <td className="px-4 py-4 text-center">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                            isHealthy
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : isLow
                              ? 'bg-amber-50 text-amber-800 border border-amber-200'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isHealthy ? 'bg-emerald-500' : isLow ? 'bg-amber-500' : 'bg-rose-500'
                            }`}
                          />
                          {item.status}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-right text-slate-600 font-medium">
                        {sym}{item.itemCostValue.toLocaleString()}
                      </td>
                      <td className="px-4 py-4 text-right text-slate-900 font-bold">
                        {sym}{item.itemRetailValue.toLocaleString()}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() => handleOpenRestock(item)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 transition"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>Adjust / Restock</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Restock & Threshold Adjustment Modal */}
      {restockItem && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full shadow-2xl border border-slate-200 overflow-hidden transform transition-all animate-in fade-in duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h3 className="font-semibold text-slate-900 text-sm">
                Restock {restockItem.name}
              </h3>
              <button
                onClick={() => setRestockItem(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmRestock} className="p-6 space-y-4">
              <div className="text-xs text-slate-500">
                Current Stock: <strong className="text-slate-900">{restockItem.stock} units</strong>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Add Units (+ Quantity)
                </label>
                <input
                  type="number"
                  min="1"
                  value={restockAmount}
                  onChange={(e) => setRestockAmount(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                  required
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Low-Stock Threshold
                </label>
                <input
                  type="number"
                  min="1"
                  value={newThreshold}
                  onChange={(e) => setNewThreshold(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                  required
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Nexora alerts you whenever stock drops to or below this count.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRestockItem(null)}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingRestock}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition disabled:opacity-50"
                >
                  {submittingRestock ? 'Updating...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
