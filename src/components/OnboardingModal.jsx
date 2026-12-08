import React, { useState } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { Building2, Sparkles, ArrowRight, Check } from 'lucide-react';

export function OnboardingModal({ isOpen, onComplete }) {
  const { business, updateBusiness, showToast } = useAuth();
  const [step, setStep] = useState(1);
  const [name, setName] = useState(business?.name || '');
  const [category, setCategory] = useState(business?.category || 'Handmade');
  const [channel, setChannel] = useState(business?.channel || 'Instagram');
  const [currency, setCurrency] = useState(business?.currency || '₹ INR');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const categories = [
    { id: 'Handmade', label: 'Handmade', icon: '🧶' },
    { id: 'Retail', label: 'Retail Store', icon: '🏪' },
    { id: 'Food', label: 'Food & Bakery', icon: '🥐' },
    { id: 'Fashion', label: 'Fashion & Apparel', icon: '👗' },
    { id: 'Beauty', label: 'Beauty & Skincare', icon: '✨' },
    { id: 'Services', label: 'Services', icon: '💼' },
    { id: 'Other', label: 'Other', icon: '📦' },
  ];

  const channels = [
    { id: 'Physical store', label: 'Physical Store', desc: 'Brick & mortar storefront' },
    { id: 'Instagram', label: 'Instagram', desc: 'DMs, stories, posts' },
    { id: 'WhatsApp', label: 'WhatsApp Business', desc: 'Chat catalogues & orders' },
    { id: 'Website', label: 'Online Website', desc: 'Direct e-commerce website' },
    { id: 'Marketplace', label: 'Online Marketplace', desc: 'Amazon, Flipkart, Etsy' },
    { id: 'Other', label: 'Other Channel', desc: 'Pop-ups, word-of-mouth' },
  ];

  const currencies = [
    { id: '₹ INR', label: '₹ INR (Indian Rupee)' },
    { id: '$ USD', label: '$ USD (US Dollar)' },
    { id: '€ EUR', label: '€ EUR (Euro)' },
    { id: '£ GBP', label: '£ GBP (British Pound)' },
    { id: 'C$ CAD', label: 'C$ CAD (Canadian Dollar)' },
    { id: 'A$ AUD', label: 'A$ AUD (Australian Dollar)' },
  ];

  const handleFinish = async () => {
    try {
      setSubmitting(true);
      const res = await api.business.onboarding({
        name: name.trim() || 'My Business',
        category,
        channel,
        currency,
      });
      updateBusiness(res.business);
      showToast('Welcome to Nexora! Your workspace is ready.');
      if (onComplete) onComplete();
    } catch (err) {
      showToast(err.message || 'Failed to complete onboarding', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSkip = () => {
    handleFinish();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden transform transition-all animate-in zoom-in-95 duration-200">
        {/* Progress Bar */}
        <div className="h-1.5 w-full bg-slate-100 flex">
          <div
            className="h-full bg-indigo-600 transition-all duration-300"
            style={{ width: `${(step / 3) * 100}%` }}
          />
        </div>

        <div className="p-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-indigo-50 text-indigo-700 font-bold text-xs flex items-center justify-center">
                {step}
              </span>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Step {step} of 3
              </span>
            </div>
            <button
              onClick={handleSkip}
              className="text-xs text-slate-400 hover:text-slate-600 font-medium transition"
            >
              Skip optional steps
            </button>
          </div>

          {/* STEP 1: Business Name & Category */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-slate-900">What is your business name?</h2>
                <p className="text-xs text-slate-500 mt-1">
                  Nexora will personalize your intelligence dashboard with this name.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                  Business Name *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Bloom & Knot, Sunrise Cafe, Bella Crafts"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 text-base focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                  Select Category
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {categories.map((c) => {
                    const isSelected = category === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setCategory(c.id)}
                        className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition ${
                          isSelected
                            ? 'border-indigo-600 bg-indigo-50/70 text-indigo-950 font-semibold shadow-xs'
                            : 'border-slate-200 hover:border-slate-300 text-slate-700 bg-white'
                        }`}
                      >
                        <span className="text-lg">{c.icon}</span>
                        <span className="text-xs">{c.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  disabled={!name.trim()}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 text-white font-semibold text-xs shadow-sm hover:bg-indigo-700 disabled:opacity-50 transition"
                >
                  <span>Continue</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Primary Selling Channel */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Where do you sell most?</h2>
                <p className="text-xs text-slate-500 mt-1">
                  Helps Nexora optimize channel insights for your sales velocity.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {channels.map((ch) => {
                  const isSelected = channel === ch.id;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => setChannel(ch.id)}
                      className={`p-3.5 rounded-xl border text-left transition ${
                        isSelected
                          ? 'border-indigo-600 bg-indigo-50/70 text-indigo-950 font-semibold'
                          : 'border-slate-200 hover:border-slate-300 text-slate-700 bg-white'
                      }`}
                    >
                      <div className="text-xs font-semibold">{ch.label}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{ch.desc}</div>
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-2.5 text-xs text-slate-600 hover:text-slate-900 font-semibold"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 text-white font-semibold text-xs shadow-sm hover:bg-indigo-700 transition"
                >
                  <span>Next Step</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Currency & Final Review */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Select your currency</h2>
                <p className="text-xs text-slate-500 mt-1">
                  All sales, revenues, and inventory calculations will use this symbol.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                  Operating Currency
                </label>
                <div className="space-y-2">
                  {currencies.map((curr) => {
                    const isSelected = currency === curr.id;
                    return (
                      <button
                        key={curr.id}
                        type="button"
                        onClick={() => setCurrency(curr.id)}
                        className={`w-full p-3 rounded-xl border text-left flex items-center justify-between transition ${
                          isSelected
                            ? 'border-indigo-600 bg-indigo-50/70 text-indigo-950 font-semibold'
                            : 'border-slate-200 hover:border-slate-300 text-slate-700 bg-white'
                        }`}
                      >
                        <span className="text-xs">{curr.label}</span>
                        {isSelected && <Check className="w-4 h-4 text-indigo-600" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-4 py-2.5 text-xs text-slate-600 hover:text-slate-900 font-semibold"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleFinish}
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-indigo-600 text-white font-semibold text-xs shadow-md shadow-indigo-100 hover:bg-indigo-700 transition disabled:opacity-50"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{submitting ? 'Setting up...' : 'Enter Nexora Workspace'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
