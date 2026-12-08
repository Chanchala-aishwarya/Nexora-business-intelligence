import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';
import { X, Lock, Mail, User, Sparkles, ArrowRight, ShieldCheck, KeyRound } from 'lucide-react';

export function AuthModal({ isOpen, onClose, initialMode = 'login', onGoToStore }) {
  const { login, register, exploreDemo, showToast } = useAuth();
  const [role, setRole] = useState('owner'); // 'owner' | 'customer'
  const [mode, setMode] = useState(initialMode); // 'login', 'signup', 'reset'
  const [customerPhone, setCustomerPhone] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleOpenStore = () => {
    onClose();
    if (onGoToStore) {
      onGoToStore();
    } else {
      window.location.href = '/?store=1';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'signup') {
        if (!fullName.trim()) throw new Error('Please enter your full name');
        if (!email.trim() || !password) throw new Error('Email and password are required');
        await register(fullName, email, password);
        onClose();
      } else if (mode === 'login') {
        if (!email.trim() || !password) throw new Error('Email and password are required');
        await login(email, password);
        onClose();
      } else if (mode === 'reset') {
        if (!email.trim()) throw new Error('Please enter your account email');
        const res = await api.auth.resetPassword({ email, newPassword });
        showToast(res.message || 'Password update processed successfully!');
        setMode('login');
      }
    } catch (err) {
      setError(err.message || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoClick = async () => {
    try {
      setLoading(true);
      await exploreDemo();
      onClose();
    } catch (err) {
      setError('Failed to launch demo');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden transform transition-all animate-in zoom-in-95 duration-200">
        {/* Top Header */}
        <div className="p-6 pb-0 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold text-sm">
              N
            </div>
            <span className="font-bold text-slate-900 text-lg">Nexora</span>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Top Role Selector */}
        <div className="px-6 pt-4">
          <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-semibold text-slate-600">
            <button
              onClick={() => { setRole('owner'); setError(''); }}
              className={`flex-1 py-2 rounded-lg transition ${
                role === 'owner' ? 'bg-white text-indigo-700 shadow-xs font-bold' : 'hover:text-slate-900'
              }`}
            >
              💼 Business Owner
            </button>
            <button
              onClick={() => { setRole('customer'); setError(''); }}
              className={`flex-1 py-2 rounded-lg transition ${
                role === 'customer' ? 'bg-white text-indigo-700 shadow-xs font-bold' : 'hover:text-slate-900'
              }`}
            >
              🛍️ Customer / Shopper
            </button>
          </div>
        </div>

        {role === 'customer' ? (
          /* Customer Portal inside Modal */
          <div className="p-6 space-y-4">
            <div className="rounded-2xl border border-indigo-100 bg-indigo-50/70 p-4 space-y-2">
              <div className="flex items-center gap-2 text-indigo-900 font-bold text-sm">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                <span>Shop Handcrafted Goods</span>
              </div>
              <p className="text-xs text-indigo-800/80 leading-relaxed">
                Browse our catalog directly as a shopper. View <strong>🔥 Highest-Selling Products</strong>, <strong>💎 Hidden Gems</strong>, and <strong>⭐ Best Handcrafted Picks</strong>.
              </p>
            </div>

            <button
              type="button"
              onClick={handleOpenStore}
              className="w-full py-3 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-100 transition flex items-center justify-center gap-2"
            >
              <span>Explore Storefront &amp; Buy Now</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="text-[11px] text-slate-500 text-center">
              Direct checkout • Instant order placement • WhatsApp confirmations
            </div>
          </div>
        ) : (
          /* Owner Mode inside Modal */
          <>
            {/* Tab Selector */}
            <div className="px-6 pt-2">
              <div className="flex bg-slate-50 border border-slate-200/80 p-1 rounded-xl text-xs font-semibold text-slate-600">
                <button
                  onClick={() => { setMode('login'); setError(''); }}
                  className={`flex-1 py-1.5 rounded-lg transition ${
                    mode === 'login' ? 'bg-white text-slate-900 shadow-xs' : 'hover:text-slate-900'
                  }`}
                >
                  Log In
                </button>
                <button
                  onClick={() => { setMode('signup'); setError(''); }}
                  className={`flex-1 py-1.5 rounded-lg transition ${
                    mode === 'signup' ? 'bg-white text-slate-900 shadow-xs' : 'hover:text-slate-900'
                  }`}
                >
                  Sign Up Free
                </button>
              </div>
            </div>

            {/* Form Body */}
            <form onSubmit={handleSubmit} className="p-6 pt-4 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
              {error}
            </div>
          )}

          {mode === 'signup' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Your Full Name *
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  placeholder="e.g. Priya Sharma"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                  required
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Email Address *
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="email"
                placeholder="name@business.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                required
              />
            </div>
          </div>

          {mode !== 'reset' && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Password *
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => { setMode('reset'); setError(''); }}
                    className="text-[11px] text-indigo-600 hover:text-indigo-800 font-semibold"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                  required
                />
              </div>
            </div>
          )}

          {mode === 'reset' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                New Password (Optional)
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="password"
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                />
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                Leave blank to receive email reset instructions, or enter a new password directly.
              </p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-100 transition disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <span>
              {loading
                ? 'Processing...'
                : mode === 'signup'
                ? 'Create Free Account'
                : mode === 'login'
                ? 'Log In to Workspace'
                : 'Reset Password'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {/* Quick Demo Access Divider */}
          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-3 text-slate-400 font-semibold tracking-wider">or instant preview</span>
            </div>
          </div>

          {/* Instant 1-Click Demo Button */}
          <button
            type="button"
            onClick={handleDemoClick}
            disabled={loading}
            className="w-full py-2.5 rounded-xl text-xs font-semibold text-indigo-700 bg-indigo-50/80 hover:bg-indigo-100 border border-indigo-200/80 transition flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-indigo-600" />
            <span>Explore Bloom & Knot Demo (Instant)</span>
          </button>
        </form>

        {/* Footer Security Badge */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Strict data isolation: Each business owner only accesses their own records.</span>
        </div>
        </>
        )}
      </div>
    </div>
  );
}
