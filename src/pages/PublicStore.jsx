import React, { useState, useEffect } from 'react';
import { api } from '../api';
import {
  ShoppingBag,
  Search,
  Plus,
  Minus,
  Trash2,
  X,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Copy,
  Check,
  Sparkles,
  Phone,
  User,
  MapPin,
  Flame,
  Gem,
  Star,
  Gift,
  DollarSign,
  Package,
  Clock,
  ChevronRight,
  Info
} from 'lucide-react';
import confetti from 'canvas-confetti';

export function PublicStore({ businessId = 'bloom-knot', onBackToDashboard, isMerchantView = false }) {
  const [store, setStore] = useState(null);
  const [products, setProducts] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [leastSellers, setLeastSellers] = useState([]);
  const [bestOverall, setBestOverall] = useState(null);
  const [smartSuggestions, setSmartSuggestions] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters & Tabs
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [recommendationFilter, setRecommendationFilter] = useState('all'); // 'all' | 'bestsellers' | 'hiddengems' | 'bestoverall' | 'gifting' | 'budget'

  // Cart State: { [productId]: quantity }
  const [cart, setCart] = useState({});
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Customer Checkout Form State (preloaded from storage if available)
  const [customerName, setCustomerName] = useState(() => localStorage.getItem('nexora_customer_name') || '');
  const [customerPhone, setCustomerPhone] = useState(() => localStorage.getItem('nexora_customer_phone') || '');
  const [customerAddress, setCustomerAddress] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Order Tracking Modal State
  const [isTrackModalOpen, setIsTrackModalOpen] = useState(false);
  const [trackingPhone, setTrackingPhone] = useState(() => localStorage.getItem('nexora_customer_phone') || '');
  const [trackedOrders, setTrackedOrders] = useState(null);
  const [trackingLoading, setTrackingLoading] = useState(false);

  // Order Placed Success State
  const [orderConfirmation, setOrderConfirmation] = useState(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const loadStore = async () => {
    try {
      setLoading(true);
      const data = await api.store.getPublic(businessId);
      setStore(data.store);
      setProducts(data.products || []);
      setBestSellers(data.bestSellers || []);
      setLeastSellers(data.leastSellers || []);
      setBestOverall(data.bestOverall || null);
      setSmartSuggestions(data.smartSuggestions || null);
    } catch (err) {
      console.error('Failed to load store:', err);
      setError('Could not load storefront. Please check back shortly.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStore();
  }, [businessId]);

  const currency = store?.currency || '₹ INR';
  const sym = currency.includes('₹') ? '₹' : (currency.includes('$') ? '$' : (currency.includes('€') ? '€' : (currency.includes('£') ? '£' : '₹')));

  // Cart operations
  const addToCart = (productId) => {
    const prod = products.find(p => p.id === productId);
    if (!prod || !prod.inStock) return;

    setCart(prev => {
      const currentQty = prev[productId] || 0;
      if (currentQty >= prod.availableQuantity) return prev;
      return { ...prev, [productId]: currentQty + 1 };
    });
  };

  const updateCartQty = (productId, delta) => {
    const prod = products.find(p => p.id === productId);
    if (!prod) return;

    setCart(prev => {
      const current = prev[productId] || 0;
      const next = current + delta;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[productId];
        return copy;
      }
      if (next > prod.availableQuantity) return prev;
      return { ...prev, [productId]: next };
    });
  };

  const removeFromCart = (productId) => {
    setCart(prev => {
      const copy = { ...prev };
      delete copy[productId];
      return copy;
    });
  };

  const totalCartCount = Object.values(cart).reduce((a, b) => a + b, 0);

  const totalCartAmount = Object.entries(cart).reduce((total, [pId, qty]) => {
    const prod = products.find(p => p.id === Number(pId));
    return total + (prod ? prod.price * qty : 0);
  }, 0);

  const handleCopyLink = () => {
    const url = `${window.location.origin}/?store=1&businessId=${store.id}`;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim()) {
      alert('Please enter your Name and WhatsApp/Phone number so the seller can reach you.');
      return;
    }
    if (totalCartCount === 0) {
      alert('Your cart is empty.');
      return;
    }

    try {
      setIsSubmitting(true);
      const itemsPayload = Object.entries(cart).map(([productId, quantity]) => ({
        productId: Number(productId),
        quantity,
      }));

      // Remember customer for future checkout
      localStorage.setItem('nexora_customer_name', customerName.trim());
      localStorage.setItem('nexora_customer_phone', customerPhone.trim());

      const res = await api.store.placeOrder({
        businessId: store?.id || 1,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerAddress: customerAddress.trim() || null,
        items: itemsPayload,
      });

      // Confetti burst on order success
      try {
        confetti({
          particleCount: 90,
          spread: 75,
          origin: { y: 0.6 }
        });
      } catch (err) {
        // Safe fallback
      }

      setOrderConfirmation(res);
      setCart({});
      setIsCartOpen(false);
      // Reload products to reflect updated real-time stock availability
      loadStore();
    } catch (err) {
      alert(err.message || 'Failed to place order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOrderViaWhatsApp = () => {
    if (totalCartCount === 0) return;
    const itemsList = Object.entries(cart)
      .map(([pId, qty]) => {
        const prod = products.find(p => p.id === Number(pId));
        return `• ${qty}x ${prod?.name} (${sym}${prod?.price} each)`;
      })
      .join('\n');

    const msg = `Hi ${store?.name || 'there'}! I'd like to place an order from your catalog:\n\n${itemsList}\n\n*Total Amount:* ${sym}${totalCartAmount.toFixed(2)}\n*Name:* ${customerName || '(Customer)'}\n*Phone:* ${customerPhone || ''}\n\nIs this available for delivery?`;

    const encoded = encodeURIComponent(msg);
    window.open(`https://wa.me/?text=${encoded}`, '_blank');
  };

  const handleTrackOrders = async (e) => {
    e.preventDefault();
    if (!trackingPhone.trim()) return;
    setTrackingLoading(true);
    try {
      const res = await api.store.getOrders({
        phone: trackingPhone.trim(),
        businessId: store?.id
      });
      setTrackedOrders(res.orders || []);
    } catch (err) {
      alert('Failed to retrieve order history. Please verify your phone number.');
    } finally {
      setTrackingLoading(false);
    }
  };

  const categories = ['All', ...new Set(products.map(p => p.category).filter(Boolean))];

  // Filtering products based on search, category, and recommendation pills
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
                          p.category.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;

    let matchesRecommendation = true;
    if (recommendationFilter === 'bestsellers') {
      matchesRecommendation = bestSellers.some(bs => bs.id === p.id);
    } else if (recommendationFilter === 'hiddengems') {
      matchesRecommendation = leastSellers.some(ls => ls.id === p.id);
    } else if (recommendationFilter === 'bestoverall') {
      matchesRecommendation = bestOverall && bestOverall.id === p.id;
    } else if (recommendationFilter === 'gifting') {
      matchesRecommendation = p.category.includes('Gift') || p.category.includes('Decor') || p.price >= 400;
    } else if (recommendationFilter === 'budget') {
      matchesRecommendation = p.price <= 250;
    }

    return matchesSearch && matchesCategory && matchesRecommendation;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-600 flex items-center justify-center text-white font-bold mx-auto animate-pulse">
            N
          </div>
          <p className="text-xs font-semibold text-slate-500">Loading handcrafted catalog...</p>
        </div>
      </div>
    );
  }

  if (error || !store) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 text-center space-y-3 max-w-sm">
          <AlertCircle className="w-8 h-8 text-rose-500 mx-auto" />
          <h3 className="font-bold text-slate-900 text-sm">Storefront Unavailable</h3>
          <p className="text-xs text-slate-500">{error || 'Store not found'}</p>
          {onBackToDashboard && (
            <button
              onClick={onBackToDashboard}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600"
            >
              Return to Dashboard
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col">
      {/* Merchant Preview Control Bar */}
      {isMerchantView && (
        <div className="bg-indigo-900 text-white px-4 py-2.5 text-xs flex flex-wrap items-center justify-between gap-3 sticky top-0 z-40 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="font-bold text-indigo-100">Live Customer Storefront View</span>
            <span className="hidden sm:inline text-indigo-300">
              (This is what your customers see when they click your Instagram bio or WhatsApp store link)
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-indigo-800 hover:bg-indigo-700 text-indigo-200 hover:text-white transition font-medium"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedLink ? 'Link Copied!' : 'Copy Store Link'}</span>
            </button>

            {onBackToDashboard && (
              <button
                onClick={onBackToDashboard}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-white text-indigo-950 font-bold hover:bg-slate-100 transition shadow-xs"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Return to Dashboard</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Customer Header */}
      <header className="bg-white border-b border-slate-200/80 sticky top-0 z-30 shadow-xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-700 via-indigo-600 to-indigo-500 flex items-center justify-center text-white font-bold text-lg shadow-sm">
              {store.name ? store.name[0] : 'S'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-slate-900 text-base leading-tight">{store.name}</h1>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                  {store.category}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 flex items-center gap-1.5 mt-0.5">
                <span>Handcrafted Direct Studio</span>
                <span>•</span>
                <span className="text-emerald-700 font-medium">Orders open</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Track Orders Button */}
            <button
              onClick={() => setIsTrackModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-slate-700 hover:text-slate-900 hover:bg-slate-50 text-xs font-semibold transition"
            >
              <Package className="w-3.5 h-3.5 text-indigo-600" />
              <span className="hidden sm:inline">Track Orders</span>
            </button>

            {/* Shopping Bag Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-md shadow-indigo-100 transition"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Bag</span>
              {totalCartCount > 0 && (
                <span className="w-5 h-5 rounded-full bg-white text-indigo-700 text-[11px] font-bold flex items-center justify-center shadow-xs">
                  {totalCartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Announcement Banner */}
      <div className="bg-gradient-to-b from-indigo-50/70 via-slate-50 to-white py-8 px-4 border-b border-slate-200/60">
        <div className="max-w-3xl mx-auto text-center space-y-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-indigo-100 text-indigo-700 text-xs font-semibold shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>Artisan Direct Commerce • Zero Middlemen</span>
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Discover {store.name}'s Handcrafted Collection
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-2xl mx-auto">
            From our verified <strong>🔥 highest-selling community favorites</strong> to exclusive <strong>💎 small-batch hidden gems</strong>, explore authentic handmade goods and order directly with instant maker confirmation.
          </p>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex-1 w-full space-y-8">
        
        {/* ⭐ SPOTLIGHT: BEST OVERALL PRODUCT */}
        {bestOverall && (
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-amber-500/10 via-indigo-500/10 to-purple-500/10 border border-amber-200/80 p-5 sm:p-6 shadow-sm">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-2.5 max-w-xl text-center md:text-left">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 border border-amber-200 text-amber-900 text-[11px] font-extrabold uppercase tracking-wider">
                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                  <span>Nexora Pick: Best Overall Handcrafted Product</span>
                </div>
                <div>
                  <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                    {bestOverall.name}
                  </h3>
                  <p className="text-xs text-indigo-700 font-bold uppercase tracking-wider mt-0.5">
                    {bestOverall.category} • {bestOverall.title}
                  </p>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {bestOverall.reason}
                </p>
                <div className="flex items-center justify-center md:justify-start gap-4 pt-1">
                  <span className="text-2xl font-black text-slate-900">
                    {sym}{bestOverall.price.toFixed(2)}
                  </span>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    {bestOverall.availableQuantity} units available
                  </span>
                </div>
              </div>

              <div className="flex flex-col items-center gap-3 shrink-0">
                <div className="w-24 h-24 rounded-2xl bg-white shadow-md border border-amber-200 flex items-center justify-center text-4xl">
                  🎁
                </div>
                <button
                  onClick={() => addToCart(bestOverall.id)}
                  className="px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-100 transition flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Best Pick to Bag</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 🔥 SECTION 1: HIGHEST-SELLING PRODUCTS (Bestsellers Showcase) */}
        {bestSellers.length > 0 && (
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2">
                  <Flame className="w-5 h-5 text-rose-500" />
                  <h3 className="text-lg font-bold text-slate-900">Highest-Selling Products (Bestsellers)</h3>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Verified crowd favorites ranked by recorded sales.
                </p>
              </div>
              <span className="inline-flex self-start sm:self-auto px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200/60 text-xs font-bold">
                🔥 Top Demand Right Now
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {bestSellers.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-slate-200 bg-gradient-to-b from-slate-50/60 to-white p-4 space-y-3 flex flex-col justify-between hover:border-indigo-300 transition shadow-xs"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-extrabold uppercase tracking-wide">
                        {item.badge}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500">
                        {item.socialProof}
                      </span>
                    </div>

                    <div className="h-28 rounded-xl bg-indigo-50/50 border border-indigo-100/60 flex items-center justify-center text-4xl">
                      {item.category.includes('Access') ? '🧶' : item.category.includes('Decor') ? '🌸' : item.category.includes('Bag') ? '👜' : '🎁'}
                    </div>

                    <div>
                      <h4 className="font-bold text-slate-900 text-sm leading-tight">{item.name}</h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">{item.category}</p>
                    </div>

                    <p className="text-[11px] text-slate-600 line-clamp-2">
                      {item.highlight}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">Price</span>
                      <span className="text-base font-black text-slate-900">{sym}{item.price.toFixed(2)}</span>
                    </div>

                    {item.inStock ? (
                      <button
                        onClick={() => addToCart(item.id)}
                        className="px-3 py-1.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-xs transition flex items-center gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add</span>
                      </button>
                    ) : (
                      <span className="text-xs font-semibold text-slate-400">Sold out</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 💎 SECTION 2: LEAST-SELLING PRODUCTS (Hidden Gems & Small-Batch Discoveries) */}
        {leastSellers.length > 0 && (
          <div className="bg-gradient-to-r from-amber-50/50 via-white to-indigo-50/40 rounded-3xl border border-amber-200/90 shadow-xs p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-amber-100">
              <div>
                <div className="flex items-center gap-2">
                  <Gem className="w-5 h-5 text-amber-600" />
                  <h3 className="text-lg font-bold text-slate-900">Least-Selling Products: Hidden Gems &amp; Rare Discoveries</h3>
                </div>
                <p className="text-xs text-slate-600 mt-0.5">
                  Rare handcrafted creations crafted in limited runs. Support our maker studio by giving these underrated pieces a home!
                </p>
              </div>
              <span className="inline-flex self-start sm:self-auto px-3 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300/80 text-xs font-bold">
                💎 Exclusive Artisan Batches
              </span>
            </div>

            {/* Explanatory callout for mom's question */}
            <div className="p-3.5 rounded-2xl bg-amber-50/80 border border-amber-200 text-xs text-amber-950 flex items-start gap-2.5">
              <Info className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
              <div className="leading-relaxed">
                <strong>Why We Spotlight Hidden Gems:</strong> In big e-commerce, slow-moving items get pushed to the bottom. Nexora highlights these authentic small-batch handcrafted pieces so you can discover rare, one-of-a-kind treasures while helping small businesses clear slow stock!
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {leastSellers.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-amber-200/80 bg-white p-4 space-y-3 flex flex-col justify-between hover:border-amber-400 transition shadow-xs"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-extrabold uppercase tracking-wide">
                        {item.badge}
                      </span>
                      <span className="text-[11px] font-semibold text-amber-800">
                        {item.socialProof}
                      </span>
                    </div>

                    <div className="h-28 rounded-xl bg-amber-50/50 border border-amber-100 flex items-center justify-center text-4xl">
                      {item.category.includes('Access') ? '🧶' : item.category.includes('Decor') ? '🌸' : item.category.includes('Bag') ? '👜' : '🎁'}
                    </div>

                    <div>
                      <h4 className="font-bold text-slate-900 text-sm leading-tight">{item.name}</h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">{item.category}</p>
                    </div>

                    <p className="text-[11px] text-slate-600 line-clamp-2">
                      {item.highlight}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">Price</span>
                      <span className="text-base font-black text-slate-900">{sym}{item.price.toFixed(2)}</span>
                    </div>

                    {item.inStock ? (
                      <button
                        onClick={() => addToCart(item.id)}
                        className="px-3 py-1.5 rounded-xl text-xs font-bold text-amber-950 bg-amber-100 hover:bg-amber-200 border border-amber-300 transition flex items-center gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Gem</span>
                      </button>
                    ) : (
                      <span className="text-xs font-semibold text-slate-400">Sold out</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 💡 SECTION 3: INTERACTIVE PRODUCT RECOMMENDATION QUIZ / FILTER BAR */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                <h3 className="text-sm font-bold text-slate-900">Nexora Smart Product Matcher</h3>
              </div>
              <p className="text-[11px] text-slate-500">Filter suggested products tailored to your shopping goal:</p>
            </div>
          </div>

          {/* Recommendation Chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {[
              { id: 'all', label: '✨ All Products', desc: 'Full catalog' },
              { id: 'bestsellers', label: '🔥 Most Popular', desc: 'Bestselling picks' },
              { id: 'hiddengems', label: '💎 Hidden Gems', desc: 'Underrated gems' },
              { id: 'bestoverall', label: '⭐ AI Top Pick', desc: 'Standout craft' },
              { id: 'gifting', label: '🎁 Gift Ideas', desc: 'Perfect gifts' },
              { id: 'budget', label: '💰 Under ₹250', desc: 'Best value' },
            ].map(pill => (
              <button
                key={pill.id}
                onClick={() => setRecommendationFilter(pill.id)}
                className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition flex items-center gap-1.5 ${
                  recommendationFilter === pill.id
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <span>{pill.label}</span>
              </button>
            ))}
          </div>

          {/* Search & Category Filter */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder="Search products by keyword..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto py-1">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                    selectedCategory === cat
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 📦 FULL CATALOG PRODUCT GRID */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-900 text-base">
              Explore All Handcrafted Items ({filteredProducts.length})
            </h3>
            {recommendationFilter !== 'all' && (
              <button
                onClick={() => setRecommendationFilter('all')}
                className="text-xs font-semibold text-indigo-600 hover:underline"
              >
                Reset filters
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredProducts.length === 0 ? (
              <div className="col-span-full py-16 text-center text-slate-400 text-xs bg-white rounded-3xl border border-dashed border-slate-300 space-y-2">
                <ShoppingBag className="w-8 h-8 text-slate-300 mx-auto" />
                <p>No products match your current search and recommendation filter.</p>
                <button
                  onClick={() => { setSearch(''); setSelectedCategory('All'); setRecommendationFilter('all'); }}
                  className="text-indigo-600 font-bold hover:underline"
                >
                  Clear all filters
                </button>
              </div>
            ) : (
              filteredProducts.map((p) => {
                const qtyInCart = cart[p.id] || 0;
                const isAvailable = p.inStock;
                const isTopSeller = bestSellers.some(bs => bs.id === p.id);
                const isGem = leastSellers.some(ls => ls.id === p.id);

                return (
                  <div
                    key={p.id}
                    className="bg-white rounded-2xl border border-slate-200/90 shadow-xs hover:border-indigo-200 transition p-4 flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-2">
                      {/* Visual Card Top */}
                      <div className="h-36 rounded-xl bg-gradient-to-br from-indigo-50/80 via-slate-50 to-indigo-100/50 flex flex-col items-center justify-center relative p-3 border border-slate-100">
                        <span className="text-4xl">
                          {p.category.includes('Access') ? '🧶' : p.category.includes('Decor') ? '🌸' : p.category.includes('Bag') ? '👜' : '🎁'}
                        </span>
                        <span className="text-[11px] font-semibold text-slate-500 mt-2">{p.category}</span>

                        {/* Top Badges */}
                        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1">
                          {isTopSeller && (
                            <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-rose-100 text-rose-800">
                              🔥 Bestseller
                            </span>
                          )}
                          {isGem && (
                            <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-amber-100 text-amber-900">
                              💎 Hidden Gem
                            </span>
                          )}
                        </div>

                        {/* Stock Badge */}
                        <div className="absolute top-2.5 right-2.5">
                          {isAvailable ? (
                            p.isLowStock ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                                Only {p.availableQuantity} left!
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                In Stock
                              </span>
                            )
                          ) : (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800">
                              Sold Out
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Product Name & Details */}
                      <div>
                        <h3 className="font-bold text-slate-900 text-sm">{p.name}</h3>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {p.unitsSold > 0 ? `${p.unitsSold} units ordered so far` : 'Fresh small-batch addition'}
                        </p>
                      </div>
                    </div>

                    {/* Price & Action */}
                    <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">Price</span>
                        <span className="text-base font-extrabold text-slate-900">
                          {sym}{p.price.toFixed(2)}
                        </span>
                      </div>

                      {isAvailable ? (
                        qtyInCart > 0 ? (
                          <div className="flex items-center gap-2 bg-indigo-50 border border-indigo-200/80 rounded-xl px-2 py-1">
                            <button
                              onClick={() => updateCartQty(p.id, -1)}
                              className="p-1 rounded-lg text-indigo-700 hover:bg-indigo-100"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="text-xs font-bold text-indigo-950 px-1">{qtyInCart}</span>
                            <button
                              onClick={() => updateCartQty(p.id, 1)}
                              disabled={qtyInCart >= p.availableQuantity}
                              className="p-1 rounded-lg text-indigo-700 hover:bg-indigo-100 disabled:opacity-40"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => addToCart(p.id)}
                            className="px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-xs transition"
                          >
                            + Add to Bag
                          </button>
                        )
                      ) : (
                        <button
                          disabled
                          className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-400 bg-slate-100 cursor-not-allowed"
                        >
                          Sold Out
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </main>

      {/* Slide-Over Shopping Cart Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/50 backdrop-blur-xs flex justify-end">
          <div className="bg-white w-full max-w-md h-full flex flex-col shadow-2xl animate-in slide-in-from-right duration-200">
            {/* Cart Header */}
            <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-indigo-600" />
                <h3 className="font-bold text-slate-900 text-sm">Your Bag ({totalCartCount} items)</h3>
              </div>
              <button
                onClick={() => setIsCartOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
              {totalCartCount === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-2 text-slate-400 text-xs">
                  <ShoppingBag className="w-10 h-10 text-slate-300" />
                  <p>Your bag is currently empty.</p>
                  <button
                    onClick={() => setIsCartOpen(false)}
                    className="text-xs font-semibold text-indigo-600 hover:underline pt-2"
                  >
                    Browse products &amp; deals
                  </button>
                </div>
              ) : (
                Object.entries(cart).map(([pId, qty]) => {
                  const prod = products.find(p => p.id === Number(pId));
                  if (!prod) return null;

                  return (
                    <div
                      key={pId}
                      className="p-3 rounded-xl border border-slate-200/80 bg-slate-50/50 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <h4 className="font-bold text-slate-900 text-xs truncate">{prod.name}</h4>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {sym}{prod.price.toFixed(2)} each
                        </p>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg px-2 py-0.5 text-xs font-semibold">
                          <button onClick={() => updateCartQty(prod.id, -1)} className="text-slate-500 hover:text-slate-900">
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-1 text-slate-800">{qty}</span>
                          <button onClick={() => updateCartQty(prod.id, 1)} className="text-slate-500 hover:text-slate-900">
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="font-bold text-slate-900 text-xs min-w-14 text-right">
                          {sym}{(prod.price * qty).toFixed(2)}
                        </span>

                        <button
                          onClick={() => removeFromCart(prod.id)}
                          className="text-slate-400 hover:text-rose-600 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Checkout Form & Order Submit (if cart not empty) */}
            {totalCartCount > 0 && (
              <form onSubmit={handlePlaceOrder} className="p-4 sm:p-5 border-t border-slate-100 bg-white space-y-4">
                <div className="space-y-2.5">
                  <div className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center justify-between">
                    <span>Shopper Details</span>
                    <span className="text-[10px] text-slate-500 font-normal">Direct Maker Order</span>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Ananya Patel"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      WhatsApp / Phone Number *
                    </label>
                    <input
                      type="text"
                      placeholder="+91 98201 44521"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Delivery Address / Notes <span className="text-slate-400 font-normal">(optional)</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Street, City, Pincode or gift message"
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                    />
                  </div>
                </div>

                {/* Subtotal Calculation */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-600">Total Order Amount:</span>
                  <span className="text-base font-extrabold text-slate-900">
                    {sym}{totalCartAmount.toFixed(2)}
                  </span>
                </div>

                {/* Submit Actions */}
                <div className="space-y-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-100 transition disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    <span>{isSubmitting ? 'Placing Order...' : 'Place Order Now'}</span>
                    <CheckCircle2 className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={handleOrderViaWhatsApp}
                    className="w-full py-2.5 rounded-xl text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition flex items-center justify-center gap-2"
                  >
                    <Phone className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Order via WhatsApp Chat</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Customer Order Tracking Modal */}
      {isTrackModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 p-6 space-y-4 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Package className="w-5 h-5 text-indigo-600" />
                <h3 className="font-bold text-slate-900 text-sm">Track My Orders</h3>
              </div>
              <button
                onClick={() => setIsTrackModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleTrackOrders} className="space-y-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Your WhatsApp / Phone Number *
                </label>
                <input
                  type="text"
                  placeholder="Enter the number used during checkout"
                  value={trackingPhone}
                  onChange={(e) => setTrackingPhone(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={trackingLoading}
                className="w-full py-2.5 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition"
              >
                {trackingLoading ? 'Searching...' : 'Find My Orders'}
              </button>
            </form>

            {trackedOrders && (
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <div className="text-xs font-bold text-slate-800">
                  {trackedOrders.length} Order(s) Found
                </div>

                {trackedOrders.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-4">
                    No orders registered under this phone number yet.
                  </p>
                ) : (
                  <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
                    {trackedOrders.map((ord) => (
                      <div key={ord.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs space-y-1">
                        <div className="flex items-center justify-between font-bold text-slate-900">
                          <span>{ord.orderNumber}</span>
                          <span className="text-emerald-700">{sym}{ord.totalAmount.toFixed(2)}</span>
                        </div>
                        <div className="text-slate-600">
                          {ord.quantity}x {ord.productName} ({ord.category})
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                          <span>Date: {ord.saleDate}</span>
                          <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold">
                            Received &amp; Verified
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Order Confirmation Modal */}
      {orderConfirmation && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 p-6 text-center space-y-4 animate-in zoom-in-95 duration-200">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto text-2xl font-bold">
              ✓
            </div>

            <div>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 uppercase tracking-wider">
                Order Confirmed
              </span>
              <h3 className="text-xl font-bold text-slate-900 mt-2">
                Thank You, {orderConfirmation.customerName}!
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Order reference: <strong className="text-slate-800">{orderConfirmation.orderNumber}</strong>
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 text-left text-xs space-y-2">
              <div className="flex justify-between font-medium text-slate-600">
                <span>Items Ordered:</span>
                <span className="font-bold text-slate-900">{orderConfirmation.totalItemsCount} units</span>
              </div>
              <div className="flex justify-between font-medium text-slate-600">
                <span>Total Amount:</span>
                <span className="font-extrabold text-emerald-700">
                  {sym}{orderConfirmation.totalAmount.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between font-medium text-slate-600">
                <span>Contact Registered:</span>
                <span className="text-slate-800">{orderConfirmation.customerPhone}</span>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              <strong>{orderConfirmation.businessName}</strong> has received your order request and updated inventory. They will reach out to you on WhatsApp to confirm delivery details.
            </p>

            <div className="pt-2 space-y-2">
              <button
                onClick={() => setOrderConfirmation(null)}
                className="w-full py-2.5 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition"
              >
                Continue Browsing Catalog
              </button>

              {onBackToDashboard && (
                <button
                  onClick={onBackToDashboard}
                  className="w-full py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 transition"
                >
                  Return to Merchant Dashboard
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Customer Storefront Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 mt-auto text-center text-xs text-slate-500 space-y-1">
        <p>© {new Date().getFullYear()} {store.name}. Powered by <strong className="text-indigo-600">Nexora</strong> Commerce &amp; Business Intelligence.</p>
        <p className="text-[11px] text-slate-400">Direct artisan support • Real-time inventory protection</p>
      </footer>
    </div>
  );
}
