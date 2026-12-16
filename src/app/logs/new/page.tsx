import Link from "next/link";
import { ArrowLeft, BookOpen, Plus } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { LogForm } from "@/components/forms/log-form";
import { PageContainer, PageHeader } from "@/components/page-shell";
import { buttonStyles } from "@/lib/button-styles";
import {
  getActiveTaskOptions,
  getStagesForTasks,
  listLogs,
} from "@/lib/db/queries";

export const dynamic = "force-dynamic";
export const metadata = { title: "新增学习记录" };

export default async function NewLogPage({
  searchParams,
}: {
  searchParams: Promise<{
    taskId?: string;
    stageId?: string;
    parentId?: string;
  }>;
}) {
  const params = await searchParams;
  const tasks = getActiveTaskOptions();
  const stages = getStagesForTasks(tasks.map((task) => task.id));
  const notes = listLogs();

  return (
    <PageContainer className="max-w-6xl">
      <Link
        href={params.taskId ? `/tasks/${params.taskId}` : "/history"}
        className="mb-7 inline-flex items-center gap-2 text-xs font-semibold text-moss/65 hover:text-sky"
      >
        <ArrowLeft className="size-4" />
        返回笔记空间
      </Link>
      <PageHeader
        eyebrow="NEW NOTE"
        title="新建学习笔记"
        description="把知识、截图与推导放在同一页。保存后再确认，让 AI 基于笔记准备检验。"
      />
      {tasks.length > 0 ? (
        <LogForm
          tasks={tasks}
          stages={stages}
          notes={notes}
          initialTaskId={params.taskId}
          initialStageId={params.stageId}
          initialParentId={params.parentId}
        />
      ) : (
        <EmptyState
          icon={BookOpen}
          title="先创建一个学习空间"
          description="笔记需要放在任务目录中。创建任务后，就可以建立多级目录并开始记录。"
          action={
            <Link href="/tasks/new" className={buttonStyles()}>
              <Plus className="size-4" />
              创建学习任务
            </Link>
          }
        />
      )}
    </PageContainer>
  );
}
