import Link from "next/link";
import {
  ArrowRight,
  BookOpenText,
  Filter,
  FolderTree,
  NotebookPen,
  Plus,
  Sparkles,
} from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PageContainer, PageHeader } from "@/components/page-shell";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/lib/button-styles";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { listLogs, listTasks } from "@/lib/db/queries";
import { truncate } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "全部笔记" };

export default async function HistoryPage({
  searchParams,
}: {
  searchParams: Promise<{ taskId?: string }>;
}) {
  const params = await searchParams;
  const tasks = listTasks({ includeArchived: true });
  const notes = listLogs({ taskId: params.taskId || undefined });
  const confirmedCount = notes.filter(
    (note) => note.noteStatus === "confirmed",
  ).length;

  return (
    <PageContainer>
      <PageHeader
        eyebrow="KNOWLEDGE ARCHIVE"
        title="全部笔记"
        description="跨任务查看已经沉淀的知识，随时回到目录继续补充和检验。"
        action={
          <Link href="/logs/new" className={buttonStyles({ size: "lg" })}>
            <Plus className="size-4" />
            新建笔记
          </Link>
        }
      />

      <div className="grid gap-7 xl:grid-cols-[240px_1fr]">
        <aside>
          <Card className="sticky top-8 p-5">
            <div className="mb-5 flex items-center gap-2 text-sm font-semibold text-ink">
              <Filter className="size-4 text-moss" />
              按学习空间筛选
            </div>
            <form method="get" className="space-y-4">
              <div>
                <Label htmlFor="taskId">学习空间</Label>
                <Select id="taskId" name="taskId" defaultValue={params.taskId ?? ""}>
                  <option value="">全部空间</option>
                  {tasks.map((task) => (
                    <option key={task.id} value={task.id}>
                      {task.title}
                    </option>
                  ))}
                </Select>
              </div>
              <button
                type="submit"
                className={buttonStyles({ size: "sm", className: "w-full" })}
              >
                应用筛选
              </button>
              {params.taskId && (
                <Link
                  href="/history"
                  className="block text-center text-[10px] font-semibold text-moss/55 hover:text-sky"
                >
                  查看全部笔记
                </Link>
              )}
            </form>
          </Card>
        </aside>

        <div>
          <div className="mb-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-line/40 bg-paper/55 px-4 py-3">
              <p className="text-[9px] font-semibold tracking-wide text-moss/40">
                当前结果
              </p>
              <p className="mt-1 font-display text-2xl font-bold text-ink">
                {notes.length}
                <span className="ml-1 text-[10px] font-medium text-moss/45">
                  篇笔记
                </span>
              </p>
            </div>
            <div className="rounded-2xl border border-line/40 bg-paper/55 px-4 py-3">
              <p className="text-[9px] font-semibold tracking-wide text-moss/40">
                AI 已准备
              </p>
              <p className="mt-1 font-display text-2xl font-bold text-ink">
                {confirmedCount}
                <span className="ml-1 text-[10px] font-medium text-moss/45">
                  篇已确认
                </span>
              </p>
            </div>
          </div>

          {notes.length === 0 ? (
            <EmptyState
              icon={BookOpenText}
              title={params.taskId ? "这个空间还没有笔记" : "还没有学习笔记"}
              description="当前筛选条件下没有笔记。"
              action={
                <Link href="/logs/new" className={buttonStyles()}>
                  <NotebookPen className="size-4" />
                  写下第一篇笔记
                </Link>
              }
            />
          ) : (
            <div className="space-y-3">
              {notes.map((note) => (
                <Link
                  key={note.id}
                  href={`/logs/${note.id}`}
                  className="group block rounded-[1.4rem] border border-line/40 bg-paper/90 p-5 shadow-card transition hover:-translate-y-0.5 hover:border-sky/50 hover:shadow-lift sm:p-6"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="green">{note.taskTitle}</Badge>
                    <Badge>
                      <FolderTree className="size-2.5" />
                      {note.stageTitle || "任务根目录"}
                    </Badge>
                    <Badge tone={note.noteStatus === "confirmed" ? "green" : "amber"}>
                      {note.noteStatus === "confirmed" ? "已确认" : "待确认"}
                    </Badge>
                    {note.aiSessionCount > 0 && (
                      <Badge tone="amber">
                        <Sparkles className="size-2.5" />
                        {note.aiSessionCount} 次检验
                      </Badge>
                    )}
                  </div>
                  <h2 className="mt-4 font-display text-xl font-bold text-ink group-hover:text-sky">
                    {note.title || "未命名笔记"}
                  </h2>
                  <p className="mt-2 line-clamp-3 text-sm leading-7 text-moss/65">
                    {truncate(note.content, 260)}
                  </p>
                  <div className="mt-4 flex items-center justify-end border-t border-line/30 pt-3">
                    <span className="flex items-center gap-1 text-[10px] font-semibold text-moss/60 group-hover:text-sky">
                      打开笔记
                      <ArrowRight className="size-3" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </PageContainer>
  );
}
