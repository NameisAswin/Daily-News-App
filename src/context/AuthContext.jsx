import { createContext, useContext, useState, useCallback } from 'react';
import { login as loginApi, register as registerApi } from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('user');
      if (!stored || stored === 'undefined' || stored === 'null') return null;
      return JSON.parse(stored);
    } catch {
      return null;
    }
  });

  // ── Login ─────────────────────────────────────────────────────────
  const login = useCallback(async (email, password) => {
    const res = await loginApi({ email, password });
    const { token } = res.data;                   // API: { success, token }

    localStorage.setItem('token', token);
    // Login API has no user object — derive name from email
    const safeUser = { email, name: email.split('@')[0] };
    localStorage.setItem('user', JSON.stringify(safeUser));
    setUser(safeUser);
    return res.data;
  }, []);

  // ── Register ──────────────────────────────────────────────────────
  // Register API: { success, message, user } — no token.
  // We do NOT auto-login; caller is redirected to /login instead.
  const register = useCallback(async (name, email, password) => {
    const res = await registerApi({ name, email, password });
    // Clear any stale session so no phantom "logged in" state
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    return res.data;
  }, []);

  // ── Logout ────────────────────────────────────────────────────────
  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
