"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  CheckCircle2,
  LoaderCircle,
  RotateCcw,
  Settings2,
  Sparkles,
} from "lucide-react";
import { confirmNoteAction } from "@/actions/ai";
import { Button } from "@/components/ui/button";
import type { ActionResult } from "@/lib/types";

export function ConfirmNotePanel({
  logId,
  confirmed,
  hasAnalysis,
  configured,
}: {
  logId: string;
  confirmed: boolean;
  hasAnalysis: boolean;
  configured: boolean;
}) {
  const [state, formAction, pending] = useActionState<
    ActionResult,
    FormData
  >(confirmNoteAction, {});

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold text-ink">
            {confirmed ? (
              <CheckCircle2 className="size-4 text-success" />
            ) : (
              <Sparkles className="size-4 text-moss" />
            )}
            {hasAnalysis
              ? "知识分析已生成"
              : confirmed
                ? "笔记已确认，等待 AI 分析"
                : "确认内容无误后，再交给 AI"}
          </p>
          <p className="mt-1 text-xs leading-5 text-moss/50">
            AI 会读取这篇笔记，提取知识框架、知识点和应重点追问的方向；不会自动出题。
          </p>
        </div>
        <form action={formAction}>
          <input type="hidden" name="logId" value={logId} />
          <Button type="submit" disabled={pending || !configured}>
            {pending ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : hasAnalysis ? (
              <RotateCcw className="size-4" />
            ) : (
              <Sparkles className="size-4" />
            )}
            {hasAnalysis ? "重新生成分析" : "确认并生成知识分析"}
          </Button>
        </form>
      </div>

      {!configured && (
        <div className="mt-4 flex flex-col gap-2 rounded-xl border border-gold/30 bg-gold/15 px-4 py-3 text-xs text-ink sm:flex-row sm:items-center sm:justify-between">
          <span>先配置 AI，之后才能生成知识分析和三种检验。</span>
          <Link
            href="/settings#ai-setup"
            className="inline-flex items-center gap-1 font-semibold hover:text-sky"
          >
            <Settings2 className="size-3.5" />
            查看 5 步配置
          </Link>
        </div>
      )}
      {state.error && (
        <p className="mt-3 rounded-xl bg-coral/10 px-3 py-2 text-xs text-coral">
          {state.error}
        </p>
      )}
      {state.success && (
        <p className="mt-3 rounded-xl bg-success/15 px-3 py-2 text-xs text-success">
          {state.success}
        </p>
      )}
    </div>
  );
}
