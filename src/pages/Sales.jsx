import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import {
  ShoppingCart,
  Plus,
  Search,
  Filter,
  Calendar,
  Download,
  Trash2,
  TrendingUp,
  User,
  ArrowUpDown,
  Tag
} from 'lucide-react';

export function Sales({ onOpenAddSale }) {
  const { business, showToast } = useAuth();
  const [sales, setSales] = useState([]);
  const [summary, setSummary] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedProduct, setSelectedProduct] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [search, setSearch] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      const [salesData, productsData] = await Promise.all([
        api.sales.list({
          startDate: startDate || undefined,
          endDate: endDate || undefined,
          productId: selectedProduct || undefined,
          category: selectedCategory || undefined,
          search: search || undefined,
        }),
        api.products.list()
      ]);

      setSales(salesData.sales || []);
      setSummary(salesData.summary || null);
      setProducts(productsData.products || []);
    } catch (err) {
      showToast('Failed to load sales transactions', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [startDate, endDate, selectedProduct, selectedCategory, search]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this transaction? The item inventory stock will be restored.')) {
      return;
    }
    try {
      await api.sales.delete(id);
      showToast('Sale deleted and inventory stock restored');
      loadData();
    } catch (err) {
      showToast(err.message || 'Failed to delete sale', 'error');
    }
  };

  const handleExportCSV = () => {
    if (sales.length === 0) {
      showToast('No sales records to export', 'error');
      return;
    }

    const headers = ['Sale Date', 'Product', 'Category', 'Quantity', 'Unit Price', 'Discount', 'Total Revenue', 'Est Cost', 'Est Profit', 'Customer Name', 'Customer Phone'];
    const rows = sales.map(s => [
      s.sale_date,
      `"${s.product_name}"`,
      `"${s.category}"`,
      s.quantity,
      s.unit_price,
      s.discount,
      s.total_amount,
      s.estimated_cost,
      s.estimated_profit,
      `"${s.customer_name || ''}"`,
      `"${s.customer_phone || ''}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `nexora_sales_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const currency = business?.currency || '₹ INR';
  const sym = currency.includes('₹') ? '₹' : (currency.includes('$') ? '$' : (currency.includes('€') ? '€' : (currency.includes('£') ? '£' : '₹')));

  const categories = ['All Categories', ...new Set(products.map(p => p.category).filter(Boolean))];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Sales Transactions</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Real-time record of customer transactions, revenue, costs, and profit margin analysis.
          </p>
        </div>
        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 shadow-xs transition"
          >
            <Download className="w-4 h-4 text-slate-500" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={onOpenAddSale}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm transition"
          >
            <Plus className="w-4 h-4" />
            <span>Record Sale</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
            <span className="text-xs text-slate-500 font-medium">Orders Filtered</span>
            <div className="text-xl font-bold text-slate-900 mt-0.5">{summary.totalSalesCount}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">{summary.totalUnits} units sold</div>
          </div>
          <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
            <span className="text-xs text-slate-500 font-medium">Total Revenue</span>
            <div className="text-xl font-bold text-slate-900 mt-0.5">
              {sym}{summary.totalRevenue.toLocaleString()}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">Gross transaction total</div>
          </div>
          <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
            <span className="text-xs text-slate-500 font-medium">Estimated COGS</span>
            <div className="text-xl font-bold text-slate-600 mt-0.5">
              {sym}{summary.totalCost.toLocaleString()}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">Calculated product cost</div>
          </div>
          <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
            <span className="text-xs text-slate-500 font-medium">Estimated Profit</span>
            <div className="text-xl font-bold text-emerald-700 mt-0.5">
              {sym}{summary.totalProfit.toLocaleString()}
            </div>
            <div className="text-[11px] text-emerald-600 font-medium mt-0.5">{summary.profitMargin}% net margin</div>
          </div>
        </div>
      )}

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Search */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search product or customer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
            />
          </div>

          {/* Product Filter */}
          <div>
            <select
              value={selectedProduct}
              onChange={(e) => setSelectedProduct(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 bg-white"
            >
              <option value="">All Products</option>
              {products.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>

          {/* Category Filter */}
          <div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value === 'All Categories' ? '' : e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 bg-white"
            >
              {categories.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Start Date */}
          <div>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
            />
          </div>

          {/* End Date */}
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
            />
            {(startDate || endDate || selectedProduct || selectedCategory || search) && (
              <button
                onClick={() => {
                  setStartDate('');
                  setEndDate('');
                  setSelectedProduct('');
                  setSelectedCategory('');
                  setSearch('');
                }}
                className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold whitespace-nowrap px-2"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Sales Transactions Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="px-5 py-3.5">Date</th>
                <th className="px-4 py-3.5">Product</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5 text-center">Qty</th>
                <th className="px-4 py-3.5 text-right">Price</th>
                <th className="px-4 py-3.5 text-right">Discount</th>
                <th className="px-4 py-3.5 text-right">Revenue</th>
                <th className="px-4 py-3.5 text-right">Est. Profit</th>
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {sales.length === 0 ? (
                <tr>
                  <td colSpan="10" className="px-6 py-12 text-center text-slate-400">
                    No sales recorded matching these filters. Click "+ Record Sale" to log one.
                  </td>
                </tr>
              ) : (
                sales.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/60 transition">
                    <td className="px-5 py-3.5 font-medium text-slate-700 whitespace-nowrap">
                      {s.sale_date}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-900">
                      {s.product_name}
                    </td>
                    <td className="px-4 py-3.5 text-slate-500">
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[11px]">
                        {s.category}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-center font-bold text-slate-800">
                      {s.quantity}
                    </td>
                    <td className="px-4 py-3.5 text-right text-slate-600">
                      {sym}{s.unit_price.toFixed(2)}
                    </td>
                    <td className="px-4 py-3.5 text-right text-slate-400">
                      {s.discount > 0 ? `-${sym}${s.discount.toFixed(2)}` : '—'}
                    </td>
                    <td className="px-4 py-3.5 text-right font-bold text-slate-900">
                      {sym}{s.total_amount.toFixed(2)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-emerald-700">
                      +{sym}{s.estimated_profit.toFixed(2)}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {s.customer_name ? (
                        <div>
                          <div className="font-medium text-slate-800">{s.customer_name}</div>
                          {s.customer_phone && (
                            <div className="text-[10px] text-slate-400">{s.customer_phone}</div>
                          )}
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">Walk-in</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        onClick={() => handleDelete(s.id)}
                        title="Delete Sale"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
