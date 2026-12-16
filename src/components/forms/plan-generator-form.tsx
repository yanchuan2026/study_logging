"use client";

import { useActionState } from "react";
import { LoaderCircle, Map, Sparkles, WandSparkles } from "lucide-react";
import { createPlanPreviewAction } from "@/actions/plans";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { ActionResult } from "@/lib/types";

export function PlanGeneratorForm({
  configured,
}: {
  configured: boolean;
}) {
  const [state, formAction, pending] = useActionState<
    ActionResult,
    FormData
  >(createPlanPreviewAction, {});

  return (
    <form action={formAction} className="grid gap-6 xl:grid-cols-[1fr_320px]">
      <Card className="p-6 sm:p-8">
        <div className="mb-7 flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-ink">
              填写计划信息
            </h2>
            <p className="mt-2 text-xs leading-5 text-moss/55">
              信息越具体，阶段目标和完成标准越容易落地。
            </p>
          </div>
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-canvas/70 text-sky">
            <Map className="size-5" />
          </span>
        </div>

        {state.error && (
          <div className="mb-5 rounded-2xl border border-coral/25 bg-coral/10 px-4 py-3 text-sm text-coral">
            {state.error}
          </div>
        )}

        <div className="grid gap-5">
          <div>
            <Label htmlFor="topic">想学习的领域</Label>
            <Input
              id="topic"
              name="topic"
              required
              maxLength={100}
              placeholder="例如：RAG、概率论、Figma 原型设计"
            />
          </div>
          <div>
            <Label htmlFor="background">当前基础</Label>
            <Textarea
              id="background"
              name="background"
              required
              maxLength={500}
              className="min-h-28"
              placeholder="已经知道什么？做过什么？哪些地方最陌生？"
            />
          </div>
          <div className="grid gap-5 sm:grid-cols-3">
            <div>
              <Label htmlFor="weeklyHours">每周投入</Label>
              <Input
                id="weeklyHours"
                name="weeklyHours"
                required
                maxLength={30}
                placeholder="例如：6 小时"
              />
            </div>
            <div>
              <Label htmlFor="deadline">目标日期</Label>
              <Input
                id="deadline"
                name="deadline"
                type="date"
                required
              />
            </div>
            <div>
              <Label htmlFor="depth">期望深度</Label>
              <Select id="depth" name="depth" defaultValue="能独立实践">
                <option value="建立基本认知">建立基本认知</option>
                <option value="能独立实践">能独立实践</option>
                <option value="理解关键原理">理解关键原理</option>
                <option value="完成综合项目">完成综合项目</option>
              </Select>
            </div>
          </div>
        </div>

        <div className="mt-7 flex items-center justify-between gap-4 border-t border-line/30 pt-5">
          <p className="max-w-md text-[10px] leading-5 text-moss/45">
            生成后只会得到可编辑预览，不会直接创建任务。只有点击确认加入后，才会写入学习空间。
          </p>
          <Button type="submit" size="lg" disabled={pending}>
            {pending ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <WandSparkles className="size-4" />
            )}
            {configured ? "生成计划预览" : "生成可编辑骨架"}
          </Button>
        </div>
      </Card>

      <aside className="space-y-4">
        <Card className="border-line/30 bg-gradient-to-br from-abyss to-sky p-6 text-white">
          <Sparkles className="size-5 text-gold" />
          <h3 className="mt-5 font-display text-lg font-bold">
            {configured ? "AI 生成" : "本地骨架"}
          </h3>
          <p className="mt-3 text-xs leading-6 text-white/50">
            {configured
              ? "AI 会结合你的基础、时间和目标深度，先给出阶段化路线，再交给你修改确认。"
              : "尚未配置 AI Key。现在仍可生成四阶段骨架，每个阶段都可以手动修改。配置 AI 后会获得更贴合需求的路线。"}
          </p>
        </Card>
        <Card className="p-6">
          <div className="space-y-3 text-xs leading-5 text-moss/60">
            <p className="flex gap-2">
              <span className="mt-1 size-1.5 shrink-0 rounded-full bg-moss/40" />
              计划先进入预览区，不自动落地。
            </p>
            <p className="flex gap-2">
              <span className="mt-1 size-1.5 shrink-0 rounded-full bg-moss/40" />
              可以只加入第一阶段，避免一次安排过多。
            </p>
            <p className="flex gap-2">
              <span className="mt-1 size-1.5 shrink-0 rounded-full bg-moss/40" />
              重复确认不会创建重复任务。
            </p>
          </div>
        </Card>
      </aside>
    </form>
  );
}
