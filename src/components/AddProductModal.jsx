import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { X, PackagePlus, DollarSign, Layers, Hash } from 'lucide-react';

export function AddProductModal({ isOpen, onClose, onProductSaved, productToEdit = null }) {
  const { business, showToast } = useAuth();
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Accessories');
  const [customCategory, setCustomCategory] = useState('');
  const [price, setPrice] = useState('');
  const [cost, setCost] = useState('');
  const [stock, setStock] = useState('10');
  const [threshold, setThreshold] = useState('5');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (productToEdit) {
      setName(productToEdit.name || '');
      setCategory(productToEdit.category || 'Accessories');
      setPrice(productToEdit.price !== undefined ? String(productToEdit.price) : '');
      setCost(productToEdit.cost !== undefined ? String(productToEdit.cost) : '');
      setStock(productToEdit.stock !== undefined ? String(productToEdit.stock) : '10');
      setThreshold(productToEdit.threshold !== undefined ? String(productToEdit.threshold) : '5');
    } else {
      setName('');
      setCategory('Accessories');
      setCustomCategory('');
      setPrice('');
      setCost('');
      setStock('15');
      setThreshold(String(business?.default_threshold || 5));
    }
  }, [productToEdit, isOpen, business]);

  if (!isOpen) return null;

  const numPrice = parseFloat(price) || 0;
  const numCost = parseFloat(cost) || 0;
  const numStock = parseInt(stock) || 0;
  const numThreshold = parseInt(threshold) || (business?.default_threshold || 5);

  const profitPerUnit = Math.round((numPrice - numCost) * 100) / 100;
  const marginPercentage = numPrice > 0 ? Math.round(((numPrice - numCost) / numPrice) * 1000) / 10 : 0;

  const finalCategory = category === 'Other' && customCategory ? customCategory : category;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Product name is required', 'error');
      return;
    }
    if (numPrice <= 0) {
      showToast('Selling price must be greater than zero', 'error');
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        name: name.trim(),
        category: finalCategory,
        price: numPrice,
        cost: numCost,
        stock: numStock,
        threshold: numThreshold,
      };

      if (productToEdit) {
        await api.products.update(productToEdit.id, payload);
        showToast(`Product "${name}" updated successfully!`);
      } else {
        await api.products.create(payload);
        showToast(`Product "${name}" created successfully!`);
      }

      if (onProductSaved) onProductSaved();
      onClose();
    } catch (err) {
      showToast(err.message || 'Failed to save product', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden transform transition-all animate-in fade-in duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center">
              <PackagePlus className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 text-base">
                {productToEdit ? 'Edit Product' : 'Add New Product'}
              </h3>
              <p className="text-xs text-slate-500">Manage catalog pricing, costs, and stock</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Product Name */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Product Name *
            </label>
            <input
              type="text"
              placeholder="e.g. Handmade Crochet Keychain"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              required
            />
          </div>

          {/* Category */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 bg-white"
              >
                <option value="Accessories">Accessories</option>
                <option value="Home & Decor">Home & Decor</option>
                <option value="Bags & Pouches">Bags & Pouches</option>
                <option value="Gifting & Bundles">Gifting & Bundles</option>
                <option value="Apparel">Apparel</option>
                <option value="Food & Treats">Food & Treats</option>
                <option value="Other">Other (Custom)</option>
              </select>
            </div>

            {category === 'Other' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Specify Category
                </label>
                <input
                  type="text"
                  placeholder="Custom category"
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                />
              </div>
            )}
          </div>

          {/* Price & Cost */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Selling Price ({business?.currency || '₹'}) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Product Cost ({business?.currency || '₹'})
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={cost}
                onChange={(e) => setCost(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              />
            </div>
          </div>

          {/* Initial Stock & Low-Stock Threshold */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Stock Quantity *
              </label>
              <input
                type="number"
                min="0"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Low-Stock Threshold
              </label>
              <input
                type="number"
                min="1"
                value={threshold}
                onChange={(e) => setThreshold(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              />
            </div>
          </div>

          {/* Live Automatic Margin & Profit Calculation */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-1">
            <div className="text-xs text-slate-500 font-medium">Automatic Unit Margin Analysis:</div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-700">Estimated Profit per Unit:</span>
              <span className="text-sm font-bold text-slate-900">
                {business?.currency || '₹'} {profitPerUnit.toFixed(2)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-700">Estimated Gross Margin:</span>
              <span className={`text-xs font-bold ${marginPercentage >= 40 ? 'text-emerald-600' : 'text-slate-700'}`}>
                {marginPercentage}%
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-100 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm transition disabled:opacity-50"
            >
              {submitting ? 'Saving...' : productToEdit ? 'Update Product' : 'Save Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
