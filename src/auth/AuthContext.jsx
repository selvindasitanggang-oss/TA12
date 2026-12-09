import { createContext, useContext, useState } from "react";
import { apiRequest } from "../api/client";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("user") || "null"),
  );

  const loading = false;

  async function login(email, password) {
    const result = await apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });

    const currentUser = result.user;

    if (!currentUser) {
      throw new Error("Data pengguna tidak ditemukan pada respons Laravel.");
    }

    if (result.access_token) localStorage.setItem("token", result.access_token);
    localStorage.setItem("user", JSON.stringify(currentUser));
    setUser(currentUser);
  }

  async function register(name, email, password, password_confirmation) {
    return apiRequest("/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password, password_confirmation }),
    });
  }

  async function logout() {
    try {
      if (localStorage.getItem("token")) {
        await apiRequest("/auth/logout", { method: "POST" });
      }
    } finally {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      setUser(null);
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}
