const API_BASE = '/api';

function getToken() {
  return localStorage.getItem('nexora_token');
}

export function setToken(token) {
  if (token) {
    localStorage.setItem('nexora_token', token);
  } else {
    localStorage.removeItem('nexora_token');
  }
}

async function request(endpoint, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const config = {
    ...options,
    headers,
  };

  const res = await fetch(`${API_BASE}${endpoint}`, config);
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }

  return data;
}

export const api = {
  // Authentication
  auth: {
    register: (payload) => request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
    login: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
    demo: () => request('/auth/demo', { method: 'POST' }),
    me: () => request('/auth/me'),
    resetPassword: (payload) => request('/auth/reset-password', { method: 'POST', body: JSON.stringify(payload) }),
  },

  // Business
  business: {
    get: () => request('/business'),
    onboarding: (payload) => request('/business/onboarding', { method: 'PUT', body: JSON.stringify(payload) }),
    settings: (payload) => request('/business/settings', { method: 'PUT', body: JSON.stringify(payload) }),
    reset: () => request('/business/reset', { method: 'POST' }),
    seedDemo: () => request('/business/seed-demo', { method: 'POST' }),
  },

  // Products
  products: {
    list: () => request('/products'),
    get: (id) => request(`/products/${id}`),
    create: (payload) => request('/products', { method: 'POST', body: JSON.stringify(payload) }),
    update: (id, payload) => request(`/products/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
    delete: (id) => request(`/products/${id}`, { method: 'DELETE' }),
  },

  // Sales
  sales: {
    list: (params = {}) => {
      const q = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') q.append(k, v);
      });
      const qs = q.toString() ? `?${q.toString()}` : '';
      return request(`/sales${qs}`);
    },
    create: (payload) => request('/sales', { method: 'POST', body: JSON.stringify(payload) }),
    delete: (id) => request(`/sales/${id}`, { method: 'DELETE' }),
  },

  // Inventory
  inventory: {
    overview: () => request('/inventory/overview'),
    restock: (payload) => request('/inventory/restock', { method: 'POST', body: JSON.stringify(payload) }),
  },

  // Analytics
  analytics: {
    overview: (period = '30d') => request(`/analytics/overview?period=${period}`),
  },

  // Forecasting
  forecasting: {
    get: () => request('/forecasting'),
  },

  // Ask Nexora AI
  ai: {
    query: (question) => request('/ai/query', { method: 'POST', body: JSON.stringify({ question }) }),
    history: () => request('/ai/history'),
    clearHistory: () => request('/ai/history', { method: 'DELETE' }),
  },

  // Public Store & Customer Orders
  store: {
    getPublic: (businessId = 'bloom-knot') => request(`/store/${businessId}`),
    placeOrder: (payload) => request('/store/order', { method: 'POST', body: JSON.stringify(payload) }),
    getOrders: (params = {}) => {
      const q = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') q.append(k, v);
      });
      return request(`/store/orders?${q.toString()}`);
    },
  }
};
