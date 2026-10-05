import { createContext, useContext, useState, useCallback, useEffect } from "react";
import { authApi } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(() => {
    const stored = localStorage.getItem("ctug_admin_profile");
    return stored ? JSON.parse(stored) : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("ctug_admin_token");
    if (!token) {
      setLoading(false);
      return;
    }
    authApi
      .me()
      .then((res) => {
        setAdmin(res.data.data.admin);
        localStorage.setItem("ctug_admin_profile", JSON.stringify(res.data.data.admin));
      })
      .catch(() => {
        localStorage.removeItem("ctug_admin_token");
        localStorage.removeItem("ctug_admin_profile");
        setAdmin(null);
      })
      .finally(() => setLoading(false));

    const handleAuthExpired = () => {
      localStorage.removeItem("ctug_admin_token");
      localStorage.removeItem("ctug_admin_profile");
      setAdmin(null);
    };
    window.addEventListener("auth-expired", handleAuthExpired);
    return () => window.removeEventListener("auth-expired", handleAuthExpired);
  }, []);

  const login = useCallback(async (email, password) => {
    const res = await authApi.login(email, password);
    localStorage.setItem("ctug_admin_token", res.data.data.token);
    localStorage.setItem("ctug_admin_profile", JSON.stringify(res.data.data.admin));
    setAdmin(res.data.data.admin);
    return res.data.data.admin;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("ctug_admin_token");
    localStorage.removeItem("ctug_admin_profile");
    setAdmin(null);
  }, []);

  return (
    <AuthContext.Provider value={{ admin, loading, login, logout, isAuthenticated: !!admin }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
