import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Plus, Sparkles, Building2, AlertCircle, RefreshCw, ShoppingBag } from 'lucide-react';

export function Header({ onOpenAddSale, onOpenAddProduct, onNavigate }) {
  const { business, isDemo, exploreDemo } = useAuth();

  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200">
      {/* Demo Banner */}
      {isDemo && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-xs md:text-sm text-amber-900 flex items-center justify-between">
          <div className="flex items-center gap-2 font-medium">
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-amber-200 text-amber-900 uppercase tracking-wide">
              Demo Data
            </span>
            <span>
              Viewing <strong>Bloom & Knot</strong> (Handmade Products). All figures are fictional demonstration data.
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavigate('settings')}
              className="text-amber-800 hover:text-amber-950 font-semibold underline text-xs"
            >
              Reset Data
            </button>
            <button
              onClick={exploreDemo}
              title="Reload fresh demo records"
              className="hidden sm:inline-flex items-center gap-1 text-xs text-amber-700 hover:text-amber-900 bg-amber-100 hover:bg-amber-200 px-2 py-0.5 rounded transition"
            >
              <RefreshCw className="w-3 h-3" />
              Reload Demo
            </button>
          </div>
        </div>
      )}

      {/* Main Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Business context */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-base shrink-0">
            {business?.name ? business.name[0].toUpperCase() : 'N'}
          </div>
          <div className="truncate">
            <div className="flex items-center gap-2">
              <h1 className="font-semibold text-slate-900 text-base truncate">
                {business?.name || 'My Business'}
              </h1>
              <span className="hidden md:inline-flex text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                {business?.category || 'Retail'}
              </span>
            </div>
            <p className="text-xs text-slate-500 flex items-center gap-2">
              <span>{business?.channel || 'Physical Store'}</span>
              <span>•</span>
              <span className="font-medium text-slate-700">{business?.currency || '₹ INR'}</span>
            </p>
          </div>
        </div>

        {/* Right: Quick Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => onNavigate('store')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition"
            title="Preview your public customer storefront"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-emerald-600" />
            <span className="hidden sm:inline">Customer Store</span>
            <span className="sm:hidden">Store</span>
          </button>

          <button
            onClick={() => onNavigate('ai')}
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200/60 transition"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            <span>Ask Nexora</span>
          </button>

          <button
            onClick={onOpenAddProduct}
            className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 transition shadow-xs"
          >
            <Plus className="w-3.5 h-3.5 text-slate-500" />
            <span>Add Product</span>
          </button>

          <button
            onClick={onOpenAddSale}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-xs transition"
          >
            <Plus className="w-4 h-4" />
            <span>Record Sale</span>
          </button>
        </div>
      </div>
    </header>
  );
}
