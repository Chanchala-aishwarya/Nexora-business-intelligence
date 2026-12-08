import React, { createContext, useContext, useState, useEffect } from 'react';
import { api, setToken } from '../api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [business, setBusiness] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  const loadCurrentUser = async () => {
    try {
      const token = localStorage.getItem('nexora_token');
      if (!token) {
        setLoading(false);
        return;
      }
      const data = await api.auth.me();
      setUser(data.user);
      setBusiness(data.business);
    } catch (err) {
      console.error('Failed to load session:', err);
      setToken(null);
      setUser(null);
      setBusiness(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCurrentUser();
  }, []);

  const login = async (email, password) => {
    const data = await api.auth.login({ email, password });
    setToken(data.token);
    setUser(data.user);
    setBusiness(data.business);
    showToast(`Welcome back, ${data.user.fullName}!`);
    return data;
  };

  const register = async (fullName, email, password) => {
    const data = await api.auth.register({ fullName, email, password });
    setToken(data.token);
    setUser(data.user);
    setBusiness(data.business);
    showToast(`Account created! Let's set up your business.`);
    return data;
  };

  const exploreDemo = async () => {
    try {
      setLoading(true);
      const data = await api.auth.demo();
      setToken(data.token);
      setUser(data.user);
      setBusiness(data.business);
      showToast('Loaded Bloom & Knot demo business! All data is sample data.');
      return data;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setBusiness(null);
    showToast('You have been logged out.');
  };

  const updateBusiness = (updatedBiz) => {
    setBusiness(updatedBiz);
  };

  const refreshBusiness = async () => {
    try {
      const data = await api.business.get();
      setBusiness(data.business);
    } catch (err) {
      console.error('Failed to refresh business:', err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        business,
        loading,
        isDemo: Boolean(business?.is_demo),
        login,
        register,
        exploreDemo,
        logout,
        updateBusiness,
        refreshBusiness,
        showToast,
      }}
    >
      {children}
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium transition-all transform animate-in slide-in-from-bottom duration-200 bg-white border-slate-200 text-slate-800">
          <div
            className={`w-2 h-2 rounded-full ${
              toast.type === 'error' ? 'bg-red-500' : 'bg-indigo-600'
            }`}
          />
          <span>{toast.message}</span>
        </div>
      )}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
