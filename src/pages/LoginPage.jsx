import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';
import {
  ArrowRight,
  Sparkles,
  Lock,
  Mail,
  User,
  ShieldCheck,
  Store,
  BarChart3,
  PackageCheck,
  MessageSquareText,
  CheckCircle2,
  KeyRound,
} from 'lucide-react';

export function LoginPage({ initialMode = 'login', onBackToHome, onGoToStore }) {
  const { login, register, exploreDemo, showToast } = useAuth();
  const urlParams = new URLSearchParams(window.location.search);
  const [role, setRole] = useState(urlParams.get('role') === 'customer' ? 'customer' : 'owner'); // 'owner' | 'customer'
  const [mode, setMode] = useState(initialMode); // 'login' | 'signup' | 'reset' for owner; 'browse' | 'track' for customer
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerOrders, setCustomerOrders] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleOwnerSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'signup') {
        if (!fullName.trim()) throw new Error('Please enter your full name');
        if (!email.trim() || !password) throw new Error('Email and password are required');
        await register(fullName, email, password);
        window.history.pushState({}, '', '/');
        window.location.reload();
      } else if (mode === 'login') {
        if (!email.trim() || !password) throw new Error('Email and password are required');
        await login(email, password);
        window.history.pushState({}, '', '/');
        window.location.reload();
      } else if (mode === 'reset') {
        if (!email.trim()) throw new Error('Please enter your account email');
        const res = await api.auth.resetPassword({ email, newPassword });
        showToast(res.message || 'Password update processed successfully!');
        setMode('login');
        setPassword('');
        setNewPassword('');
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
      window.history.pushState({}, '', '/');
      window.location.reload();
    } catch (err) {
      setError('Failed to launch demo');
    } finally {
      setLoading(false);
    }
  };

  const handleNavigateToStore = () => {
    if (customerName.trim() || customerPhone.trim()) {
      localStorage.setItem('nexora_customer_name', customerName.trim());
      localStorage.setItem('nexora_customer_phone', customerPhone.trim());
    }
    if (onGoToStore) {
      onGoToStore();
    } else {
      window.location.href = '/?store=1';
    }
  };

  const handleLookupOrders = async (e) => {
    e.preventDefault();
    if (!customerPhone.trim()) {
      setError('Please enter your WhatsApp or phone number to look up your orders.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const data = await api.store.getOrders({ phone: customerPhone.trim() });
      setCustomerOrders(data.orders || []);
      if (data.orders?.length === 0) {
        showToast('No orders found for this phone number yet.');
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch order history.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <header className="border-b border-slate-200/80 bg-white/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <button
            type="button"
            onClick={onBackToHome}
            className="flex items-center gap-3 hover:opacity-90 transition"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-700 via-indigo-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-indigo-100">
              <Store className="w-5 h-5" />
            </div>
            <div className="text-left">
              <div className="font-bold text-lg text-slate-900">Nexora</div>
              <div className="text-[10px] uppercase tracking-[0.16em] text-slate-500">Business &amp; Commerce</div>
            </div>
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleNavigateToStore}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200/70 transition flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span>Customer Storefront</span>
            </button>
            <button
              type="button"
              onClick={onBackToHome}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 hover:text-slate-900 transition"
            >
              Back to home
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-14">
        {/* Top Role Selector Banner */}
        <div className="max-w-2xl mx-auto mb-8 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-xs flex gap-2">
          <button
            type="button"
            onClick={() => { setRole('owner'); setError(''); }}
            className={`flex-1 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 ${
              role === 'owner'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Store className="w-4 h-4" />
            <span>💼 Business Owner Portal</span>
          </button>

          <button
            type="button"
            onClick={() => { setRole('customer'); setError(''); setMode('browse'); }}
            className={`flex-1 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 ${
              role === 'customer'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>🛍️ Customer &amp; Shopper Access</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-8 items-start">
          {/* Left Contextual Column */}
          {role === 'owner' ? (
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 border border-indigo-200/70 text-[11px] font-semibold text-indigo-700 uppercase tracking-[0.14em]">
                <Sparkles className="w-3.5 h-3.5" />
                Merchant Intelligence Workspace
              </div>

              <div className="space-y-4">
                <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight tracking-tight text-slate-900">
                  Your business numbers, <span className="text-indigo-600">crystal clear.</span>
                </h1>
                <p className="max-w-xl text-base text-slate-600 leading-relaxed">
                  Manage inventory, track customer sales velocity, forecast stockouts, and ask Nexora AI about your actual margins — without complicated spreadsheets.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                  <BarChart3 className="w-5 h-5 text-indigo-600 mb-3" />
                  <div className="text-sm font-bold text-slate-900">Live KPIs</div>
                  <p className="text-[11px] text-slate-500 mt-1">Revenue and profit margins at a glance</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                  <PackageCheck className="w-5 h-5 text-emerald-600 mb-3" />
                  <div className="text-sm font-bold text-slate-900">Inventory Watch</div>
                  <p className="text-[11px] text-slate-500 mt-1">Real-time stock deduction on customer orders</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                  <MessageSquareText className="w-5 h-5 text-amber-600 mb-3" />
                  <div className="text-sm font-bold text-slate-900">Ask Nexora AI</div>
                  <p className="text-[11px] text-slate-500 mt-1">Grounded business advisor for next steps</p>
                </div>
              </div>

              <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-4 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" />
                <div className="text-sm text-emerald-900">
                  <div className="font-bold">Confidential Margin Protection</div>
                  <div className="text-[11px] text-emerald-800/80 mt-1">
                    Your wholesale cost prices (COGS), profit margins (60–70%), and business revenue remain strictly private to you and are never exposed to public shoppers.
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200/70 text-[11px] font-semibold text-amber-800 uppercase tracking-[0.14em]">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                Customer Direct Storefront
              </div>

              <div className="space-y-4">
                <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight tracking-tight text-slate-900">
                  Discover <span className="text-indigo-600">bestsellers &amp; hidden gems.</span>
                </h1>
                <p className="max-w-xl text-base text-slate-600 leading-relaxed">
                  Support micro-artisan businesses directly. Explore customer-favorite top sellers, discover underrated handmade gems, and get instant personalized gift recommendations.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                  <div className="text-2xl mb-2">🔥</div>
                  <div className="text-sm font-bold text-slate-900">#1 Best Sellers</div>
                  <p className="text-[11px] text-slate-500 mt-1">See what other happy customers are buying most</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                  <div className="text-2xl mb-2">💎</div>
                  <div className="text-sm font-bold text-slate-900">Hidden Gems</div>
                  <p className="text-[11px] text-slate-500 mt-1">Rare artisan crafts crafted in exclusive small batches</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                  <div className="text-2xl mb-2">⭐</div>
                  <div className="text-sm font-bold text-slate-900">AI Recommendations</div>
                  <p className="text-[11px] text-slate-500 mt-1">Find standout products based on sales and availability</p>
                </div>
              </div>

              <div className="rounded-2xl border border-indigo-100 bg-indigo-50/70 p-4 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-indigo-600 mt-0.5 shrink-0" />
                <div className="text-sm text-indigo-950">
                  <div className="font-bold">Direct Maker Support</div>
                  <div className="text-[11px] text-indigo-800/80 mt-1">
                    Every order goes directly to the handmade maker. Check out easily with zero commission markups and track your delivery status anytime.
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Right Card */}
          <div className="bg-white/95 border border-slate-200 shadow-2xl rounded-3xl overflow-hidden">
            {role === 'owner' ? (
              /* Merchant Authentication Card */
              <>
                <div className="p-5 border-b border-slate-100 bg-slate-50/60">
                  <div className="flex gap-2 bg-slate-100 p-1 rounded-xl text-xs font-semibold text-slate-600">
                    {['login', 'signup', 'reset'].map((value) => {
                      const label = value === 'login' ? 'Log In' : value === 'signup' ? 'Sign Up' : 'Reset';
                      const active = mode === value;
                      return (
                        <button
                          key={value}
                          type="button"
                          onClick={() => { setMode(value); setError(''); }}
                          className={`flex-1 py-2 rounded-lg transition ${active ? 'bg-white text-slate-900 shadow-xs' : 'hover:text-slate-900'}`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <form onSubmit={handleOwnerSubmit} className="p-6 space-y-4">
                  {error && (
                    <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 font-medium">
                      {error}
                    </div>
                  )}

                  {mode === 'signup' && (
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-slate-700 mb-1.5">Business Owner Name</label>
                      <div className="relative">
                        <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                        <input
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Priya Sharma"
                          className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                          required
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-slate-700 mb-1.5">Email address</label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@business.com"
                        className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                        required
                      />
                    </div>
                  </div>

                  {mode !== 'reset' && (
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-slate-700">Password</label>
                        {mode === 'login' && (
                          <button
                            type="button"
                            onClick={() => { setMode('reset'); setError(''); }}
                            className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800"
                          >
                            Forgot password?
                          </button>
                        )}
                      </div>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                        <input
                          type="password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                          required
                        />
                      </div>
                    </div>
                  )}

                  {mode === 'reset' && (
                    <div>
                      <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-slate-700 mb-1.5">New password</label>
                      <div className="relative">
                        <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                        <input
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="Enter new password"
                          className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                        />
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-100 disabled:opacity-50 transition flex items-center justify-center gap-2"
                  >
                    <span>
                      {loading
                        ? 'Processing...'
                        : mode === 'signup'
                          ? 'Create business workspace'
                          : mode === 'login'
                            ? 'Log in to business workspace'
                            : 'Reset password'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <div className="relative my-2">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-slate-200" />
                    </div>
                    <div className="relative flex justify-center">
                      <span className="bg-white px-3 text-[10px] uppercase tracking-[0.16em] text-slate-400 font-semibold">or explore instant preview</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleDemoClick}
                    disabled={loading}
                    className="w-full py-2.5 rounded-xl text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 transition flex items-center justify-center gap-2"
                  >
                    <Sparkles className="w-4 h-4 text-indigo-600" />
                    <span>Explore Bloom &amp; Knot Demo (Owner Workspace)</span>
                  </button>
                </form>

                <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Strict merchant isolation: Your private financials remain confidential
                </div>
              </>
            ) : (
              /* Customer & Shopper Card */
              <>
                <div className="p-5 border-b border-slate-100 bg-slate-50/60">
                  <div className="flex gap-2 bg-slate-100 p-1 rounded-xl text-xs font-semibold text-slate-600">
                    <button
                      type="button"
                      onClick={() => { setMode('browse'); setError(''); }}
                      className={`flex-1 py-2 rounded-lg transition ${mode === 'browse' ? 'bg-white text-slate-900 shadow-xs' : 'hover:text-slate-900'}`}
                    >
                      🛍️ Browse &amp; Shop
                    </button>
                    <button
                      type="button"
                      onClick={() => { setMode('track'); setError(''); }}
                      className={`flex-1 py-2 rounded-lg transition ${mode === 'track' ? 'bg-white text-slate-900 shadow-xs' : 'hover:text-slate-900'}`}
                    >
                      📦 Track Orders
                    </button>
                  </div>
                </div>

                <div className="p-6 space-y-4">
                  {error && (
                    <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 font-medium">
                      {error}
                    </div>
                  )}

                  {mode === 'browse' ? (
                    <div className="space-y-4">
                      <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4 space-y-2">
                        <div className="flex items-center gap-2 text-indigo-900 font-bold text-sm">
                          <Sparkles className="w-4 h-4 text-indigo-600" />
                          <span>Shopper Quick Access</span>
                        </div>
                        <p className="text-xs text-indigo-800/80 leading-relaxed">
                          Enter your details below to save your shopper profile for faster checkout and order tracking, or browse immediately as a guest.
                        </p>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-slate-700 mb-1.5">Your Name (Optional)</label>
                        <div className="relative">
                          <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                          <input
                            type="text"
                            value={customerName}
                            onChange={(e) => setCustomerName(e.target.value)}
                            placeholder="e.g. Ananya Patel"
                            className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-slate-700 mb-1.5">WhatsApp / Phone (Optional)</label>
                        <div className="relative">
                          <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                          <input
                            type="text"
                            value={customerPhone}
                            onChange={(e) => setCustomerPhone(e.target.value)}
                            placeholder="+91 98201 44521"
                            className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                          />
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleNavigateToStore}
                        className="w-full py-3.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-100 transition flex items-center justify-center gap-2"
                      >
                        <span>Enter Storefront &amp; Explore Catalog</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>

                      <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-1.5 text-xs text-slate-600">
                        <div className="font-bold text-slate-800 text-[11px] uppercase tracking-wider">What you'll find inside:</div>
                        <div className="flex items-center gap-2">
                          <span className="text-base">🔥</span>
                          <span><strong>Highest-Selling Products:</strong> Crowd-verified bestsellers</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-base">💎</span>
                          <span><strong>Least-Selling Hidden Gems:</strong> Rare small-batch discoveries</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-base">⭐</span>
                          <span><strong>Nexora AI Top Pick:</strong> The standout artisan gift pick</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* Customer Order Tracking Tab */
                    <div className="space-y-4">
                      <form onSubmit={handleLookupOrders} className="space-y-3">
                        <div>
                          <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-slate-700 mb-1.5">Registered WhatsApp / Phone Number *</label>
                          <input
                            type="text"
                            value={customerPhone}
                            onChange={(e) => setCustomerPhone(e.target.value)}
                            placeholder="Enter the number used when ordering"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                            required
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={loading}
                          className="w-full py-2.5 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition flex items-center justify-center gap-2"
                        >
                          <span>{loading ? 'Searching orders...' : 'Find My Orders'}</span>
                        </button>
                      </form>

                      {customerOrders && (
                        <div className="space-y-2.5 pt-2 border-t border-slate-200">
                          <div className="text-xs font-bold text-slate-800 flex items-center justify-between">
                            <span>Found {customerOrders.length} order(s)</span>
                            <span className="text-[11px] text-slate-500">{customerPhone}</span>
                          </div>

                          {customerOrders.length === 0 ? (
                            <p className="text-xs text-slate-500 text-center py-4">
                              No orders found with this phone number.
                            </p>
                          ) : (
                            <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
                              {customerOrders.map((ord) => (
                                <div key={ord.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs space-y-1">
                                  <div className="flex items-center justify-between font-bold text-slate-900">
                                    <span>{ord.orderNumber}</span>
                                    <span className="text-emerald-700">₹{ord.totalAmount.toFixed(2)}</span>
                                  </div>
                                  <div className="text-slate-600">
                                    {ord.quantity}x {ord.productName} ({ord.category})
                                  </div>
                                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                                    <span>Placed on: {ord.saleDate}</span>
                                    <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold">Confirmed</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={handleNavigateToStore}
                        className="w-full py-2.5 rounded-xl text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 transition"
                      >
                        Continue to Store Catalog
                      </button>
                    </div>
                  )}
                </div>

                <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Direct artisan shopping: Free instant access to public collections
                </div>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
