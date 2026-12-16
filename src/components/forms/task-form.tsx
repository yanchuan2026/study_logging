"use client";

import { useActionState, useState } from "react";
import { FolderPlus, LoaderCircle, Plus, Trash2 } from "lucide-react";
import { createTaskAction } from "@/actions/tasks";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ActionResult } from "@/lib/types";
import { todayISO } from "@/lib/utils";

type StageDraft = {
  key: number;
  title: string;
};

export function TaskForm() {
  const [state, formAction, pending] = useActionState<
    ActionResult,
    FormData
  >(createTaskAction, {});
  const [stageDrafts, setStageDrafts] = useState<StageDraft[]>([
    { key: 1, title: "笔记" },
  ]);
  const [nextKey, setNextKey] = useState(2);

  function addStage() {
    setStageDrafts((stages) => [...stages, { key: nextKey, title: "" }]);
    setNextKey((value) => value + 1);
  }

  function removeStage(key: number) {
    setStageDrafts((stages) => stages.filter((stage) => stage.key !== key));
  }

  return (
    <form action={formAction} className="space-y-6">
      {state.error && (
        <div className="rounded-2xl border border-coral/25 bg-coral/10 px-4 py-3 text-sm text-coral">
          {state.error}
        </div>
      )}

      <Card className="p-6 sm:p-8">
        <div className="mb-7">
          <h2 className="font-display text-xl font-bold text-ink">
            建立一个学习空间
          </h2>
          <p className="mt-2 text-xs leading-5 text-moss/55">
            任务只是笔记的顶层容器。开始日期用于标记这件事从什么时候开始，不再追踪进度和耗时。
          </p>
        </div>
        <div className="grid gap-5">
          <div>
            <Label htmlFor="title">学习空间名称</Label>
            <Input
              id="title"
              name="title"
              placeholder="例如：RAG 系统设计"
              required
              maxLength={80}
            />
          </div>
          <div>
            <Label htmlFor="description">学习目标</Label>
            <Textarea
              id="description"
              name="description"
              placeholder="你希望在这里积累哪些知识？这段说明会作为 AI 理解笔记的背景。"
              className="min-h-28"
              maxLength={1000}
            />
          </div>
          <div className="max-w-xs">
            <Label htmlFor="startDate">开始日期</Label>
            <Input
              id="startDate"
              name="startDate"
              type="date"
              defaultValue={todayISO()}
              required
            />
          </div>
        </div>
      </Card>

      <div>
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-ink">
              先建立一级目录
            </h2>
            <p className="mt-1 text-xs text-moss/55">
              可以保留默认“笔记”，也可以按主题拆开。创建后还能继续添加子目录。
            </p>
          </div>
          <Button type="button" variant="secondary" size="sm" onClick={addStage}>
            <Plus className="size-3.5" />
            添加目录
          </Button>
        </div>

        <div className="space-y-3">
          {stageDrafts.map((stage, index) => (
            <Card key={stage.key} className="flex items-center gap-4 p-4 sm:p-5">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-sky text-xs font-bold text-white">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0 flex-1">
                <Label htmlFor={`stage-title-${stage.key}`}>
                  {index === 0 ? "一级目录名称" : `目录 ${index + 1}`}
                </Label>
                <Input
                  id={`stage-title-${stage.key}`}
                  name="stageTitle"
                  placeholder="例如：基础概念"
                  required={index === 0}
                  maxLength={100}
                  defaultValue={stage.title}
                />
              </div>
              {stageDrafts.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeStage(stage.key)}
                  className="grid size-9 shrink-0 place-items-center rounded-full text-moss/45 hover:bg-coral/10 hover:text-coral"
                  aria-label="移除目录"
                >
                  <Trash2 className="size-4" />
                </button>
              )}
            </Card>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-line/35 bg-paper/40 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2 text-xs text-moss/55">
          <FolderPlus className="size-4" />
          创建后直接进入树形笔记空间。
        </p>
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? (
            <LoaderCircle className="size-4 animate-spin" />
          ) : (
            <Plus className="size-4" />
          )}
          创建学习空间
        </Button>
      </div>
    </form>
  );
}
