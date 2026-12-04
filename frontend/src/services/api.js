import axios from 'axios';

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    (import.meta.env.PROD ? '/api' : 'http://127.0.0.1:5000/api'),
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('haj_access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

api.interceptors.response.use((response) => response, (error) => {
  if (error.response && error.response.status === 401) {
    logoutUser();
    if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
      window.location.href = '/login';
    }
  }
  return Promise.reject(error);
});

export const logoutUser = () => {
  localStorage.removeItem('haj_access_token');
  localStorage.removeItem('haj_user');
};

export const isAuthenticated = () => {
  return !!localStorage.getItem('haj_access_token');
};

export const getStoredUser = () => {
  const user = localStorage.getItem('haj_user');
  return user ? JSON.parse(user) : null;
};

export const getCurrentUser = async () => {
  try {
    const response = await api.get('/auth/me');
    const user = response.data.user;
    localStorage.setItem('haj_user', JSON.stringify(user));
    return user;
  } catch (error) {
    logoutUser();
    throw error;
  }
};

export default api;
