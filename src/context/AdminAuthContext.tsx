import { createContext, useContext, useState, type ReactNode } from 'react';
import { adminApi, getAdminToken, setAdminToken } from '@/lib/api';

interface AdminAuthValue {
  isAuthenticated: boolean;
  email: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AdminAuthContext = createContext<AdminAuthValue | null>(null);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(getAdminToken());
  const [email, setEmail] = useState<string | null>(null);

  const login = async (emailInput: string, password: string) => {
    const result = await adminApi.login(emailInput, password);
    setAdminToken(result.token);
    setToken(result.token);
    setEmail(result.email);
  };

  const logout = () => {
    adminApi.logout().catch(() => {});
    setAdminToken(null);
    setToken(null);
    setEmail(null);
  };

  return (
    <AdminAuthContext.Provider value={{ isAuthenticated: Boolean(token), email, login, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used within AdminAuthProvider');
  return ctx;
}
