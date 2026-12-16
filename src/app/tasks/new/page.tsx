import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { TaskForm } from "@/components/forms/task-form";
import { PageContainer, PageHeader } from "@/components/page-shell";

export const metadata = { title: "创建学习任务" };

export default function NewTaskPage() {
  return (
    <PageContainer className="max-w-5xl">
      <Link
        href="/tasks"
        className="mb-7 inline-flex items-center gap-2 text-xs font-semibold text-moss/65 hover:text-sky"
      >
        <ArrowLeft className="size-4" />
        返回任务列表
      </Link>
      <PageHeader
        eyebrow="NEW NOTEBOOK SPACE"
        title="建立一个学习笔记空间"
        description="设置学习空间名称、目标和一级目录。"
      />
      <TaskForm />
    </PageContainer>
  );
}
