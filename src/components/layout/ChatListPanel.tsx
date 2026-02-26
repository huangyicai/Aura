"use client";

import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect, useState, useCallback } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Delete02Icon, Search01Icon, Notification02Icon, FileImportIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useLanguage } from '@/lib/i18n';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { usePanel } from "@/hooks/usePanel";
import { ConnectionStatus } from "./ConnectionStatus";
import { ImportSessionDialog } from "./ImportSessionDialog";
import { PlusIcon } from "@/components/icons/CustomIcons";
import { useAuth } from "@/contexts/AuthContext";
import type { ChatSession } from "@/types";

interface ChatListPanelProps {
  open: boolean;
}

function formatRelativeTime(dateStr: string, t: (key: string, params?: Record<string, string | number>) => string): string {
  const date = new Date(dateStr.includes("T") ? dateStr : dateStr + "Z");
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  const diffHr = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);

  if (diffMin < 1) return t("chat.justNow");
  if (diffMin < 60) return t("chat.minAgo", { diffMin });
  if (diffHr < 24) return t("chat.hrAgo", { diffHr });
  if (diffDay < 7) return t("chat.dayAgo", { diffDay });
  return date.toLocaleDateString();
}

const getDateGroupOrder = (t: (key: string) => string): string[] => {
  return [t("chat.today"), t("chat.yesterday"), t("chat.last7Days"), t("chat.older")];
};

const getDateGroupKey = (date: Date, t: (key: string) => string): string => {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today.getTime() - 86400000);
  const lastWeek = new Date(today.getTime() - 7 * 86400000);

  if (date >= today) return t("chat.today");
  if (date >= yesterday) return t("chat.yesterday");
  if (date >= lastWeek) return t("chat.last7Days");
  return t("chat.older");
};

function groupSessionsByDate(
  sessions: ChatSession[],
  t: (key: string) => string
): Record<string, ChatSession[]> {
  const groups: Record<string, ChatSession[]> = {};

  for (const session of sessions) {
    const date = new Date(session.updated_at);
    const group = getDateGroupKey(date, t);
    if (!groups[group]) groups[group] = [];
    groups[group].push(session);
  }
  return groups;
}

const MODE_BADGE_CONFIG = {
  code: { labelKey: "modeCode", className: "bg-blue-500/10 text-blue-500" },
  plan: { labelKey: "modePlan", className: "bg-sky-500/10 text-sky-500" },
  ask: { labelKey: "modeAsk", className: "bg-green-500/10 text-green-500" },
} as const;

