import React, { useState } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import {
  Settings as SettingsIcon,
  Building2,
  Lock,
  User,
  Bell,
  RefreshCw,
  Trash2,
  Download,
  CheckCircle2,
  Sparkles,
  AlertTriangle
} from 'lucide-react';

export function Settings() {
  const { user, business, updateBusiness, isDemo, exploreDemo, logout, showToast } = useAuth();

  // Business Profile Form
  const [name, setName] = useState(business?.name || '');
  const [category, setCategory] = useState(business?.category || 'Handmade');
  const [channel, setChannel] = useState(business?.channel || 'Instagram');
  const [currency, setCurrency] = useState(business?.currency || '₹ INR');
  const [defaultThreshold, setDefaultThreshold] = useState(String(business?.default_threshold || 5));
  const [savingBiz, setSavingBiz] = useState(false);

  // Password change form
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  // Notification toggles
  const [notifyLowStock, setNotifyLowStock] = useState(true);
  const [notifyDailyDigest, setNotifyDailyDigest] = useState(false);

  // Data reset confirmation
  const [resetting, setResetting] = useState(false);

  const handleSaveBusiness = async (e) => {
    e.preventDefault();
    try {
      setSavingBiz(true);
      const res = await api.business.settings({
        name: name.trim(),
        category,
        channel,
        currency,
        default_threshold: parseInt(defaultThreshold) || 5,
      });
      updateBusiness(res.business);
      showToast('Business settings updated successfully!');
    } catch (err) {
      showToast(err.message || 'Failed to update business settings', 'error');
    } finally {
      setSavingBiz(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      showToast('Password must be at least 6 characters', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('Passwords do not match', 'error');
      return;
    }
    try {
      setSavingPassword(true);
      await api.auth.resetPassword({ email: user?.email, newPassword });
      showToast('Password updated successfully!');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      showToast(err.message || 'Failed to update password', 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleResetData = async () => {
    if (!window.confirm('Are you sure you want to reset all data? This will permanently delete all products, sales, and conversation history.')) {
      return;
    }
    try {
      setResetting(true);
      const res = await api.business.reset();
      updateBusiness(res.business);
      showToast('Business data has been reset to an empty state.');
    } catch (err) {
      showToast(err.message || 'Failed to reset data', 'error');
    } finally {
      setResetting(false);
    }
  };

  const handleReloadDemo = async () => {
    try {
      setResetting(true);
      const res = await api.business.seedDemo();
      updateBusiness(res.business);
      showToast('Reloaded Bloom & Knot demo dataset successfully!');
    } catch (err) {
      showToast(err.message || 'Failed to seed demo data', 'error');
    } finally {
      setResetting(false);
    }
  };

  const handleExportBackup = async () => {
    try {
      const [pRes, sRes] = await Promise.all([
        api.products.list(),
        api.sales.list()
      ]);
      const backup = {
        exportDate: new Date().toISOString(),
        business,
        products: pRes.products,
        sales: sRes.sales
      };
      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(backup, null, 2));
      const link = document.createElement('a');
      link.setAttribute('href', dataStr);
      link.setAttribute('download', `nexora_backup_${business?.name?.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.json`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast('Backup JSON downloaded successfully!');
    } catch (err) {
      showToast('Failed to generate export backup', 'error');
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Settings &amp; Preferences</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Manage your business details, operating currency, account security, and datasets.
        </p>
      </div>

      {/* 1. Business Profile & Localization */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
          <Building2 className="w-5 h-5 text-indigo-600" />
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Business Profile &amp; Currency</h3>
            <p className="text-xs text-slate-500">Configure your business brand, category, and operating currency</p>
          </div>
        </div>

        <form onSubmit={handleSaveBusiness} className="space-y-4 pt-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Business Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Business Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 bg-white"
              >
                <option value="Handmade">Handmade</option>
                <option value="Retail">Retail</option>
                <option value="Food">Food</option>
                <option value="Fashion">Fashion</option>
                <option value="Beauty">Beauty</option>
                <option value="Services">Services</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Primary Selling Channel
              </label>
              <select
                value={channel}
                onChange={(e) => setChannel(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 bg-white"
              >
                <option value="Physical store">Physical store</option>
                <option value="Instagram">Instagram</option>
                <option value="WhatsApp">WhatsApp</option>
                <option value="Website">Website</option>
                <option value="Marketplace">Marketplace</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Currency
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 bg-white"
              >
                <option value="₹ INR">₹ INR (Indian Rupee)</option>
                <option value="$ USD">$ USD (US Dollar)</option>
                <option value="€ EUR">€ EUR (Euro)</option>
                <option value="£ GBP">£ GBP (British Pound)</option>
                <option value="C$ CAD">C$ CAD (Canadian Dollar)</option>
                <option value="A$ AUD">A$ AUD (Australian Dollar)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Default Low-Stock Threshold
              </label>
              <input
                type="number"
                min="1"
                value={defaultThreshold}
                onChange={(e) => setDefaultThreshold(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={savingBiz}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-semibold text-xs shadow-sm hover:bg-indigo-700 transition disabled:opacity-50"
            >
              {savingBiz ? 'Saving...' : 'Save Profile Changes'}
            </button>
          </div>
        </form>
      </div>

      {/* 2. Notification Preferences */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
          <Bell className="w-5 h-5 text-indigo-600" />
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Notification Preferences</h3>
            <p className="text-xs text-slate-500">Configure dashboard alerts and operational triggers</p>
          </div>
        </div>

        <div className="space-y-3 pt-2">
          <label className="flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:bg-slate-50/50 cursor-pointer transition">
            <div>
              <div className="text-xs font-semibold text-slate-900">Low-Stock Attention Alerts</div>
              <div className="text-[11px] text-slate-500">Highlight items on the dashboard when units drop below threshold</div>
            </div>
            <input
              type="checkbox"
              checked={notifyLowStock}
              onChange={(e) => setNotifyLowStock(e.target.checked)}
              className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
            />
          </label>

          <label className="flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:bg-slate-50/50 cursor-pointer transition">
            <div>
              <div className="text-xs font-semibold text-slate-900">Weekly Performance Digest</div>
              <div className="text-[11px] text-slate-500">Show period-over-period sales growth comparisons</div>
            </div>
            <input
              type="checkbox"
              checked={notifyDailyDigest}
              onChange={(e) => setNotifyDailyDigest(e.target.checked)}
              className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
            />
          </label>
        </div>
      </div>

      {/* 3. Account & Password */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
          <Lock className="w-5 h-5 text-indigo-600" />
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Account Security</h3>
            <p className="text-xs text-slate-500">Update your login password and review account identity</p>
          </div>
        </div>

        <div className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl">
          Logged in as: <strong className="text-slate-900">{user?.fullName}</strong> ({user?.email})
        </div>

        <form onSubmit={handlePasswordChange} className="space-y-4 pt-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                New Password
              </label>
              <input
                type="password"
                placeholder="At least 6 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Confirm New Password
              </label>
              <input
                type="password"
                placeholder="Repeat new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              />
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              disabled={savingPassword || !newPassword}
              className="px-5 py-2.5 rounded-xl bg-slate-800 text-white font-semibold text-xs shadow-sm hover:bg-slate-900 transition disabled:opacity-50"
            >
              {savingPassword ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>

      {/* 4. Data Management & Demo Controls */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
          <RefreshCw className="w-5 h-5 text-indigo-600" />
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Data Management &amp; Demo Controls</h3>
            <p className="text-xs text-slate-500">Export backups, reset to clean state, or reload demo dataset</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          {/* Export JSON */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between space-y-3">
            <div>
              <h4 className="text-xs font-bold text-slate-900">Backup Export</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">Download your catalog and sales records in JSON format.</p>
            </div>
            <button
              onClick={handleExportBackup}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export JSON Backup</span>
            </button>
          </div>

          {/* Reload Bloom & Knot Demo */}
          <div className="p-4 rounded-xl border border-indigo-200 bg-indigo-50/40 flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center gap-1">
                <h4 className="text-xs font-bold text-indigo-950">Reload Demo Dataset</h4>
                <Sparkles className="w-3 h-3 text-indigo-600" />
              </div>
              <p className="text-[11px] text-indigo-800/80 mt-0.5">Re-seed Bloom &amp; Knot sample data (5 products, 40+ sales).</p>
            </div>
            <button
              onClick={handleReloadDemo}
              disabled={resetting}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition disabled:opacity-50"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{resetting ? 'Loading...' : 'Reload Demo Data'}</span>
            </button>
          </div>

          {/* Reset Clean */}
          <div className="p-4 rounded-xl border border-rose-200 bg-rose-50/40 flex flex-col justify-between space-y-3">
            <div>
              <h4 className="text-xs font-bold text-rose-950">Reset to Empty State</h4>
              <p className="text-[11px] text-rose-800/80 mt-0.5">Wipe all sample products and sales to start fresh with real data.</p>
            </div>
            <button
              onClick={handleResetData}
              disabled={resetting}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-rose-700 bg-white hover:bg-rose-50 border border-rose-200 transition disabled:opacity-50"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Reset All Records</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
