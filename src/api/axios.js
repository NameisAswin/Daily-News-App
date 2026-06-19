import axios from 'axios';

const API = axios.create({
  baseURL: 'https://news-system-f6sm.onrender.com/api',
});

// ── Attach token to every request ──────────────────────────────
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  // Guard against "undefined" / "null" strings left by broken sessions
  if (token && token !== 'undefined' && token !== 'null') {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ── Auto-clear stale session on 401 ───────────────────────────
API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err?.response?.status === 401) {
      // Token is expired or invalid — wipe the session so the user
      // sees the login page instead of a confusing "Invalid Token" toast
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Redirect to login if not already there
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

// ─── Auth ────────────────────────────────────────────────────
export const register = (data) => API.post('/auth/register', data);
export const login    = (data) => API.post('/auth/login',    data);

// ─── News ────────────────────────────────────────────────────
export const getNews      = ()         => API.get('/news');
export const getNewsById  = (id)       => API.get(`/news/${id}`);
export const createNews   = (data)     => API.post('/news', data);
export const updateNews   = (id, data) => API.put(`/news/${id}`, data);
export const deleteNews   = (id)       => API.delete(`/news/${id}`);

export default API;
