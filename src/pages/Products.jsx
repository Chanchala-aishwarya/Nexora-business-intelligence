import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import {
  Package,
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  DollarSign,
  TrendingUp,
  Tag,
  ShoppingBag
} from 'lucide-react';

export function Products({ onOpenAddProduct, onEditProduct, onOpenAddSaleWithProduct }) {
  const { business, showToast } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [deletingId, setDeletingId] = useState(null);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const data = await api.products.list();
      setProducts(data.products || []);
    } catch (err) {
      showToast('Failed to load products', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"? This will not remove past sales records.`)) {
      return;
    }
    try {
      setDeletingId(id);
      await api.products.delete(id);
      showToast(`Product "${name}" deleted`);
      loadProducts();
    } catch (err) {
      showToast(err.message || 'Failed to delete product', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  const currency = business?.currency || '₹ INR';
  const sym = currency.includes('₹') ? '₹' : (currency.includes('$') ? '$' : (currency.includes('€') ? '€' : (currency.includes('£') ? '£' : '₹')));

  // Filtered products list
  const categories = ['All', ...new Set(products.map(p => p.category).filter(Boolean))];

  const filtered = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
                          p.category.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || p.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  // Summary Metrics
  const totalCatalogValue = products.reduce((acc, p) => acc + (p.stock * p.cost), 0);
  const totalRetailPotential = products.reduce((acc, p) => acc + (p.stock * p.price), 0);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Products Catalog</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Manage catalog items, cost dynamics, selling prices, and reorder thresholds.
          </p>
        </div>
        <button
          onClick={() => onOpenAddProduct()}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm transition self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Product</span>
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
          <span className="text-xs text-slate-500 font-medium">Total Products</span>
          <div className="text-xl font-bold text-slate-900 mt-0.5">{products.length}</div>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
          <span className="text-xs text-slate-500 font-medium">Total Stock Units</span>
          <div className="text-xl font-bold text-slate-900 mt-0.5">
            {products.reduce((acc, p) => acc + p.stock, 0)}
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
          <span className="text-xs text-slate-500 font-medium">Inventory Cost Value</span>
          <div className="text-xl font-bold text-slate-900 mt-0.5">
            {sym}{Math.round(totalCatalogValue).toLocaleString()}
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
          <span className="text-xs text-slate-500 font-medium">Retail Value</span>
          <div className="text-xl font-bold text-indigo-700 mt-0.5">
            {sym}{Math.round(totalRetailPotential).toLocaleString()}
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search products or categories..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
          />
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto py-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                categoryFilter === cat
                  ? 'bg-indigo-50 text-indigo-700 border border-indigo-200/60'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="px-5 py-3.5">Product</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5 text-right">Price</th>
                <th className="px-4 py-3.5 text-right">Cost</th>
                <th className="px-4 py-3.5 text-center">Stock</th>
                <th className="px-4 py-3.5 text-right">Estimated Profit</th>
                <th className="px-4 py-3.5 text-center">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-6 py-12 text-center text-slate-400">
                    {search || categoryFilter !== 'All' ? 'No products match your filters' : 'No products added yet. Click "+ Add Product" to get started.'}
                  </td>
                </tr>
              ) : (
                filtered.map((p) => {
                  const isHealthy = p.statusCode === 'healthy';
                  const isLow = p.statusCode === 'low_stock';
                  const isOut = p.statusCode === 'out_of_stock';

                  return (
                    <tr key={p.id} className="hover:bg-slate-50/60 transition group">
                      <td className="px-5 py-4 font-semibold text-slate-900">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 font-bold text-xs">
                            {p.name[0]}
                          </div>
                          <span className="truncate max-w-xs">{p.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-slate-600">
                        <span className="inline-block px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-medium border border-slate-200">
                          {p.category}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-right font-medium text-slate-900">
                        {sym}{p.price.toFixed(2)}
                      </td>
                      <td className="px-4 py-4 text-right text-slate-500">
                        {sym}{p.cost.toFixed(2)}
                      </td>
                      <td className="px-4 py-4 text-center">
                        <span className="font-bold text-slate-900">{p.stock}</span>
                        <span className="text-[10px] text-slate-400 block">min: {p.threshold}</span>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <span className="font-semibold text-emerald-700">
                          +{sym}{p.estimatedProfitPerUnit.toFixed(2)}
                        </span>
                        <span className="text-[10px] text-slate-400 block">
                          {p.marginPercentage}% margin
                        </span>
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
                          {p.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => onOpenAddSaleWithProduct(p.id)}
                            title="Record Sale for this item"
                            className="p-1.5 rounded-lg text-indigo-600 hover:bg-indigo-50 transition"
                          >
                            <ShoppingBag className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => onEditProduct(p)}
                            title="Edit Product"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(p.id, p.name)}
                            disabled={deletingId === p.id}
                            title="Delete Product"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition disabled:opacity-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
