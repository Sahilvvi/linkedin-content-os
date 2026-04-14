"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { authAPI } from "@/lib/api";

interface User {
  id: string;
  email: string;
  name: string | null;
  niche: string | null;
  linkedinId: string | null;
  linkedinProfileUrl: string | null;
  linkedinProfilePic: string | null;
  linkedinHeadline: string | null;
  createdAt: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, name?: string) => Promise<void>;
  logout: () => void;
  updateUser: (data: { name?: string; niche?: string }) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    if (savedToken) {
      setToken(savedToken);
      authAPI
        .getMe(savedToken)
        .then((data) => {
          setUser(data.user);
        })
        .catch(() => {
          localStorage.removeItem("token");
          setToken(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const data = await authAPI.login(email, password);
    setUser(data.user);
    setToken(data.token);
    localStorage.setItem("token", data.token);
  }, []);

  const signup = useCallback(async (email: string, password: string, name?: string) => {
    const data = await authAPI.signup(email, password, name);
    setUser(data.user);
    setToken(data.token);
    localStorage.setItem("token", data.token);
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("token");
  }, []);

  const updateUser = useCallback(async (data: { name?: string; niche?: string }) => {
    if (!token) return;
    const result = await authAPI.updateProfile(token, data);
    setUser(result.user);
  }, [token]);

  return (
    <AuthContext.Provider value={{ user, token, loading, login, signup, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
