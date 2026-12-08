import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { X, ShoppingBag, AlertTriangle, CheckCircle2, User, Calendar, Tag } from 'lucide-react';
import confetti from 'canvas-confetti';

export function AddSaleModal({ isOpen, onClose, onSaleAdded, preselectedProductId = null }) {
  const { business, showToast } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [unitPrice, setUnitPrice] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [saleDate, setSaleDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    if (isOpen) {
      loadProducts();
    }
  }, [isOpen]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const data = await api.products.list();
      setProducts(data.products || []);

      if (preselectedProductId) {
        selectProduct(preselectedProductId, data.products);
      } else if (data.products && data.products.length > 0) {
        selectProduct(data.products[0].id, data.products);
      }
    } catch (err) {
      showToast('Failed to load products list', 'error');
    } finally {
      setLoading(false);
    }
  };

  const selectProduct = (id, list = products) => {
    const p = list.find((item) => Number(item.id) === Number(id));
    if (p) {
      setProductId(p.id);
      setUnitPrice(p.price);
    }
  };

  if (!isOpen) return null;

  const selectedProduct = products.find((p) => Number(p.id) === Number(productId));
  const numQty = Number(quantity) || 0;
  const numPrice = Number(unitPrice) || 0;
  const numDiscount = Number(discount) || 0;
  const numCost = selectedProduct ? Number(selectedProduct.cost) : 0;

  const totalRevenue = Math.max(0, numQty * numPrice - numDiscount);
  const totalCost = numQty * numCost;
  const estimatedProfit = Math.round((totalRevenue - totalCost) * 100) / 100;
  const profitMargin = totalRevenue > 0 ? Math.round((estimatedProfit / totalRevenue) * 1000) / 10 : 0;

  const isLowStockAfterSale = selectedProduct && selectedProduct.stock - numQty <= selectedProduct.threshold;
  const isOutOfStock = selectedProduct && selectedProduct.stock <= 0;
  const isExceedingStock = selectedProduct && numQty > selectedProduct.stock;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!productId) {
      showToast('Please select a product', 'error');
      return;
    }
    if (numQty <= 0) {
      showToast('Quantity must be at least 1', 'error');
      return;
    }

    try {
      setSubmitting(true);
      await api.sales.create({
        productId: Number(productId),
        quantity: numQty,
        unitPrice: numPrice,
        discount: numDiscount,
        saleDate,
        customerName: customerName.trim() || null,
        customerPhone: customerPhone.trim() || null,
      });

      // Confetti burst on recorded sale
      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.7 }
        });
      } catch (e) {
        // Non-fatal if canvas unsupported
      }

      showToast('Sale successfully recorded and inventory updated!');
      if (onSaleAdded) onSaleAdded();
      onClose();
    } catch (err) {
      showToast(err.message || 'Failed to record sale', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden transform transition-all animate-in fade-in duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 text-base">Record New Sale</h3>
              <p className="text-xs text-slate-500">Log customer sale and automatically update stock</p>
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
          {/* Product Picker */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Select Product *
            </label>
            <select
              value={productId}
              onChange={(e) => selectProduct(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 bg-white"
              required
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — {p.stock} units available ({business?.currency || '₹'} {p.price})
                </option>
              ))}
            </select>
          </div>

          {/* Stock Warning Notice */}
          {selectedProduct && (
            <div className="flex items-center justify-between text-xs px-3 py-2 rounded-lg bg-slate-50 border border-slate-200">
              <span className="text-slate-600">Current Stock:</span>
              <span className={`font-semibold ${selectedProduct.stock <= selectedProduct.threshold ? 'text-amber-700' : 'text-slate-800'}`}>
                {selectedProduct.stock} units {selectedProduct.stock <= selectedProduct.threshold && '(Low Stock)'}
              </span>
            </div>
          )}

          {isExceedingStock && (
            <div className="flex items-center gap-2 p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-800">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Warning: Entered quantity exceeds current stock ({selectedProduct.stock} units). Stock will drop to 0.</span>
            </div>
          )}

          {/* Quantity & Unit Price */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Quantity *
              </label>
              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Unit Price ({business?.currency || '₹'}) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={unitPrice}
                onChange={(e) => setUnitPrice(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                required
              />
            </div>
          </div>

          {/* Discount & Sale Date */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Discount ({business?.currency || '₹'})
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={discount}
                onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Sale Date *
              </label>
              <input
                type="date"
                value={saleDate}
                onChange={(e) => setSaleDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                required
              />
            </div>
          </div>

          {/* Customer Details (Optional) */}
          <div className="pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-slate-400" />
                Customer Info <span className="text-slate-400 font-normal lowercase">(optional)</span>
              </label>
              <span className="text-[10px] text-indigo-600 font-medium">Unlocks repeat customer stats</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Customer Name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              />
              <input
                type="text"
                placeholder="Phone or WhatsApp"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              />
            </div>
          </div>

          {/* Live Financial Calculation Card */}
          <div className="bg-indigo-50/70 border border-indigo-100/80 rounded-xl p-3.5 space-y-1.5">
            <div className="flex justify-between text-xs text-slate-600">
              <span>Total Revenue:</span>
              <span className="font-semibold text-slate-900">{business?.currency || '₹'} {totalRevenue.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xs text-slate-600">
              <span>Estimated Cost ({numQty} × {business?.currency || '₹'}{numCost}):</span>
              <span className="text-slate-700">{business?.currency || '₹'} {totalCost.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xs font-semibold pt-1 border-t border-indigo-200/60 text-indigo-950">
              <span>Estimated Profit:</span>
              <div className="text-right">
                <span className="text-emerald-700 font-bold">{business?.currency || '₹'} {estimatedProfit.toFixed(2)}</span>
                <span className="ml-1.5 text-[11px] text-slate-500 font-normal">({profitMargin}% margin)</span>
              </div>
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
              {submitting ? 'Recording...' : 'Confirm & Record Sale'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
