import axios from 'axios';
import toast from 'react-hot-toast';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('Token added to request:', config.url);
    }
    
    return config;
  },
  (error) => {
    console.error('Request error:', error);
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    console.error('API Error:', {
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      message: error.response?.data?.error || error.message
    });
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      delete api.defaults.headers.common['Authorization'];
      
      if (!originalRequest.url.includes('/auth/profile')) {
        toast.error('Session expired. Please login again.');
        window.location.href = '/login';
      }
      
      return Promise.reject(error);
    }
    
    if (error.response?.status === 403) {
      toast.error('You do not have permission to perform this action');
    }
    
    if (error.response?.status === 404) {
      console.log('Resource not found:', error.config?.url);
    }
    
    if (error.response?.status === 500) {
      toast.error('Server error. Please try again later.');
    }

    if (!error.response) {
      toast.error('Network error. Please check your connection.');
    }
    
    return Promise.reject(error);
  }
);

const apiService = {
  auth: {
    login: (email, password) => api.post('/auth/login', { email, password }),
    register: (userData) => api.post('/auth/register', userData),
    logout: () => api.post('/auth/logout'),
    getProfile: () => api.get('/auth/profile'),
    updateProfile: (profileData) => api.put('/auth/profile', profileData),
    getDashboardStats: () => api.get('/auth/dashboard-stats'),
  },

  trips: {
    getAll: (params = {}) => api.get('/trips', { params }),
    getById: (id) => api.get(`/trips/${id}`),
    create: (tripData) => api.post('/trips', tripData),
    update: (id, tripData) => api.put(`/trips/${id}`, tripData),
    delete: (id) => api.delete(`/trips/${id}`),
    
    addExpense: (tripId, expenseData) =>
      api.post(`/trips/${tripId}/expenses`, expenseData),
    deleteExpense: (tripId, expenseId) =>
      api.delete(`/trips/${tripId}/expenses/${expenseId}`),
    
    inviteMember: (tripId, email, role = 'viewer') =>
      api.post(`/trips/${tripId}/members`, { email, role }),
    removeMember: (tripId, userId) =>
      api.delete(`/trips/${tripId}/members/${userId}`),
  },

  ai: {
    generateItinerary: (params) => api.post('/ai/generate-itinerary', params),
    saveItinerary: (tripId, itinerary) =>
      api.post(`/ai/save-itinerary/${tripId}`, { itinerary }),
  },

settings: {
  get: () => api.get('/settings'),
  update: (settingsData) => api.put('/settings', settingsData),
},

  analytics: {
    get: () => api.get('/analytics'),
    update: () => api.post('/analytics/update'),
  },

  setToken: (token) => {
    if (token) {
      localStorage.setItem('token', token);
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
  },

  removeToken: () => {
    localStorage.removeItem('token');
    delete api.defaults.headers.common['Authorization'];
  },

  getToken: () => localStorage.getItem('token'),
  isAuthenticated: () => {
    const token = localStorage.getItem('token');
    return !!token;
  }
};

export default api;
export { apiService };