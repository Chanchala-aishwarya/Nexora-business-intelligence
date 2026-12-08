import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LandingPage } from './pages/LandingPage';
import { Dashboard } from './pages/Dashboard';
import { Products } from './pages/Products';
import { Sales } from './pages/Sales';
import { Inventory } from './pages/Inventory';
import { Analytics } from './pages/Analytics';
import { AskNexora } from './pages/AskNexora';
import { Forecasting } from './pages/Forecasting';
import { Settings } from './pages/Settings';
import { PublicStore } from './pages/PublicStore';
import { LoginPage } from './pages/LoginPage';

import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { AuthModal } from './components/AuthModal';
import { OnboardingModal } from './components/OnboardingModal';
import { AddSaleModal } from './components/AddSaleModal';
import { AddProductModal } from './components/AddProductModal';

function AppContent() {
  const { user, business, loading } = useAuth();

  // Check if opening public storefront or login page via URL
  const urlParams = new URLSearchParams(window.location.search);
  const storeParam = urlParams.get('store');
  const requestedBusinessId = urlParams.get('businessId')
    || window.location.pathname.match(/^\/store\/([^/]+)/)?.[1];
  const [storeViewOnly, setStoreViewOnly] = useState(
    storeParam === '1'
      || storeParam === 'true'
      || Boolean(requestedBusinessId)
      || window.location.pathname.startsWith('/store')
  );
  const [loginPageMode, setLoginPageMode] = useState(urlParams.get('mode') || 'login');
  const showLoginPage = window.location.pathname === '/login' || urlParams.get('login') === '1';

  // Navigation tab state
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Modals state
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');

  const [addSaleOpen, setAddSaleOpen] = useState(false);
  const [preselectedProductId, setPreselectedProductId] = useState(null);

  const [addProductOpen, setAddProductOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState(null);

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-600 flex items-center justify-center text-white font-bold text-lg animate-pulse">
            N
          </div>
          <span className="text-xs font-semibold text-slate-500">Loading Nexora Workspace...</span>
        </div>
      </div>
    );
  }

  // If viewing public storefront directly (e.g. ?store=1)
  if (storeViewOnly) {
    return (
      <PublicStore
        businessId={requestedBusinessId || business?.id || 'bloom-knot'}
        isMerchantView={Boolean(user)}
        onBackToDashboard={() => {
          setStoreViewOnly(false);
          window.history.pushState({}, '', '/');
        }}
      />
    );
  }

  const openAuthPage = (mode = 'login') => {
    setLoginPageMode(mode);
    const target = new URL(window.location.href);
    target.pathname = '/login';
    target.searchParams.set('mode', mode);
    target.searchParams.delete('store');
    window.history.pushState({}, '', target);
  };

  // If user is not authenticated, render the Login Page or Landing Page
  if (!user) {
    if (showLoginPage) {
      return (
        <LoginPage
          initialMode={loginPageMode}
          onGoToStore={() => {
            setStoreViewOnly(true);
            const target = new URL(window.location.href);
            target.searchParams.set('store', '1');
            target.pathname = '/';
            window.history.pushState({}, '', target);
          }}
          onBackToHome={() => {
            window.history.pushState({}, '', '/');
            window.location.reload();
          }}
        />
      );
    }

    return (
      <>
        <LandingPage
          onOpenAuth={(mode = 'login') => {
            openAuthPage(mode);
          }}
          onGoToStore={() => {
            setStoreViewOnly(true);
            const target = new URL(window.location.href);
            target.searchParams.set('store', '1');
            window.history.pushState({}, '', target);
          }}
        />
        <AuthModal
          isOpen={authModalOpen}
          initialMode={authMode}
          onClose={() => setAuthModalOpen(false)}
          onGoToStore={() => {
            setStoreViewOnly(true);
            const target = new URL(window.location.href);
            target.searchParams.set('store', '1');
            window.history.pushState({}, '', target);
          }}
        />
      </>
    );
  }

  // Handlers for cross-page modals
  const handleOpenAddSale = (productId = null) => {
    setPreselectedProductId(productId);
    setAddSaleOpen(true);
  };

  const handleOpenAddProduct = (prod = null) => {
    setProductToEdit(prod);
    setAddProductOpen(true);
  };

  const showOnboarding = business && business.onboarding_completed === 0;

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans">
      {/* Sidebar (Desktop and Mobile drawer) */}
      <Sidebar
        currentTab={currentTab}
        onNavigate={(tab) => setCurrentTab(tab)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header
          onOpenAddSale={() => handleOpenAddSale()}
          onOpenAddProduct={() => handleOpenAddProduct()}
          onNavigate={(tab) => setCurrentTab(tab)}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          {currentTab === 'dashboard' && (
            <Dashboard
              onOpenAddSale={() => handleOpenAddSale()}
              onOpenAddProduct={() => handleOpenAddProduct()}
              onNavigate={(tab) => setCurrentTab(tab)}
            />
          )}

          {currentTab === 'products' && (
            <Products
              onOpenAddProduct={() => handleOpenAddProduct()}
              onEditProduct={(p) => handleOpenAddProduct(p)}
              onOpenAddSaleWithProduct={(id) => handleOpenAddSale(id)}
            />
          )}

          {currentTab === 'sales' && (
            <Sales
              onOpenAddSale={() => handleOpenAddSale()}
            />
          )}

          {currentTab === 'inventory' && (
            <Inventory
              onOpenAddProduct={() => handleOpenAddProduct()}
            />
          )}

          {currentTab === 'analytics' && (
            <Analytics />
          )}

          {currentTab === 'ai' && (
            <AskNexora />
          )}

          {currentTab === 'forecasting' && (
            <Forecasting
              onOpenAddSale={() => handleOpenAddSale()}
              onNavigate={(tab) => setCurrentTab(tab)}
            />
          )}

          {currentTab === 'store' && (
            <PublicStore
              businessId={business?.id || 'bloom-knot'}
              isMerchantView={true}
              onBackToDashboard={() => setCurrentTab('dashboard')}
            />
          )}

          {currentTab === 'settings' && (
            <Settings />
          )}
        </main>
      </div>

      {/* Modals */}
      <AddSaleModal
        isOpen={addSaleOpen}
        onClose={() => {
          setAddSaleOpen(false);
          setPreselectedProductId(null);
        }}
        preselectedProductId={preselectedProductId}
        onSaleAdded={() => {
          // Trigger rerender if needed
        }}
      />

      <AddProductModal
        isOpen={addProductOpen}
        productToEdit={productToEdit}
        onClose={() => {
          setAddProductOpen(false);
          setProductToEdit(null);
        }}
        onProductSaved={() => {
          // Trigger rerender if needed
        }}
      />

      {/* Post-Signup Onboarding Wizard */}
      <OnboardingModal
        isOpen={showOnboarding}
        onComplete={() => {
          // Reload view with updated business info
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
