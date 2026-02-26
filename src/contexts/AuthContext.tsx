"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";

interface User {
  id: string;
  username: string;
  name: string;
}

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  login: (token: string, user: User) => void;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 只在客户端检查本地存储
    if (typeof window !== "undefined") {
      try {
        const token = localStorage.getItem("auth_token");
        const userStr = localStorage.getItem("user");

        if (token && userStr) {
          const userData = JSON.parse(userStr);
          setIsAuthenticated(true);
          setUser(userData);
        }
      } catch (error) {
        console.error("Failed to parse user data:", error);
        // 清除无效的数据
        if (typeof window !== "undefined") {
          localStorage.removeItem("auth_token");
          localStorage.removeItem("user");
        }
      }
    }

    setLoading(false);
  }, []);

  // 设置全局 fetch 拦截器
  useEffect(() => {
    if (typeof window === "undefined") return;

    // 保存原始的 fetch
    const originalFetch = window.fetch;

    // 创建自定义的 fetch 函数
    window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
      // 获取用户 ID
      let userId = null;
      const userStr = localStorage.getItem("user");
      if (userStr) {
        try {
          const userData = JSON.parse(userStr) as User;
          userId = userData.id;
        } catch (e) {
          console.error("Failed to parse user:", e);
        }
      }

      // 如果是 API 请求，添加用户 ID
      const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
      if (url.includes("/api/") && userId) {
        const headers = new Headers(init?.headers);
        headers.set("x-user-id", userId);

        return originalFetch(input, {
          ...init,
          headers,
        });
      }

      // 其他请求正常处理
      return originalFetch(input, init);
    };

    // 清理函数：恢复原始 fetch
    return () => {
      window.fetch = originalFetch;
    };
  }, []);

  const login = (token: string, userData: User) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("auth_token", token);
      localStorage.setItem("user", JSON.stringify(userData));
    }
    setIsAuthenticated(true);
    setUser(userData);
  };

  const logout = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("auth_token");
      localStorage.removeItem("user");
    }
    setIsAuthenticated(false);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ isAuthenticated, user, login, logout, loading }}
    >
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
