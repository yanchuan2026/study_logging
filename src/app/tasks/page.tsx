import Link from "next/link";
import { Archive, BookOpen, Plus } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageContainer, PageHeader } from "@/components/page-shell";
import { TaskCard } from "@/components/task-card";
import { buttonStyles } from "@/lib/button-styles";
import { listTasks } from "@/lib/db/queries";

export const dynamic = "force-dynamic";
export const metadata = { title: "学习任务" };

type View = "active" | "archived" | "all";

const viewLabels: Record<View, string> = {
  active: "使用中",
  archived: "已归档",
  all: "全部空间",
};

export default async function TasksPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  const params = await searchParams;
  const view = (
    ["active", "archived", "all"].includes(params.view ?? "")
      ? params.view
      : "active"
  ) as View;
  const allTasks = listTasks({ includeArchived: true });
  const tasks = allTasks.filter((task) => {
    if (view === "archived") return Boolean(task.archivedAt);
    if (view === "active") return !task.archivedAt;
    return true;
  });

  return (
    <PageContainer>
      <PageHeader
        eyebrow="NOTEBOOK LIBRARY"
        title="学习空间"
        description="每个任务都是一个独立笔记空间，用多级目录组织知识，不再追踪进度和耗时。"
        action={
          <Link href="/tasks/new" className={buttonStyles({ size: "lg" })}>
            <Plus className="size-4" />
            新建学习空间
          </Link>
        }
      />

      <div className="mb-6 flex w-fit rounded-full border border-line/40 bg-paper/45 p-1">
        {(Object.keys(viewLabels) as View[]).map((item) => (
          <Link
            key={item}
            href={`/tasks?view=${item}`}
            className={`rounded-full px-4 py-2 text-xs font-semibold ${
              view === item
                ? "bg-abyss text-white"
                : "text-moss/65 hover:text-sky"
            }`}
          >
            {viewLabels[item]}
          </Link>
        ))}
      </div>

      {tasks.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={view === "archived" ? Archive : BookOpen}
          title={
            view === "archived" ? "还没有归档任务" : "这里还没有学习任务"
          }
          description={
            view === "archived"
              ? "归档的学习空间仍会保留全部目录和笔记。"
              : "创建一个学习空间，先建立一级目录，再用笔记和子笔记逐步积累知识。"
          }
          action={
            view !== "archived" ? (
              <Link href="/tasks/new" className={buttonStyles()}>
                <Plus className="size-4" />
                创建第一个学习空间
              </Link>
            ) : undefined
          }
        />
      )}
    </PageContainer>
  );
}
