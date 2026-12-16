import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BookOpenCheck,
  CheckCircle2,
  Pencil,
  FileText,
  Lightbulb,
  ListChecks,
  MessagesSquare,
  Network,
  Sparkles,
} from "lucide-react";
import { AiSessionCard } from "@/components/ai-session-card";
import { AiStartForm } from "@/components/forms/ai-start-form";
import { ConfirmNotePanel } from "@/components/forms/confirm-note-panel";
import { MarkdownContent } from "@/components/markdown-content";
import { NoteTree } from "@/components/note-tree";
import { PageContainer } from "@/components/page-shell";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { getAiConfig } from "@/lib/ai/provider";
import { getStudyLog, listLogs } from "@/lib/db/queries";
import {
  noteHtml,
  parseNoteAnalysis,
  sanitizeNoteHtml,
} from "@/lib/note-content";

export const dynamic = "force-dynamic";

export default async function NoteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const log = getStudyLog(id);
  if (!log) notFound();
  const aiConfig = getAiConfig();
  const analysis = parseNoteAnalysis(log.analysisJson);
  const notes = listLogs({ taskId: log.task.id });
  const html = sanitizeNoteHtml(noteHtml(log.contentHtml, log.content));

  return (
    <PageContainer className="max-w-7xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/tasks/${log.task.id}`}
          className="inline-flex items-center gap-2 text-xs font-semibold text-moss/65 hover:text-sky"
        >
          <ArrowLeft className="size-4" />
          返回 {log.task.title}
        </Link>
        <div className="flex items-center gap-4">
          <Link
            href={`/logs/${log.id}/edit`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-moss/65 hover:text-sky"
          >
            <Pencil className="size-3.5" />
            编辑
          </Link>
          <Link
            href={`/logs/new?taskId=${log.task.id}${
              log.stageId ? `&stageId=${log.stageId}` : ""
            }`}
            className="text-xs font-semibold text-moss/60 hover:text-sky"
          >
            + 新建同级笔记
          </Link>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[250px_minmax(0,1fr)]">
        <aside className="hidden xl:block">
          <Card className="sticky top-6 p-4">
            <p className="mb-3 px-2 text-[10px] font-semibold tracking-[0.12em] text-moss/45">
              笔记目录
            </p>
            <div className="max-h-[72vh] overflow-y-auto pr-1">
              <NoteTree
                taskId={log.task.id}
                stages={log.task.stages}
                notes={notes}
                activeNoteId={log.id}
              />
            </div>
          </Card>
        </aside>

        <main className="min-w-0">
          <header className="mb-6">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Badge tone={log.noteStatus === "confirmed" ? "green" : "amber"}>
                {log.noteStatus === "confirmed" ? (
                  <CheckCircle2 className="size-3" />
                ) : (
                  <FileText className="size-3" />
                )}
                {log.noteStatus === "confirmed" ? "已确认" : "待确认"}
              </Badge>
              <Badge>{log.stage?.title || "任务根目录"}</Badge>
              {analysis && (
                <Badge tone="amber">
                  <Sparkles className="size-3" />
                  {analysis.knowledgePoints.length} 个知识点
                </Badge>
              )}
            </div>
            <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">
              {log.title || "未命名笔记"}
            </h1>
            <p className="mt-2 text-xs text-moss/45">
              属于「{log.task.title}」· {log.stage?.title || "任务根目录"}
            </p>
          </header>

          <Card className="overflow-hidden">
            <div className="flex items-center gap-2 border-b border-line/30 px-5 py-3.5 sm:px-7">
              <BookOpenCheck className="size-4 text-moss" />
              <h2 className="text-sm font-semibold text-ink">笔记正文</h2>
            </div>
            <div className="px-5 py-6 sm:px-8 sm:py-8">
              <div
                className="note-rendered text-[15px] leading-8 text-ink/85"
                dangerouslySetInnerHTML={{ __html: html }}
              />
            </div>
          </Card>

          <Card className="mt-5 border-line/40 bg-canvas/70 p-5 sm:p-6">
            <ConfirmNotePanel
              logId={log.id}
              confirmed={log.noteStatus === "confirmed"}
              hasAnalysis={Boolean(analysis)}
              configured={aiConfig.configured}
            />
          </Card>

          {analysis && (
            <section className="mt-7">
              <div className="mb-4 flex items-end justify-between">
                <div>
                  <h2 className="font-display text-2xl font-bold text-ink">
                    知识分析
                  </h2>
                </div>
                <Lightbulb className="hidden size-5 text-sun sm:block" />
              </div>
              <div className="grid gap-4 lg:grid-cols-2">
                <Card className="p-5 sm:p-6">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-ink">
                    <Network className="size-4 text-moss" />
                    知识点
                  </h3>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {analysis.knowledgePoints.map((point) => (
                      <span
                        key={point}
                        className="rounded-full border border-line/35 bg-paper/60 px-3 py-1.5 text-xs leading-5 text-moss/80"
                      >
                        {point}
                      </span>
                    ))}
                  </div>
                </Card>
                <Card className="p-5 sm:p-6">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-ink">
                    <MessagesSquare className="size-4 text-moss" />
                    重点提问方向
                  </h3>
                  <ul className="mt-4 space-y-2.5">
                    {analysis.questionFocus.map((item) => (
                      <li
                        key={item}
                        className="flex gap-2 text-xs leading-6 text-moss/65"
                      >
                        <span className="mt-2 size-1.5 shrink-0 rounded-full bg-gold" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </Card>
              </div>
              <Card className="mt-4 p-5 sm:p-6">
                <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-ink">
                  <Network className="size-4 text-moss" />
                  知识框架
                </h3>
                <MarkdownContent>{analysis.framework}</MarkdownContent>
              </Card>
            </section>
          )}

          <section className="mt-8">
            <div className="mb-4">
              <h2 className="font-display text-2xl font-bold text-ink">
                三种检验方式
              </h2>
              <p className="mt-1 text-xs leading-5 text-moss/50">
                三种方式都只读取这篇笔记及已生成的知识分析。
              </p>
            </div>
            {analysis ? (
              <Card className="bg-canvas/70 p-5 sm:p-6">
                <AiStartForm logId={log.id} configured={aiConfig.configured} />
              </Card>
            ) : (
              <Card className="p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="flex items-center gap-2 text-sm font-semibold text-ink">
                      <ListChecks className="size-4 text-moss" />
                      先完成知识分析
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-moss/50">
                      确认笔记并生成知识点后，出题检验、知识框架和连续追问会在这里出现。
                    </p>
                  </div>
                </div>
              </Card>
            )}
          </section>

          <section className="mt-8 space-y-4">
            {log.sessions.length > 0 ? (
              log.sessions.map((session) => (
                <AiSessionCard
                  key={session.id}
                  session={session}
                  logId={log.id}
                />
              ))
            ) : (
              <div className="rounded-[1.5rem] border border-dashed border-line/45 bg-paper/30 px-6 py-10 text-center">
                <Sparkles className="mx-auto size-5 text-moss/35" />
                <p className="mt-3 text-sm font-semibold text-ink">
                  还没有检验记录
                </p>
                <p className="mt-1 text-xs text-moss/45">
                  完成知识分析后即可开始检验。
                </p>
              </div>
            )}
          </section>
        </main>
      </div>
    </PageContainer>
  );
}
