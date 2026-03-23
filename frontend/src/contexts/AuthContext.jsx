import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../api/client';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('sam_user');
    return raw ? JSON.parse(raw) : null;
  });
  const [loading, setLoading] = useState(false);
  const login = async (nombre_usuario, password) => {
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { nombre_usuario, password });
      localStorage.setItem('sam_token', data.token);
      localStorage.setItem('sam_user', JSON.stringify(data.user));
      setUser(data.user);
      return data;
    } finally { setLoading(false); }
  };
  const logout = () => {
    localStorage.removeItem('sam_token'); localStorage.removeItem('sam_user'); setUser(null);
  };
  useEffect(() => { const token = localStorage.getItem('sam_token'); if (token) api.get('/auth/me').catch(logout); }, []);
  const value = useMemo(() => ({ user, login, logout, loading }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth(){ return useContext(AuthContext); }
