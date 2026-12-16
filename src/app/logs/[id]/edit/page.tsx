import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { EditNoteForm } from "@/components/forms/edit-note-form";
import { PageContainer, PageHeader } from "@/components/page-shell";
import { getStudyLog } from "@/lib/db/queries";
import {
  noteHtml,
  sanitizeNoteHtml,
} from "@/lib/note-content";

export const dynamic = "force-dynamic";
export const metadata = { title: "编辑笔记" };

export default async function EditNotePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const log = getStudyLog(id);
  if (!log) notFound();
  const html = sanitizeNoteHtml(noteHtml(log.contentHtml, log.content));

  return (
    <PageContainer className="max-w-6xl">
      <Link
        href={`/logs/${log.id}`}
        className="mb-7 inline-flex items-center gap-2 text-xs font-semibold text-moss/65 hover:text-sky"
      >
        <ArrowLeft className="size-4" />
        返回笔记
      </Link>
      <PageHeader
        eyebrow="EDIT NOTE"
        title="编辑笔记"
        description="补充文字、截图或荧光标注。保存后重新确认，再让 AI 读取最新内容。"
      />
      <EditNoteForm
        logId={log.id}
        title={log.title || "未命名笔记"}
        html={html}
        text={log.content}
      />
    </PageContainer>
  );
}
