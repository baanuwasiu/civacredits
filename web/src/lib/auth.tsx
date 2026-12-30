import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import {
  clearTokens,
  getAccessToken,
  getMe,
  login as loginApi,
  logout as clearSession,
} from "./api";
import type { Role, User } from "./types";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function loadSession() {
      if (!getAccessToken()) {
        setLoading(false);
        return;
      }
      try {
        const me = await getMe();
        if (!cancelled) setUser(me);
      } catch {
        clearTokens();
        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadSession();
    return () => {
      cancelled = true;
    };
  }, []);

  async function login(email: string, password: string): Promise<User> {
    const result = await loginApi(email, password);
    setUser(result.user);
    return result.user;
  }

  function logout() {
    clearSession();
    setUser(null);
  }

  async function refreshUser() {
    try {
      const me = await getMe();
      setUser(me);
    } catch {
      clearSession();
      setUser(null);
    }
  }

  const value = useMemo(
    () => ({ user, loading, login, logout, refreshUser }),
    [user, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider.");
  return context;
}

export function roleHome(role: Role): string {
  switch (role) {
    case "operator":
      return "/app/operator";
    case "coop_admin":
      return "/app/cooperative";
    case "member":
      return "/app/member";
    case "vendor":
      return "/app/vendor";
  }
}

export function roleLabel(role: Role): string {
  switch (role) {
    case "operator":
      return "CIVA operator";
    case "coop_admin":
      return "Cooperative manager";
    case "member":
      return "Member";
    case "vendor":
      return "Vendor";
  }
}
