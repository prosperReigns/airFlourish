import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { api, setAccessToken } from "./api";

export type User = {
  id?: number;
  email: string;
  first_name?: string;
  last_name?: string;
  user_type: "admin" | "agent" | "regular";
};

type AuthContextValue = {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem("af_access"));
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem("af_user");
    return saved ? JSON.parse(saved) as User : null;
  });

  useEffect(() => { setAccessToken(token); }, [token]);

  const login = async (email: string, password: string) => {
    const response = await api.post("token/", { email, password });
    const data = response.data;
    const nextToken = data.access as string;
    const nextUser: User = {
      id: data.user_id,
      email: data.email,
      first_name: data.first_name,
      last_name: data.last_name,
      user_type: data.user_type,
    };
    localStorage.setItem("af_access", nextToken);
    localStorage.setItem("af_refresh", data.refresh);
    localStorage.setItem("af_user", JSON.stringify(nextUser));
    setAccessToken(nextToken);
    setToken(nextToken);
    setUser(nextUser);
  };

  const logout = () => {
    const refresh = localStorage.getItem("af_refresh");
    if (refresh) void api.post("users/logout/", { refresh }).catch(() => undefined);
    localStorage.removeItem("af_access");
    localStorage.removeItem("af_refresh");
    localStorage.removeItem("af_user");
    setAccessToken(null);
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used within AuthProvider");
  return value;
}
