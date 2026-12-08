import React from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Sparkles,
  BarChart3,
  TrendingUp,
  Boxes,
  DollarSign,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Layers,
  ChevronRight,
  Bot
} from 'lucide-react';

export function LandingPage({ onOpenAuth, onGoToStore }) {
  const { exploreDemo } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      {/* Navigation */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-700 via-indigo-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-indigo-100">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
            </div>
            <div>
              <span className="font-bold text-slate-900 tracking-tight text-xl">Nexora</span>
              <span className="hidden sm:inline-block ml-2 text-[11px] font-medium text-slate-500">
                Business &amp; Storefront
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={onGoToStore}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-amber-900 bg-amber-50 hover:bg-amber-100 border border-amber-200/70 transition"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>🛍️ Customer Store</span>
            </button>
            <button
              onClick={() => onOpenAuth('login')}
              className="text-xs font-semibold text-slate-700 hover:text-slate-900 px-3 py-2 transition"
            >
              Log In
            </button>
            <button
              onClick={exploreDemo}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200/60 transition"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span>Explore Demo</span>
            </button>
            <button
              onClick={() => onOpenAuth('signup')}
              className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm shadow-indigo-100 transition"
            >
              Start Free
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28 border-b border-slate-200/60 bg-gradient-to-b from-white to-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Left Hero Content */}
            <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 border border-indigo-200/60 text-xs font-semibold text-indigo-700">
                <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                <span>AI-Powered Business Intelligence + Public Customer Storefront</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
                Turn data into your <span className="text-indigo-600">next move.</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mx-auto lg:mx-0">
                Empower your micro-business with intelligent stock tracking, confidential profit margins, and a beautiful public storefront showcasing your <strong>bestsellers</strong> and <strong>underrated hidden gems</strong>.
              </p>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-2">
                <button
                  onClick={() => onOpenAuth('signup')}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl font-semibold text-sm text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-200 transition flex items-center justify-center gap-2"
                >
                  <span>Business Owner Start</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={onGoToStore}
                  className="w-full sm:w-auto px-5 py-3 rounded-xl font-semibold text-sm text-indigo-900 bg-amber-50 hover:bg-amber-100 border border-amber-200 shadow-xs transition flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  <span>Shop Customer Catalog</span>
                </button>
                <button
                  onClick={exploreDemo}
                  className="w-full sm:w-auto px-5 py-3 rounded-xl font-semibold text-sm text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 shadow-xs transition flex items-center justify-center gap-2"
                >
                  <span>Explore Demo</span>
                </button>
              </div>

              {/* Micro-guarantee */}
              <div className="flex items-center justify-center lg:justify-start gap-4 text-xs text-slate-500 pt-2">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Free demo preloaded
                </span>
                <span>•</span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Multi-currency support
                </span>
                <span>•</span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Strictly private data
                </span>
              </div>
            </div>

            {/* Right Realistic Dashboard Preview Mockup */}
            <div className="lg:col-span-6 relative">
              <div className="rounded-2xl bg-white p-4 sm:p-5 shadow-2xl border border-slate-200/90 relative z-10 transition-transform duration-300 hover:scale-[1.01]">
                {/* Mockup Header */}
                <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-400" />
                    <div className="w-3 h-3 rounded-full bg-amber-400" />
                    <div className="w-3 h-3 rounded-full bg-emerald-400" />
                    <span className="ml-2 text-xs font-semibold text-slate-700">Nexora Business Intelligence</span>
                  </div>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                    Bloom & Knot (Demo)
                  </span>
                </div>

                {/* Mockup KPI Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-4">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="text-[11px] text-slate-500 font-medium">30D Revenue</div>
                    <div className="text-base font-bold text-slate-900 mt-0.5">₹26,475</div>
                    <div className="text-[10px] text-emerald-600 font-semibold mt-0.5">↑ 18.4%</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="text-[11px] text-slate-500 font-medium">Est. Profit</div>
                    <div className="text-base font-bold text-emerald-700 mt-0.5">₹16,705</div>
                    <div className="text-[10px] text-slate-500 font-medium mt-0.5">63.1% margin</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="text-[11px] text-slate-500 font-medium">Units Sold</div>
                    <div className="text-base font-bold text-slate-900 mt-0.5">148</div>
                    <div className="text-[10px] text-slate-500 font-medium mt-0.5">40 orders</div>
                  </div>
                  <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/60">
                    <div className="text-[11px] text-amber-800 font-medium">Low Stock</div>
                    <div className="text-base font-bold text-amber-900 mt-0.5">2 items</div>
                    <div className="text-[10px] text-amber-700 font-medium mt-0.5">Action needed</div>
                  </div>
                </div>

                {/* Mockup Visual Trend Preview */}
                <div className="p-3.5 rounded-xl bg-indigo-50/40 border border-indigo-100/70 mb-3">
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-semibold text-slate-900">Revenue & Profit Trajectory</span>
                    <span className="text-[11px] text-indigo-700 font-medium">Last 30 Days</span>
                  </div>
                  {/* Visual simulated bar chart sparkline */}
                  <div className="flex items-end gap-1.5 h-16 pt-2">
                    {[35, 45, 30, 65, 80, 50, 70, 90, 85, 95, 60, 100].map((h, i) => (
                      <div key={i} className="flex-1 flex flex-col items-center gap-1">
                        <div
                          className="w-full bg-indigo-600 rounded-t-sm"
                          style={{ height: `${h}%` }}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Mockup Insight Pill */}
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200/80 flex items-start gap-2.5">
                  <Sparkles className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                  <div className="text-xs text-emerald-950">
                    <span className="font-bold">Nexora Insight:</span> "Crochet Flower delivers 69% profit margin per unit. High sales velocity suggests restock before weekend."
                  </div>
                </div>
              </div>

              {/* Decorative background glow */}
              <div className="absolute -top-6 -right-6 w-72 h-72 bg-indigo-200/40 rounded-full blur-3xl pointer-events-none" />
            </div>
          </div>
        </div>
      </section>

      {/* Feature Section (5 Core Features) */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
            <h2 className="text-xs font-bold text-indigo-600 uppercase tracking-widest">
              Built For Independent Businesses
            </h2>
            <p className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Simple business intelligence, without the corporate complexity.
            </p>
            <p className="text-slate-600 text-sm sm:text-base">
              Traditional ERP tools are built for enterprises with accounting teams. Nexora gives micro and small business owners clear answers in seconds.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Feature 1: Sales Intelligence */}
            <div className="p-6 rounded-2xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:border-indigo-200 hover:shadow-md transition">
              <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center mb-4 text-xl">
                📊
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2">Sales Intelligence</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Log transactions quickly and monitor daily, weekly, and monthly sales volume. Understand revenue growth rates and filter by product or category.
              </p>
            </div>

            {/* Feature 2: Profit Insights */}
            <div className="p-6 rounded-2xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:border-indigo-200 hover:shadow-md transition">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-4 text-xl">
                💰
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2">Profit Insights</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Automatically calculate estimated net profit per product (Price – Cost) and overall gross margins. Know exactly which products make you money.
              </p>
            </div>

            {/* Feature 3: Inventory Intelligence */}
            <div className="p-6 rounded-2xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:border-indigo-200 hover:shadow-md transition">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center mb-4 text-xl">
                📦
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2">Inventory Intelligence</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Automated stock health indicators (Healthy, Low Stock, Out of Stock). Set custom reorder thresholds and view total capital tied up in stock.
              </p>
            </div>

            {/* Feature 4: Demand Forecasting */}
            <div className="p-6 rounded-2xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:border-indigo-200 hover:shadow-md transition">
              <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center mb-4 text-xl">
                📈
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2">Demand Forecasting</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Statistical run-rate estimates for next-week demand based on recent sales velocity. Clear data limitations and days-to-stockout warnings.
              </p>
            </div>

            {/* Feature 5: AI Business Assistant */}
            <div className="p-6 rounded-2xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:border-indigo-200 hover:shadow-md transition lg:col-span-2">
              <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center mb-4 text-xl">
                🤖
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2">AI Business Assistant ("Ask Nexora")</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Ask natural questions about your business in plain English. Strictly grounded in your actual recorded data: never invents sales, profit, or inventory numbers. Distinguishes between recorded metrics, calculations, and recommendations.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works (4 Steps) */}
      <section className="py-20 bg-slate-50 border-t border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-xs font-bold text-indigo-600 uppercase tracking-widest mb-2">
              How It Works
            </h2>
            <p className="text-3xl font-extrabold text-slate-900">
              From everyday records to smart decisions in four steps
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs relative">
              <div className="text-xs font-bold text-indigo-600 uppercase tracking-wider mb-2">01</div>
              <h4 className="text-sm font-bold text-slate-900 mb-1.5">Connect your data</h4>
              <p className="text-xs text-slate-600">
                Add products, selling prices, unit costs, and record everyday sales transactions.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs relative">
              <div className="text-xs font-bold text-indigo-600 uppercase tracking-wider mb-2">02</div>
              <h4 className="text-sm font-bold text-slate-900 mb-1.5">Nexora analyses it</h4>
              <p className="text-xs text-slate-600">
                The platform computes profit margins, stock health, and sales velocity patterns automatically.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs relative">
              <div className="text-xs font-bold text-indigo-600 uppercase tracking-wider mb-2">03</div>
              <h4 className="text-sm font-bold text-slate-900 mb-1.5">Understand your business</h4>
              <p className="text-xs text-slate-600">
                View simple dashboards, KPI summaries, and automated business insight cards.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs relative">
              <div className="text-xs font-bold text-indigo-600 uppercase tracking-wider mb-2">04</div>
              <h4 className="text-sm font-bold text-slate-900 mb-1.5">Make informed decisions</h4>
              <p className="text-xs text-slate-600">
                Ask Ask Nexora questions, inspect demand forecasts, and order before stock runs out.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Future Roadmap / Coming Soon */}
      <section className="py-16 bg-white border-t border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 pb-4 border-b border-slate-200">
            <div>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600 uppercase tracking-wider">
                Future Roadmap
              </span>
              <h3 className="text-xl font-bold text-slate-900 mt-1">Coming Soon to Nexora</h3>
            </div>
            <p className="text-xs text-slate-500 mt-2 sm:mt-0">
              Features currently in research and planned for upcoming releases.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {[
              { title: 'WhatsApp Integration', desc: 'Sync orders directly from WhatsApp Business chats' },
              { title: 'Instagram Sales Sync', desc: 'Capture orders from Instagram DMs and story links' },
              { title: 'Automated Reports', desc: 'Weekly PDF and email digests of revenue and margins' },
              { title: 'Advanced Forecasting', desc: 'Multi-season machine learning demand prediction' },
              { title: 'Customer Segmentation', desc: 'VIP, repeat, and at-risk customer cohorts' },
              { title: 'Multi-User Teams', desc: 'Staff roles with role-based access permissions' },
              { title: 'Automated Marketing', desc: 'Promotion timing recommendations for slow stock' },
              { title: 'Barcode Scanning', desc: 'Mobile camera scanning for quick stock counts' },
            ].map((f, i) => (
              <div key={i} className="p-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/50">
                <div className="flex items-center justify-between mb-1">
                  <h5 className="text-xs font-semibold text-slate-800">{f.title}</h5>
                  <Clock className="w-3 h-3 text-slate-400" />
                </div>
                <p className="text-[11px] text-slate-500">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-slate-900 text-slate-400 py-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-8 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold text-sm">
                N
              </div>
              <div>
                <span className="font-bold text-white text-base">Nexora</span>
                <p className="text-xs text-slate-500">Turn data into your next move.</p>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs">
              <button onClick={() => onOpenAuth('login')} className="hover:text-white transition">
                Sign In
              </button>
              <span>•</span>
              <button onClick={exploreDemo} className="hover:text-white transition">
                Explore Demo (Bloom & Knot)
              </button>
              <span>•</span>
              <button onClick={() => onOpenAuth('signup')} className="hover:text-white transition">
                Start Free
              </button>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
            <p>© {new Date().getFullYear()} Nexora. A simple business intelligence platform for small businesses.</p>
            <p>Decision support system. Projections and forecasts are estimates, not guaranteed predictions.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
