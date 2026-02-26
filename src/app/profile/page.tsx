"use client";

import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useLanguage } from "@/lib/i18n";

export default function ProfilePage() {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();
  const { t } = useLanguage();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, router]);

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-muted-foreground">加载中...</div>
      </div>
    );
  }

  return (
    <div className="container max-w-2xl mx-auto py-8 px-4">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">{t("profile.title")}</h1>
          <p className="text-muted-foreground mt-2">{t("profile.description")}</p>
        </div>

        {/* 用户信息卡片 */}
        <div className="rounded-lg border border-border bg-card p-6 space-y-4">
          <h2 className="text-xl font-semibold">{t("profile.accountInfo")}</h2>

          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
              <span className="text-2xl font-bold text-primary">
                {user?.name?.charAt(0) || 'U'}
              </span>
            </div>
            <div>
              <p className="text-lg font-medium">{user?.name || '用户'}</p>
              <p className="text-sm text-muted-foreground">@{user?.username || 'user'}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-4 border-t">
            <div>
              <p className="text-sm text-muted-foreground">{t("profile.username")}</p>
              <p className="font-medium">{user?.username || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">{t("profile.displayName")}</p>
              <p className="font-medium">{user?.name || '-'}</p>
            </div>
          </div>
        </div>

        {/* 功能说明 */}
        <div className="rounded-lg border border-border bg-card p-6">
          <h2 className="text-xl font-semibold mb-4">{t("profile.features")}</h2>
          <ul className="space-y-2 text-sm text-muted-foreground whitespace-pre-line">
            {t("profile.featuresList")}
          </ul>
        </div>
      </div>
    </div>
  );
}
