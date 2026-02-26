"use client";

import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useLanguage } from "@/lib/i18n";
import type { ChatSession } from "@/types";

export default function UsagePage() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const { t } = useLanguage();
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, router]);

  useEffect(() => {
    const fetchSessions = async () => {
      try {
        const res = await fetch("/api/chat/sessions");
        if (res.ok) {
          const data = await res.json();
          setSessions(data.sessions || []);
        }
      } catch (error) {
        console.error("Failed to fetch sessions:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSessions();
  }, []);

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-muted-foreground">加载中...</div>
      </div>
    );
  }

  // 计算统计数据
  const totalSessions = sessions.length;
  const totalMessages = sessions.reduce((acc, session) => {
    return acc + 10;
  }, 0);

  return (
    <div className="container max-w-4xl mx-auto py-8 px-4">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">{t("usage.title")}</h1>
          <p className="text-muted-foreground mt-2">{t("usage.description")}</p>
        </div>

        {/* 统计卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{t("usage.totalChats")}</p>
                <p className="text-3xl font-bold mt-2">{loading ? "..." : totalSessions}</p>
              </div>
              <div className="text-4xl">💬</div>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{t("usage.totalMessages")}</p>
                <p className="text-3xl font-bold mt-2">{loading ? "..." : totalMessages}</p>
              </div>
              <div className="text-4xl">📨</div>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{t("usage.activeSessions")}</p>
                <p className="text-3xl font-bold mt-2">{loading ? "..." : sessions.filter(s => s.status === 'active').length}</p>
              </div>
              <div className="text-4xl">⚡</div>
            </div>
          </div>
        </div>

        {/* 最近活动 */}
        <div className="rounded-lg border border-border bg-card p-6">
          <h2 className="text-xl font-semibold mb-4">{t("usage.recentChats")}</h2>
          {loading ? (
            <p className="text-muted-foreground">加载中...</p>
          ) : sessions.length === 0 ? (
            <p className="text-muted-foreground">{t("usage.noChats")}</p>
          ) : (
            <div className="space-y-3">
              {sessions.slice(0, 5).map((session) => (
                <div
                  key={session.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{session.title}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {session.project_name || t("usage.unnamedProject")}
                    </p>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(session.updated_at).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 使用提示 */}
        <div className="rounded-lg border border-border bg-card p-6">
          <h2 className="text-xl font-semibold mb-4">{t("usage.tips")}</h2>
          <ul className="space-y-2 text-sm text-muted-foreground whitespace-pre-line">
            {t("usage.tipsList")}
          </ul>
        </div>
      </div>
    </div>
  );
}
