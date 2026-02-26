"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import type { IconSvgElement } from "@hugeicons/react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n";
import { LanguageToggle } from "./LanguageToggle";
import { useAuth } from "@/contexts/AuthContext";
import {
  ChatIcon,
  ExtensionsIcon,
  SettingsIcon,
  PlusIcon,
  MoonIcon,
  SunIcon,
  LogoutIcon,
  RequirementsIcon,
} from "@/components/icons/CustomIcons";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Logout01Icon, Alert01Icon } from "@hugeicons/core-free-icons";

interface NavRailProps {
  chatListOpen: boolean;
  onToggleChatList: () => void;
  hasUpdate?: boolean;
  skipPermissionsActive?: boolean;
}

const navItems = [
  { href: "/chat", labelKey: "common.newChat", icon: ChatIcon },
  { href: "/requirements", labelKey: "common.requirements", icon: RequirementsIcon },
  { href: "/extensions", labelKey: "common.plugins", icon: ExtensionsIcon },
  { href: "/settings", labelKey: "common.settings", icon: SettingsIcon },
] as const;

export function NavRail({ chatListOpen, onToggleChatList, hasUpdate, skipPermissionsActive }: NavRailProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const { t } = useLanguage();
  const { logout, user } = useAuth();
  const [mounted, setMounted] = useState(false);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const isChatRoute = pathname === "/chat" || pathname.startsWith("/chat/");

  const handleLogout = async () => {
    try {
      // 调用登出 API 清除 cookie
      await fetch("/api/auth/logout", { method: "POST" });
    } catch (error) {
      console.error("Logout error:", error);
    }
    // 清除本地状态
    logout();
    router.push("/login");
    setLogoutDialogOpen(false);
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <aside className="flex w-14 shrink-0 flex-col items-center bg-sidebar pb-3 pt-4">
      {/* Aura Logo with Dropdown */}
      <div className="mb-6">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-12 w-12 rounded-xl hover:bg-transparent"
            >
              <img
                src="/aura-logo.svg"
                alt="Aura"
                className="h-8 w-8"
              />
              <span className="sr-only">Aura 菜单</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" side="right" className="w-56">
            <div className="flex items-center gap-3 px-3 py-3 border-b">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <span className="text-sm font-bold text-primary">
                  {user?.name?.charAt(0).toUpperCase() || 'U'}
                </span>
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-sm font-medium truncate">{user?.name || '用户'}</span>
                <span className="text-xs text-muted-foreground truncate">@{user?.username || 'user'}</span>
              </div>
            </div>
            <DropdownMenuItem
              onClick={() => router.push('/profile')}
              className="gap-2 cursor-pointer"
            >
              <span className="text-base">👤</span>
              <span>{t("menu.profile")}</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => router.push('/usage')}
              className="gap-2 cursor-pointer"
            >
              <span className="text-base">📊</span>
              <span>{t("menu.usage")}</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => setLogoutDialogOpen(true)}
              className="gap-2 cursor-pointer text-destructive focus:text-destructive"
            >
              <span className="text-base">🚪</span>
              <span>{t("menu.logout")}</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Nav icons */}
      <nav className="flex flex-1 flex-col items-center gap-1">
        {navItems.map((item) => {
          const isActive =
            item.href === "/chat"
              ? pathname === "/chat" || pathname.startsWith("/chat/")
              : item.href === "/extensions"
                ? pathname.startsWith("/extensions")
                : pathname === item.href || pathname.startsWith(item.href + "?");

          return (
            <Tooltip key={item.href}>
              <TooltipTrigger asChild>
                {item.href === "/chat" ? (
                  <Button
                    variant="ghost"
                    size="icon"
                    className={cn(
                      "h-10 w-10",
                      isActive && "bg-sidebar-accent text-sidebar-accent-foreground"
                    )}
                    onClick={() => {
                      if (!isChatRoute) {
                        // Navigate to chat page first, then open chat list
                        router.push("/chat");
                        onToggleChatList();
                      } else {
                        onToggleChatList();
                      }
                    }}
                  >
                    <item.icon className="h-5 w-5" />
                    <span className="sr-only">{t(item.labelKey)}</span>
                  </Button>
                ) : (
                  <div className="relative">
                    <Button
                      asChild
                      variant="ghost"
                      size="icon"
                      className={cn(
                        "h-10 w-10",
                        isActive && "bg-sidebar-accent text-sidebar-accent-foreground"
                      )}
                    >
                      <Link href={item.href}>
                        <item.icon className="h-5 w-5" />
                        <span className="sr-only">{t(item.labelKey)}</span>
                      </Link>
                    </Button>
                    {item.href === "/settings" && hasUpdate && (
                      <span className="absolute top-0.5 right-0.5 h-2 w-2 rounded-full bg-blue-500" />
                    )}
                  </div>
                )}
              </TooltipTrigger>
              <TooltipContent side="right">{t(item.labelKey)}</TooltipContent>
            </Tooltip>
          );
        })}
      </nav>

      {/* Bottom: skip-permissions indicator + language + theme toggle + logout */}
      <div className="mt-auto flex flex-col items-center gap-2">
        {skipPermissionsActive && (
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="flex h-8 w-8 items-center justify-center">
                <span className="relative flex h-3 w-3">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange-400 opacity-75" />
                  <span className="relative inline-flex h-3 w-3 rounded-full bg-orange-500" />
                </span>
              </div>
            </TooltipTrigger>
            <TooltipContent side="right">{t("autoApprove.isActive")}</TooltipContent>
          </Tooltip>
        )}
        <LanguageToggle />
        {mounted && (
          <>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                  className="h-8 w-8"
                >
                  {theme === "dark" ? (
                    <SunIcon className="h-4 w-4" />
                  ) : (
                    <MoonIcon className="h-4 w-4" />
                  )}
                  <span className="sr-only">{t("theme.toggle")}</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right">
                {theme === "dark" ? t("theme.light") : t("theme.dark")}
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setLogoutDialogOpen(true)}
                  className="h-8 w-8"
                >
                  <LogoutIcon className="h-4 w-4" />
                  <span className="sr-only">登出</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right">登出</TooltipContent>
            </Tooltip>
          </>
        )}
      </div>

      {/* Logout Confirmation Dialog */}
      <AlertDialog open={logoutDialogOpen} onOpenChange={setLogoutDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <HugeiconsIcon icon={Alert01Icon} className="h-5 w-5 text-destructive" />
              {t("menu.logoutConfirmTitle")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t("menu.logoutConfirmDescription")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setLogoutDialogOpen(false)}>
              {t("menu.logoutCancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleLogout}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              <HugeiconsIcon icon={Logout01Icon} className="h-4 w-4 mr-2" />
              {t("menu.logoutConfirmAction")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </aside>
  );
}
