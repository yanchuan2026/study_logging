import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Map,
  Plus,
  Sparkles,
} from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageContainer, PageHeader } from "@/components/page-shell";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/lib/button-styles";
import { Card } from "@/components/ui/card";
import { listPlans } from "@/lib/db/queries";
import { formatDateTime, truncate } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "学习计划" };

export default function PlansPage() {
  const plans = listPlans();

  return (
    <PageContainer>
      <PageHeader
        eyebrow="PLAN STUDIO"
        title="学习计划"
        description="把陌生领域拆成清晰目录。计划只有经过确认才会进入正式学习空间。"
        action={
          <Link href="/plans/new" className={buttonStyles({ size: "lg" })}>
            <Plus className="size-4" />
            生成新计划
          </Link>
        }
      />

      <Card className="mb-7 overflow-hidden border-line/30 bg-gradient-to-br from-abyss to-sky p-6 text-white sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl">
            <span className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.16em] text-gold">
              <Sparkles className="size-3.5" />
              计划预览
            </span>
            <h2 className="mt-4 font-display text-2xl font-bold">
              生成后先预览，再导入学习空间
            </h2>
            <p className="mt-3 text-xs leading-6 text-white/45">
              可编辑后再确认。支持完整导入，也可只加入第一个目录。
            </p>
          </div>
          <Link
            href="/plans/new"
            className="flex shrink-0 items-center gap-2 self-start rounded-full bg-gold px-5 py-3 text-xs font-semibold text-ink hover:bg-gold/85"
          >
            生成计划
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </Card>

      {plans.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {plans.map((plan) => (
            <Link href={`/plans/${plan.id}`} key={plan.id} className="group">
              <Card className="flex h-full flex-col p-5 transition hover:-translate-y-1 hover:shadow-lift sm:p-6">
                <div className="mb-5 flex items-start justify-between">
                  <span className="grid size-11 place-items-center rounded-2xl bg-canvas/70 text-sky">
                    {plan.status === "imported" ? (
                      <CheckCircle2 className="size-5" />
                    ) : (
                      <Compass className="size-5" />
                    )}
                  </span>
                  <Badge tone={plan.status === "imported" ? "green" : "amber"}>
                    {plan.status === "imported" ? "已加入空间" : "待确认"}
                  </Badge>
                </div>
                <h2 className="font-display text-xl font-bold leading-snug text-ink group-hover:text-sky">
                  {plan.plan.title}
                </h2>
                <p className="mt-2 line-clamp-3 text-xs leading-5 text-moss/55">
                  {truncate(plan.plan.description, 130)}
                </p>
                <div className="mt-auto pt-6">
                  <div className="mb-3 flex items-center justify-between text-[10px] text-moss/40">
                    <span>{plan.plan.stages.length} 个阶段</span>
                    <span>{formatDateTime(plan.createdAt)}</span>
                  </div>
                  <div className="flex items-center justify-between border-t border-line/30 pt-3 text-xs font-semibold text-moss/70 group-hover:text-sky">
                    查看计划
                    <ArrowRight className="size-4" />
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Map}
          title="还没有学习计划"
          description="描述想学的领域和可投入的时间，先生成一份可编辑的阶段路线。"
          action={
            <Link href="/plans/new" className={buttonStyles()}>
              <Plus className="size-4" />
              生成第一份计划
            </Link>
          }
        />
      )}
    </PageContainer>
  );
}
