import React, { createContext, useState, useContext } from "react";

const AuthContext = createContext();

const API_BASE = "http://localhost:8080";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  const login = async (username, password) => {
    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      if (!res.ok) {
        const text = await res.text();
        return {
          success: false,
          error: text || "Invalid credentials",
        };
      }
      const data = await res.json();
      setUser({
        id: data.id,
        username,
        name: data.displayName,
        role: data.role,
      });
      return { success: true };
    } catch (e) {
      return { success: false, error: e.message || "Login failed" };
    }
  };

  const logout = () => setUser(null);

  const value = {
    user,
    isAuthenticated: !!user,
    role: user?.role,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
