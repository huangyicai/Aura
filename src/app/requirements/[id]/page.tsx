"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeftIcon,
  Loading02Icon,
  Edit02Icon,
  Delete02Icon as TrashIcon,
  ChartBarLineIcon,
  File02Icon,
  ClockIcon,
  FolderOpenIcon,
  BookmarkCheck02Icon as SealCheckIcon,
} from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";

interface Requirement {
  id: string;
  description: string;
  version: string;
  file_path: string;
  file_type: string;
  status: "pending" | "partial" | "complete";
  execution_node: string;
  created_at: string;
  updated_at: string;
}

export default function RequirementDetailPage() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const params = useParams();
  const { t } = useLanguage();

  const [requirement, setRequirement] = useState<Requirement | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRequirement = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/requirements/${params.id}`);
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to fetch requirement");
      }
      const data = await res.json();
      setRequirement(data.requirement);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load requirement");
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    if (isAuthenticated && params.id) {
      fetchRequirement();
    }
  }, [isAuthenticated, params.id, fetchRequirement]);

  if (!isAuthenticated) {
    return null;
  }

  const handleDelete = async () => {
    if (!confirm(t("requirements.confirmDelete"))) return;

    try {
      const res = await fetch(`/api/requirements?id=${requirement?.id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to delete requirement");
      }

      router.push("/requirements");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete requirement");
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "outline"> = {
      pending: "secondary",
      partial: "outline",
      complete: "default",
    };

    const labels: Record<string, string> = {
      pending: t("requirements.statusPending"),
      partial: t("requirements.statusPartial"),
      complete: t("requirements.statusComplete"),
    };

    return (
      <Badge variant={variants[status] || "secondary"} className="text-sm">
        {labels[status] || status}
      </Badge>
    );
  };

  const getFileTypeLabel = (fileType: string) => {
    const labels: Record<string, string> = {
      pdf: "PDF",
      word: "Word",
      link: "链接",
    };
    return labels[fileType] || fileType;
  };

  if (loading) {
    return (
      <div className="container max-w-4xl mx-auto py-8 px-4">
        <div className="flex items-center justify-center py-12">
          <HugeiconsIcon
            icon={Loading02Icon}
            className="h-5 w-5 animate-spin text-muted-foreground"
          />
          <span className="ml-2 text-sm text-muted-foreground">
            {t("requirements.loading")}
          </span>
        </div>
      </div>
    );
  }

  if (error || !requirement) {
    return (
      <div className="container max-w-4xl mx-auto py-8 px-4">
        <div className="rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error || t("requirements.notFound")}
        </div>
      </div>
    );
  }

  return (
    <div className="container max-w-4xl mx-auto py-8 px-4">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push("/requirements")}
              className="gap-2"
            >
              <HugeiconsIcon icon={ArrowLeftIcon} className="h-4 w-4" />
              {t("requirements.back")}
            </Button>
            <div>
              <h1 className="text-2xl font-bold">{t("requirements.viewDetail")}</h1>
              <p className="text-sm text-muted-foreground mt-1">
                ID: {requirement.id}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push(`/requirements/${requirement.id}/analyze`)}
              className="gap-2"
            >
              <HugeiconsIcon icon={ChartBarLineIcon} className="h-4 w-4" />
              {t("requirements.analyze")}
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="gap-2"
            >
              <HugeiconsIcon icon={Edit02Icon} className="h-4 w-4" />
              {t("requirements.edit")}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleDelete}
              className="gap-2 text-destructive hover:text-destructive"
            >
              <HugeiconsIcon icon={TrashIcon} className="h-4 w-4" />
              {t("requirements.delete")}
            </Button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}

        {/* Requirement Details */}
        <div className="space-y-4">
          {/* Description */}
          <div className="rounded-lg border border-border bg-card p-6">
            <h2 className="text-lg font-semibold mb-3">{t("requirements.description")}</h2>
            <p className="text-sm whitespace-pre-wrap">{requirement.description}</p>
          </div>

          {/* Metadata Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Status */}
            <div className="rounded-lg border border-border bg-card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{t("requirements.status")}</p>
                  <p className="text-lg font-medium mt-1">
                    {getStatusBadge(requirement.status)}
                  </p>
                </div>
                <HugeiconsIcon
                  icon={SealCheckIcon}
                  className="h-8 w-8 text-muted-foreground/50"
                />
              </div>
            </div>

            {/* Version */}
            <div className="rounded-lg border border-border bg-card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{t("requirements.version")}</p>
                  <p className="text-lg font-medium mt-1">
                    {requirement.version || "-"}
                  </p>
                </div>
                <HugeiconsIcon
                  icon={ClockIcon}
                  className="h-8 w-8 text-muted-foreground/50"
                />
              </div>
            </div>

            {/* File */}
            <div className="rounded-lg border border-border bg-card p-6">
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-muted-foreground">{t("requirements.file")}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <HugeiconsIcon icon={File02Icon} className="h-4 w-4 text-muted-foreground" />
                    <Badge variant="outline" className="text-xs">
                      {getFileTypeLabel(requirement.file_type)}
                    </Badge>
                    <p className="text-lg font-medium truncate">
                      {requirement.file_path || "-"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Execution Node */}
            <div className="rounded-lg border border-border bg-card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{t("requirements.executionNode")}</p>
                  <p className="text-lg font-medium mt-1">
                    {requirement.execution_node || "-"}
                  </p>
                </div>
                <HugeiconsIcon
                  icon={FolderOpenIcon}
                  className="h-8 w-8 text-muted-foreground/50"
                />
              </div>
            </div>
          </div>

          {/* Timestamps */}
          <div className="rounded-lg border border-border bg-card p-6">
            <h2 className="text-lg font-semibold mb-3">{t("requirements.timestamps")}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">{t("requirements.createdAt")}</p>
                <p className="font-medium mt-1">
                  {new Date(requirement.created_at).toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">{t("requirements.updatedAt")}</p>
                <p className="font-medium mt-1">
                  {new Date(requirement.updated_at).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
