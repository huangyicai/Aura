"use client";

import { usePathname } from "next/navigation";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { useAuth } from "@/contexts/AuthContext";

export function AuthenticatedAppShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    // 如果在登录页面，不需要检查认证
    if (pathname === "/login") {
      setIsChecking(false);
      return;
    }

    // 检查认证状态
    if (!loading) {
      if (!isAuthenticated) {
        router.push("/login");
      } else {
        setIsChecking(false);
      }
    }
  }, [isAuthenticated, loading, pathname, router]);

  // 如果在登录页面，直接返回 children
  if (pathname === "/login") {
    return <>{children}</>;
  }

  // 如果正在检查认证状态，显示加载
  if (isChecking || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-muted-foreground">加载中...</div>
      </div>
    );
  }

  // 如果未认证，返回 null（会重定向到登录页）
  if (!isAuthenticated) {
    return null;
  }

  // 已认证，显示 AppShell
  return <AppShell>{children}</AppShell>;
}
