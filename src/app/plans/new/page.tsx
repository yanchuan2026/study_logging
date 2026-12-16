import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PlanGeneratorForm } from "@/components/forms/plan-generator-form";
import { PageContainer, PageHeader } from "@/components/page-shell";
import { getAiConfig } from "@/lib/ai/provider";

export const dynamic = "force-dynamic";
export const metadata = { title: "生成学习计划" };

export default function NewPlanPage() {
  const config = getAiConfig();
  return (
    <PageContainer className="max-w-6xl">
      <Link
        href="/plans"
        className="mb-7 inline-flex items-center gap-2 text-xs font-semibold text-moss/65 hover:text-sky"
      >
        <ArrowLeft className="size-4" />
        返回学习计划
      </Link>
      <PageHeader
        eyebrow="NEW LEARNING PLAN"
        title="生成学习计划"
        description="填写基础、时间与目标深度。生成结果会先进入预览，确认后再创建学习空间。"
      />
      <PlanGeneratorForm configured={config.configured} />
    </PageContainer>
  );
}
