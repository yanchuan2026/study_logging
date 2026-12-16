import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Archive,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  FilePlus2,
  Files,
  FolderPlus,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import {
  addStageAction,
  updateTaskStatusAction,
} from "@/actions/tasks";
import { EmptyState } from "@/components/empty-state";
import { DirectorySelect, NoteTree } from "@/components/note-tree";
import { PageContainer } from "@/components/page-shell";
import { SectionHeading } from "@/components/section-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { buttonStyles } from "@/lib/button-styles";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getTask, listLogs } from "@/lib/db/queries";
import { formatDate, truncate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function TaskNotebookPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const task = getTask(id);
  if (!task) notFound();
  const notes = listLogs({ taskId: id });
  const confirmedCount = notes.filter(
    (note) => note.noteStatus === "confirmed",
  ).length;

  return (
    <PageContainer className="max-w-7xl">
      <Link
        href="/tasks"
        className="mb-6 inline-flex items-center gap-2 text-xs font-semibold text-moss/65 hover:text-sky"
      >
        <ArrowLeft className="size-4" />
        返回学习空间
      </Link>

      <header className="mb-7 flex flex-col gap-5 border-b border-line/35 pb-7 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <Badge tone="green">
              <CalendarDays className="size-3" />
              {formatDate(task.startDate, "yyyy年M月d日开始")}
            </Badge>
            {task.archivedAt && <Badge>已归档</Badge>}
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            {task.title}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-moss/60">
            {task.description || "这个学习空间还没有补充目标说明。"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/logs/new?taskId=${task.id}`}
            className={buttonStyles({ size: "md" })}
          >
            <FilePlus2 className="size-4" />
            新建笔记
          </Link>
          {task.archivedAt ? (
            <form action={updateTaskStatusAction}>
              <input type="hidden" name="taskId" value={task.id} />
              <input type="hidden" name="operation" value="unarchive" />
              <Button variant="secondary" size="sm">
                <RotateCcw className="size-3.5" />
                重新打开
              </Button>
            </form>
          ) : (
            <form action={updateTaskStatusAction}>
              <input type="hidden" name="taskId" value={task.id} />
              <input type="hidden" name="operation" value="archive" />
              <Button variant="ghost" size="sm">
                <Archive className="size-3.5" />
                归档
              </Button>
            </form>
          )}
        </div>
      </header>

      <div className="grid gap-6 xl:grid-cols-[300px_1fr]">
        <aside className="space-y-4">
          <Card className="p-4 xl:sticky xl:top-6">
            <div className="mb-3 flex items-center justify-between px-2">
              <h2 className="text-xs font-semibold tracking-[0.12em] text-moss/55">
                笔记目录
              </h2>
              <span className="text-[10px] text-moss/30">
                {notes.length} 篇
              </span>
            </div>
            <div className="max-h-[58vh] overflow-y-auto pr-1">
              <NoteTree
                taskId={task.id}
                stages={task.stages}
                notes={notes}
              />
            </div>
            <details className="mt-4 border-t border-line/30 pt-4">
              <summary className="flex cursor-pointer list-none items-center gap-2 rounded-xl px-2 py-2 text-xs font-semibold text-moss/65 hover:bg-paper/60 hover:text-sky">
                <FolderPlus className="size-4" />
                新建子目录
              </summary>
              <form action={addStageAction} className="mt-3 space-y-3 px-1">
                <input type="hidden" name="taskId" value={task.id} />
                <DirectorySelect stages={task.stages} name="parentId" />
                <Input
                  name="title"
                  required
                  minLength={2}
                  maxLength={100}
                  placeholder="子目录名称"
                  className="h-10 text-xs"
                />
                <Button type="submit" variant="secondary" size="sm" className="w-full">
                  创建目录
                </Button>
              </form>
            </details>
          </Card>
        </aside>

        <main className="min-w-0">
          <div className="grid gap-4 sm:grid-cols-3">
            <SummaryCard
              icon={Files}
              label="笔记总数"
              value={notes.length}
              detail="当前空间"
            />
            <SummaryCard
              icon={CheckCircle2}
              label="已确认"
              value={confirmedCount}
              detail="可用于 AI 分析"
            />
            <SummaryCard
              icon={FolderPlus}
              label="目录"
              value={task.stages.length}
              detail="支持多级嵌套"
            />
          </div>

          <section className="mt-7">
            <SectionHeading
              title="最近笔记"
              description="打开一篇笔记继续阅读、补充或发起检验"
              href={`/history?taskId=${task.id}`}
            />
            {notes.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2">
                {notes.slice(0, 8).map((note) => (
                  <Link
                    key={note.id}
                    href={`/logs/${note.id}`}
                    className="group rounded-[1.5rem] border border-line/40 bg-paper/90 p-5 shadow-card transition hover:-translate-y-0.5 hover:border-sky/50 hover:shadow-lift"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <Badge tone={note.noteStatus === "confirmed" ? "green" : "amber"}>
                        {note.noteStatus === "confirmed" ? "已确认" : "待确认"}
                      </Badge>
                      <ArrowRight className="size-3.5 text-moss/35 transition group-hover:text-sky" />
                    </div>
                    <h3 className="mt-4 line-clamp-2 font-display text-lg font-bold text-ink group-hover:text-sky">
                      {note.title || "未命名笔记"}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-xs leading-6 text-moss/55">
                      {truncate(note.content, 150)}
                    </p>
                    <div className="mt-4 flex items-center gap-3 border-t border-line/30 pt-3 text-[10px] text-moss/45">
                      <span>{note.stageTitle || "任务根目录"}</span>
                      {note.aiSessionCount > 0 && (
                        <span className="flex items-center gap-1">
                          <Sparkles className="size-3" />
                          {note.aiSessionCount} 次检验
                        </span>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={FilePlus2}
                title="这个空间还没有笔记"
                description="从左侧目录开始，写下第一个概念、例子或截图。"
                action={
                  <Link
                    href={`/logs/new?taskId=${task.id}`}
                    className={buttonStyles()}
                  >
                    <FilePlus2 className="size-4" />
                    写下第一篇笔记
                  </Link>
                }
              />
            )}
          </section>
        </main>
      </div>
    </PageContainer>
  );
}

function SummaryCard({
  icon: Icon,
  label,
  value,
  detail,
}: {
  icon: typeof Files;
  label: string;
  value: number;
  detail: string;
}) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[10px] font-semibold tracking-wide text-moss/40">
            {label}
          </p>
          <p className="mt-2 font-display text-3xl font-bold text-abyss">
            {value}
          </p>
          <p className="mt-1 text-[10px] text-moss/40">{detail}</p>
        </div>
        <span className="grid size-10 place-items-center rounded-2xl bg-sky/10 text-sky">
          <Icon className="size-4" />
        </span>
      </div>
    </Card>
  );
}
