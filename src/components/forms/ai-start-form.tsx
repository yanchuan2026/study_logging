"use client";

import { useActionState, useState } from "react";
import {
  Network,
  ListChecks,
  LoaderCircle,
  MessagesSquare,
  Sparkles,
} from "lucide-react";
import { startAiSessionAction } from "@/actions/ai";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import type { ActionResult, AiMode } from "@/lib/types";

const modes: Array<{
  id: AiMode;
  title: string;
  description: string;
  icon: typeof Sparkles;
  color: string;
}> = [
  {
    id: "quiz",
    title: "出题检验",
    description: "基于知识点生成选择题并给出解析",
    icon: ListChecks,
    color: "bg-success/15 text-success",
  },
  {
    id: "framework",
    title: "提取知识框架",
    description: "把笔记整理成可复习的概念关系",
    icon: Network,
    color: "bg-coral/15 text-coral",
  },
  {
    id: "followup",
    title: "连续追问",
    description: "一次一个问题，顺着回答继续深入",
    icon: MessagesSquare,
    color: "bg-gold/20 text-ink",
  },
];

export function AiStartForm({
  logId,
  configured,
}: {
  logId: string;
  configured: boolean;
}) {
  const [state, formAction, pending] = useActionState<
    ActionResult,
    FormData
  >(startAiSessionAction, {});
  const [selectedMode, setSelectedMode] = useState<AiMode>("quiz");

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="logId" value={logId} />
      <input type="hidden" name="mode" value={selectedMode} />
      {state.error && (
        <div className="rounded-2xl border border-coral/25 bg-coral/10 px-4 py-3 text-xs leading-5 text-coral">
          {state.error}
        </div>
      )}
      <div className="grid gap-3 md:grid-cols-3">
        {modes.map((mode) => (
          <button
            key={mode.id}
            type="button"
            onClick={() => setSelectedMode(mode.id)}
            className={`rounded-2xl border p-4 text-left transition ${
              selectedMode === mode.id
                ? "border-sky bg-paper shadow-card"
                : "border-line/30 bg-paper/40 hover:border-sky/50 hover:bg-paper/65"
            }`}
          >
            <span className={`grid size-9 place-items-center rounded-xl ${mode.color}`}>
              <mode.icon className="size-4" />
            </span>
            <span className="mt-3 block text-sm font-semibold text-ink">
              {mode.title}
            </span>
            <span className="mt-1 block text-[10px] leading-4 text-moss/50">
              {mode.description}
            </span>
          </button>
        ))}
      </div>
      <div className="flex flex-col gap-3 rounded-2xl border border-line/35 bg-paper/40 p-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <span className="text-[10px] font-semibold text-moss/45">出题难度</span>
          <Select
            name="difficulty"
            defaultValue="标准"
            className="h-9 min-w-28 border-0 bg-paper text-xs"
          >
            <option value="基础">基础</option>
            <option value="标准">标准</option>
            <option value="深入">深入</option>
          </Select>
        </div>
        <div className="sm:ml-auto">
          <Button
            type="submit"
            size="md"
            disabled={pending || !configured}
            className="w-full sm:w-auto"
          >
            {pending ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <Sparkles className="size-4" />
            )}
            {configured ? "开始本次检验" : "等待配置 AI"}
          </Button>
        </div>
      </div>
    </form>
  );
}
