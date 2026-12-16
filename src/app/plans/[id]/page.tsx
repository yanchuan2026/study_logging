import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  Sparkles,
} from "lucide-react";
import { PlanEditor } from "@/components/forms/plan-editor";
import { PageContainer } from "@/components/page-shell";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { getPlan } from "@/lib/db/queries";

export const dynamic = "force-dynamic";

export default async function PlanDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const plan = getPlan(id);
  if (!plan) notFound();

  return (
    <PageContainer className="max-w-6xl">
      <Link
        href="/plans"
        className="mb-7 inline-flex items-center gap-2 text-xs font-semibold text-moss/65 hover:text-sky"
      >
        <ArrowLeft className="size-4" />
        返回学习计划
      </Link>
      <header className="mb-7">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Badge tone={plan.status === "imported" ? "green" : "amber"}>
            {plan.status === "imported" ? "已加入学习空间" : "可编辑预览"}
          </Badge>
          <Badge>
            {plan.request.source === "ai" ? "AI 生成" : "本地骨架"}
          </Badge>
        </div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          {plan.plan.title}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-moss/60">
          修改标题、目标和阶段后，可确认并导入学习空间。
        </p>
      </header>

      <Card className="mb-6 flex flex-wrap gap-x-8 gap-y-4 p-5">
        <div className="flex items-center gap-2 text-xs text-moss/60">
          <CalendarDays className="size-4 text-moss" />
          目标日期 {plan.request.deadline}
        </div>
        <div className="flex items-center gap-2 text-xs text-moss/60">
          <Clock3 className="size-4 text-moss" />
          每周 {plan.request.weeklyHours}
        </div>
        <div className="flex items-center gap-2 text-xs text-moss/60">
          <Sparkles className="size-4 text-moss" />
          深度 {plan.request.depth}
        </div>
        <p className="ml-auto hidden max-w-md text-[10px] leading-5 text-moss/35 lg:block">
          基础：{plan.request.background}
        </p>
      </Card>

      <PlanEditor
        planId={plan.id}
        initialPlan={plan.plan}
        importedTaskId={plan.importedTaskId}
      />
    </PageContainer>
  );
}
