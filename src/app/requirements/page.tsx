"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/lib/i18n";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Add01Icon as PlusIcon,
  Search01Icon,
  Loading02Icon,
  File02Icon,
  Edit02Icon,
  Delete02Icon as TrashIcon,
  EyeIcon,
  ChartBarLineIcon,
  ArrowRight01Icon,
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

interface CreateRequirementData {
  description: string;
  version: string;
  filePath: string;
  fileType: string;
  executionNode: string;
}

export default function RequirementsPage() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const { t } = useLanguage();

  const [requirements, setRequirements] = useState<Requirement[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<CreateRequirementData>({
    description: "",
    version: "",
    filePath: "",
    fileType: "link",
    executionNode: "",
  });

  const fetchRequirements = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/requirements");
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to fetch requirements");
      }
      const data = await res.json();
      setRequirements(data.requirements || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load requirements");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchRequirements();
    }
  }, [isAuthenticated, fetchRequirements]);

  if (!isAuthenticated) {
    return null;
  }

  const handleCreate = async () => {
    if (!formData.description.trim()) {
      setError(t("requirements.errors.descriptionRequired"));
      return;
    }

    setCreating(true);
    setError(null);
    try {
      const res = await fetch("/api/requirements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to create requirement");
      }

      setCreateDialogOpen(false);
      setFormData({
        description: "",
        version: "",
        filePath: "",
        fileType: "link",
        executionNode: "",
      });
      fetchRequirements();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create requirement");
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t("requirements.confirmDelete"))) return;

    try {
      const res = await fetch(`/api/requirements?id=${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to delete requirement");
      }

      fetchRequirements();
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
      <Badge variant={variants[status] || "secondary"}>
        {labels[status] || status}
      </Badge>
    );
  };

  const filteredRequirements = searchQuery
    ? requirements.filter(
        (r) =>
          r.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          r.version.toLowerCase().includes(searchQuery.toLowerCase()) ||
          r.execution_node.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : requirements;

  return (
    <div className="container max-w-7xl mx-auto py-8 px-4">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">{t("requirements.title")}(开发中...)</h1>
            <p className="text-muted-foreground mt-2">
              {t("requirements.description")}
            </p>
          </div>
          <Button onClick={() => setCreateDialogOpen(true)} className="gap-2">
            <HugeiconsIcon icon={PlusIcon} className="h-4 w-4" />
            {t("requirements.addNew")}
          </Button>
        </div>

        {/* Search */}
        <div className="relative">
          <HugeiconsIcon
            icon={Search01Icon}
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            placeholder={t("requirements.searchPlaceholder")}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Error */}
        {error && (
          <div className="rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}

        {/* Requirements Table */}
        <div className="rounded-lg border border-border bg-card">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <HugeiconsIcon
                icon={Loading02Icon}
                className="h-5 w-5 animate-spin text-muted-foreground"
              />
              <span className="ml-2 text-sm text-muted-foreground">
                {t("requirements.loading")}
              </span>
            </div>
          ) : filteredRequirements.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <HugeiconsIcon
                icon={FolderOpenIcon}
                className="h-8 w-8 mb-2 opacity-40"
              />
              <p className="text-sm">
                {searchQuery
                  ? t("requirements.noMatchingRequirements")
                  : t("requirements.noRequirements")}
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">#</TableHead>
                  <TableHead>{t("requirements.description")}</TableHead>
                  <TableHead className="w-24">{t("requirements.version")}</TableHead>
                  <TableHead className="w-32">{t("requirements.file")}</TableHead>
                  <TableHead className="w-32">{t("requirements.status")}</TableHead>
                  <TableHead className="w-40">{t("requirements.executionNode")}</TableHead>
                  <TableHead className="w-32 text-right">
                    {t("requirements.operations")}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRequirements.map((req, index) => (
                  <TableRow key={req.id}>
                    <TableCell className="text-sm text-muted-foreground">
                      {index + 1}
                    </TableCell>
                    <TableCell className="font-medium max-w-md">
                      <div className="truncate">{req.description}</div>
                    </TableCell>
                    <TableCell className="text-sm">{req.version || "-"}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-sm">
                        <HugeiconsIcon icon={File02Icon} className="h-3.5 w-3.5" />
                        <span className="truncate max-w-[150px]" title={req.file_path}>
                          {req.file_path || "-"}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(req.status)}</TableCell>
                    <TableCell className="text-sm">{req.execution_node || "-"}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <span className="sr-only">{t("requirements.openMenu")}</span>
                            <HugeiconsIcon icon={Edit02Icon} className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => router.push(`/requirements/${req.id}`)}
                          >
                            <HugeiconsIcon icon={EyeIcon} className="h-4 w-4 mr-2" />
                            {t("requirements.view")}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => router.push(`/requirements/${req.id}/analyze`)}
                          >
                            <HugeiconsIcon icon={ChartBarLineIcon} className="h-4 w-4 mr-2" />
                            {t("requirements.analyze")}
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <HugeiconsIcon icon={ArrowRight01Icon} className="h-4 w-4 mr-2" />
                            {t("requirements.transfer")}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleDelete(req.id)}
                            className="text-destructive"
                          >
                            <HugeiconsIcon icon={TrashIcon} className="h-4 w-4 mr-2" />
                            {t("requirements.delete")}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </div>

      {/* Create Requirement Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{t("requirements.addNew")}</DialogTitle>
            <DialogDescription>
              {t("requirements.createDescription")}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="description">
                {t("requirements.descriptionLabel")} <span className="text-destructive">*</span>
              </Label>
              <Input
                id="description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder={t("requirements.descriptionPlaceholder")}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="version">{t("requirements.version")}</Label>
              <Input
                id="version"
                value={formData.version}
                onChange={(e) =>
                  setFormData({ ...formData, version: e.target.value })
                }
                placeholder={t("requirements.versionPlaceholder")}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="fileType">{t("requirements.fileType")}</Label>
              <select
                id="fileType"
                value={formData.fileType}
                onChange={(e) =>
                  setFormData({ ...formData, fileType: e.target.value })
                }
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="link">{t("requirements.fileTypeLink")}</option>
                <option value="pdf">{t("requirements.fileTypePdf")}</option>
                <option value="word">{t("requirements.fileTypeWord")}</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="filePath">{t("requirements.filePath")}</Label>
              <Input
                id="filePath"
                value={formData.filePath}
                onChange={(e) =>
                  setFormData({ ...formData, filePath: e.target.value })
                }
                placeholder={
                  formData.fileType === "link"
                    ? t("requirements.linkPlaceholder")
                    : t("requirements.filePathPlaceholder")
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="executionNode">{t("requirements.executionNode")}</Label>
              <Input
                id="executionNode"
                value={formData.executionNode}
                onChange={(e) =>
                  setFormData({ ...formData, executionNode: e.target.value })
                }
                placeholder={t("requirements.executionNodePlaceholder")}
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setCreateDialogOpen(false)}
              disabled={creating}
            >
              {t("requirements.cancel")}
            </Button>
            <Button onClick={handleCreate} disabled={creating}>
              {creating ? (
                <>
                  <HugeiconsIcon
                    icon={Loading02Icon}
                    className="h-4 w-4 mr-2 animate-spin"
                  />
                  {t("requirements.creating")}
                </>
              ) : (
                t("requirements.create")
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
