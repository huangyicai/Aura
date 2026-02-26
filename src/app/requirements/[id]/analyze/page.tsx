"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeftIcon,
  Loading02Icon,
  MagicWand01Icon,
  ArrowUp02Icon,
  StopCircleIcon,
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
}

interface AnalysisMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export default function RequirementAnalysisPage() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const params = useParams();
  const { t } = useLanguage();

  const [requirement, setRequirement] = useState<Requirement | null>(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisMessage[]>([]);
  const [userPrompt, setUserPrompt] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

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

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [analysisResult]);

  if (!isAuthenticated) {
    return null;
  }

  const handleAnalyze = async () => {
    if (!requirement) return;

    setAnalyzing(true);
    setError(null);

    // Add user message to history
    const newUserMessage: AnalysisMessage = {
      role: "user",
      content: userPrompt || t("requirements.analyzePrompt"),
      timestamp: new Date().toISOString(),
    };
    setAnalysisResult((prev) => [...prev, newUserMessage]);

    try {
      // This is a placeholder for the actual analysis API
      // In a real implementation, you would call your AI analysis endpoint
      const reqContent = `
需求描述: ${requirement.description}
版本: ${requirement.version}
文件: ${requirement.file_path} (${requirement.file_type})
执行节点: ${requirement.execution_node}
当前状态: ${requirement.status}
      `;

      const prompt = userPrompt || t("requirements.analyzePrompt");
      const fullPrompt = `请分析以下需求：\n\n${reqContent}\n\n用户问题: ${prompt}`;

      // Simulate AI response (replace with actual API call)
      await new Promise((resolve) => setTimeout(resolve, 2000));

      const aiResponse: AnalysisMessage = {
        role: "assistant",
        content: `这是一个需求分析的模拟响应。在实际实现中，这里将调用AI API对需求进行深入分析。

## 需求概述
${requirement.description}

## 分析维度
1. **需求完整性**: 需要补充更多细节
2. **技术可行性**: 需要评估技术栈
3. **资源需求**: 人力和时间成本
4. **风险评估**: 潜在的技术和业务风险

## 建议
- 建议将状态从"${requirement.status}"更新为"partial"
- 需要明确执行节点的具体实现方式
- 建议添加测试用例和验收标准`,
        timestamp: new Date().toISOString(),
      };

      setAnalysisResult((prev) => [...prev, aiResponse]);
      setUserPrompt("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to analyze requirement");
    } finally {
      setAnalyzing(false);
    }
  };

  if (loading) {
    return (
      <div className="container max-w-5xl mx-auto py-8 px-4">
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
      <div className="container max-w-5xl mx-auto py-8 px-4">
        <div className="rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error || t("requirements.notFound")}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)]">
      {/* Header */}
      <div className="border-b border-border bg-card px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push(`/requirements/${requirement.id}`)}
              className="gap-2"
            >
              <HugeiconsIcon icon={ArrowLeftIcon} className="h-4 w-4" />
              {t("requirements.back")}
            </Button>
            <div>
              <h1 className="text-xl font-bold">{t("requirements.analyzeTitle")}</h1>
              <p className="text-sm text-muted-foreground mt-1">
                {requirement.description.substring(0, 100)}
                {requirement.description.length > 100 ? "..." : ""}
              </p>
            </div>
          </div>
          <Badge variant="outline">
            {requirement.version || t("requirements.noVersion")}
          </Badge>
        </div>
      </div>

      {/* Analysis Content */}
      <div className="flex-1 overflow-y-auto px-6 py-4">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Requirement Info Card */}
          <div className="rounded-lg border border-border bg-card p-4">
            <div className="flex items-start gap-3">
              <HugeiconsIcon
                icon={MagicWand01Icon}
                className="h-5 w-5 text-primary mt-0.5"
              />
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-sm">{t("requirements.requirementInfo")}</h3>
                <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                  {requirement.description}
                </p>
                <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                  <span>{t("requirements.version")}: {requirement.version || "-"}</span>
                  <span>•</span>
                  <span>{t("requirements.status")}: {
                    requirement.status === "pending"
                      ? t("requirements.statusPending")
                      : requirement.status === "partial"
                      ? t("requirements.statusPartial")
                      : t("requirements.statusComplete")
                  }</span>
                  <span>•</span>
                  <span className="truncate">{requirement.file_path || t("requirements.noFile")}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Analysis Messages */}
          {analysisResult.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <HugeiconsIcon
                icon={MagicWand01Icon}
                className="h-12 w-12 mx-auto mb-3 opacity-40"
              />
              <p className="text-sm">{t("requirements.startAnalysis")}</p>
              <p className="text-xs mt-1 opacity-60">{t("requirements.analysisHint")}</p>
            </div>
          ) : (
            <div className="space-y-4">
              {analysisResult.map((message, index) => (
                <div
                  key={index}
                  className={cn(
                    "flex gap-3",
                    message.role === "user" ? "justify-end" : "justify-start"
                  )}
                >
                  {message.role === "assistant" && (
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <HugeiconsIcon icon={MagicWand01Icon} className="h-4 w-4 text-primary" />
                    </div>
                  )}
                  <div
                    className={cn(
                      "rounded-lg px-4 py-3 max-w-[80%]",
                      message.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted"
                    )}
                  >
                    <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                  </div>
                </div>
              ))}
              {analyzing && (
                <div className="flex gap-3">
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <HugeiconsIcon
                      icon={Loading02Icon}
                      className="h-4 w-4 text-primary animate-spin"
                    />
                  </div>
                  <div className="rounded-lg px-4 py-3 bg-muted">
                    <p className="text-sm text-muted-foreground">
                      {t("requirements.analyzing")}
                    </p>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
      </div>

      {/* Input Area */}
      <div className="border-t border-border bg-card px-6 py-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex gap-3">
            <input
              type="text"
              value={userPrompt}
              onChange={(e) => setUserPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !analyzing) {
                  e.preventDefault();
                  handleAnalyze();
                }
              }}
              placeholder={t("requirements.analysisPlaceholder")}
              className="flex-1 rounded-md border border-input bg-background px-4 py-2 text-sm"
              disabled={analyzing}
            />
            <Button
              onClick={handleAnalyze}
              disabled={analyzing || !userPrompt.trim()}
              className="gap-2"
            >
              {analyzing ? (
                <>
                  <HugeiconsIcon
                    icon={StopCircleIcon}
                    className="h-4 w-4"
                  />
                  {t("requirements.analyzing")}
                </>
              ) : (
                <>
                  <HugeiconsIcon icon={ArrowUp02Icon} className="h-4 w-4" />
                  {t("requirements.send")}
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