export function ChatListPanel({ open }: ChatListPanelProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { streamingSessionId, pendingApprovalSessionId } = usePanel();
  const { t } = useLanguage();
  const { user } = useAuth();
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [hoveredSession, setHoveredSession] = useState<string | null>(null);
  const [deletingSession, setDeletingSession] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [pendingDeleteSessionId, setPendingDeleteSessionId] = useState<string | null>(null);

  const fetchSessions = useCallback(async () => {
    try {
      const res = await fetch("/api/chat/sessions");
      if (res.ok) {
        const data = await res.json();
        setSessions(data.sessions || []);
      }
    } catch {
      // API may not be available yet
    }
  }, []);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  // Refresh session list when navigating
  useEffect(() => {
    fetchSessions();
  }, [pathname, fetchSessions]);

  // Refresh session list when a session is created or updated
  useEffect(() => {
    const handler = () => fetchSessions();
    window.addEventListener('session-created', handler);
    window.addEventListener('session-updated', handler);
    return () => {
      window.removeEventListener('session-created', handler);
      window.removeEventListener('session-updated', handler);
    };
  }, [fetchSessions]);

  const handleDeleteSession = async (
    e: React.MouseEvent,
    sessionId: string
  ) => {
    e.preventDefault();
    e.stopPropagation();
    setPendingDeleteSessionId(sessionId);
    setDeleteConfirmOpen(true);
  };

  const confirmDeleteSession = async () => {
    if (!pendingDeleteSessionId) return;
    setDeletingSession(pendingDeleteSessionId);
    setDeleteConfirmOpen(false);
    try {
      const res = await fetch(`/api/chat/sessions/${pendingDeleteSessionId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setSessions((prev) => prev.filter((s) => s.id !== pendingDeleteSessionId));
        if (pathname === `/chat/${pendingDeleteSessionId}`) {
          router.push("/chat");
        }
      }
    } catch {
      // Silently fail
    } finally {
      setDeletingSession(null);
      setPendingDeleteSessionId(null);
    }
  };

  const filteredSessions = searchQuery
    ? sessions.filter(
        (s) =>
          s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (s.project_name &&
            s.project_name.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : sessions;

  const groupedSessions = groupSessionsByDate(filteredSessions, t);
  const DATE_GROUP_ORDER = getDateGroupOrder(t);

  if (!open) return null;

  return (
    <aside className="hidden h-full w-60 shrink-0 flex-col overflow-hidden bg-sidebar lg:flex">
      {/* Header */}
      <div className="flex h-14 shrink-0 items-center justify-between px-3 mt-5 pl-6">
        <span className="text-[13px] font-semibold tracking-tight text-sidebar-foreground">
          {t("chat.title")}
        </span>
        <ConnectionStatus />
      </div>

      {/* Search */}
      <div className="px-3 py-2">
        <div className="relative">
          <HugeiconsIcon icon={Search01Icon} className="absolute left-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder={t("chat.searchPlaceholder")}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-8 pl-7 text-xs"
          />
        </div>
      </div>

      {/* Import CLI Session */}
      <div className="px-3 pb-1">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start gap-2 h-7 text-xs text-muted-foreground hover:text-foreground"
              onClick={() => setImportDialogOpen(true)}
            >
              <HugeiconsIcon icon={FileImportIcon} className="h-3 w-3" />
              {t("chat.importCliSession")}
            </Button>
          </TooltipTrigger>
          <TooltipContent side="right">
            {t("chat.importCliTooltip")}
          </TooltipContent>
        </Tooltip>
      </div>

      {/* Chat sessions list */}
      <ScrollArea className="flex-1 min-h-0 px-3">
        <div className="flex flex-col pb-3">
          {filteredSessions.length === 0 ? (
            <p className="px-2.5 py-3 text-[11px] text-muted-foreground/60">
              {searchQuery ? t("chat.noMatchingChats") : t("chat.noConversationsYet")}
            </p>
          ) : (
            DATE_GROUP_ORDER.map((group) => {
              const groupSessions = groupedSessions[group];
              if (!groupSessions || groupSessions.length === 0) return null;
              return (
                <div key={group} className="mt-2 first:mt-0">
                  <span className="px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground/60">
                    {group}
                  </span>
                  <div className="mt-1.5 flex flex-col gap-2">
                    {groupSessions.map((session) => {
                      const isActive = pathname === `/chat/${session.id}`;
                      const isHovered = hoveredSession === session.id;
                      const isDeleting = deletingSession === session.id;
                      const isSessionStreaming = streamingSessionId === session.id;
                      const needsApproval = pendingApprovalSessionId === session.id;
                      const mode = session.mode || "code";
                      const badgeCfg = MODE_BADGE_CONFIG[mode];
                      return (
                        <div
                          key={session.id}
                          className="group relative"
                          onMouseEnter={() => setHoveredSession(session.id)}
                          onMouseLeave={() => setHoveredSession(null)}
                        >
                          <Link
                            href={`/chat/${session.id}`}
                            className={cn(
                              "relative flex flex-col gap-2 rounded-xl p-3 transition-all duration-200 border shadow-sm",
                              isActive
                                ? "bg-sidebar-accent border-sidebar-accent-foreground/20 shadow-md"
                                : "bg-card/50 border-border/60 hover:bg-card hover:border-border hover:shadow-md"
                            )}
                          >
                            {/* Title Row */}
                            <div className="flex items-start gap-2 min-w-0">
                              {/* Streaming pulse indicator */}
                              {isSessionStreaming && (
                                <span className="relative flex h-2 w-2 shrink-0 mt-1">
                                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
                                  <span className="relative inline-flex h-2 w-2 rounded-full bg-green-500" />
                                </span>
                              )}
                              <span className="flex-1 line-clamp-2 text-[13px] font-semibold leading-snug break-all">
                                {session.title}
                              </span>
                              {/* Approval reminder */}
                              {needsApproval && (
                                <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-amber-500/10 mt-0.5">
                                  <HugeiconsIcon icon={Notification02Icon} className="h-2.5 w-2.5 text-amber-500" />
                                </span>
                              )}
                            </div>

                            {/* Meta Info Row */}
                            <div className="flex items-center gap-2 flex-wrap">
                              {/* Mode badge */}
                              <span className={cn(
                                "text-[9px] px-1.5 py-0.5 rounded-md font-medium leading-none shrink-0 border",
                                isActive
                                  ? badgeCfg.className.replace("bg-", "bg-").replace("text-", "text-") + " border-current/20"
                                  : badgeCfg.className
                              )}>
                                {t(`chat.${badgeCfg.labelKey}`)}
                              </span>

                              {session.project_name && (
                                <>
                                  <span className="truncate text-[10px] text-muted-foreground/70 max-w-[120px]">
                                    {session.project_name}
                                  </span>
                                  <span className="text-muted-foreground/30 text-[10px]">
                                    ·
                                  </span>
                                </>
                              )}
                              <span className="text-[10px] text-muted-foreground/50 shrink-0">
                                {formatRelativeTime(session.updated_at, t)}
                              </span>
                            </div>

                            {/* Hover effect overlay */}
                            {isActive && (
                              <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-primary/5 to-transparent pointer-events-none" />
                            )}
                          </Link>

                          {/* Delete button */}
                          {(isHovered || isDeleting) && (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon-xs"
                                  className="absolute right-2 top-2 h-6 w-6 rounded-md bg-background/80 backdrop-blur-sm text-muted-foreground/60 hover:text-destructive hover:bg-destructive/10 shadow-sm border border-border/50"
                                  onClick={(e) =>
                                    handleDeleteSession(e, session.id)
                                  }
                                  disabled={isDeleting}
                                >
                                  <HugeiconsIcon icon={Delete02Icon} className="h-3 w-3" />
                                  <span className="sr-only">
                                    {t("chat.deleteSession")}
                                  </span>
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent side="right">
                                {t("chat.delete")}
                              </TooltipContent>
                            </Tooltip>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Floating New Chat Button */}
        <div className="sticky bottom-0 mt-2 flex justify-center pb-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                asChild
                className="h-10 w-full gap-2 shadow-lg hover:shadow-xl transition-all duration-200 bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                <Link href="/chat">
                  <PlusIcon className="h-4 w-4" />
                  <span className="text-xs font-medium">{t("common.newChat")}</span>
                </Link>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">{t("common.newChat")}</TooltipContent>
          </Tooltip>
        </div>
      </ScrollArea>

      {/* Version */}
      <div className="shrink-0 px-3 py-2 text-center">
        <span className="text-[10px] text-muted-foreground/40">
          v{process.env.NEXT_PUBLIC_APP_VERSION}
        </span>
      </div>

      {/* Import CLI Session Dialog */}
      <ImportSessionDialog
        open={importDialogOpen}
        onOpenChange={setImportDialogOpen}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>{t("chat.deleteConfirmTitle")}</DialogTitle>
            <DialogDescription>
              {t("chat.deleteConfirmDesc")}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setDeleteConfirmOpen(false)}
              disabled={!!deletingSession}
            >
              {t("common.cancel")}
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDeleteSession}
              disabled={!!deletingSession}
            >
              {deletingSession ? t("common.deleting") : t("common.confirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </aside>
  );
}
