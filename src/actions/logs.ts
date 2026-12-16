"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { learningTasks, stages, studyLogs } from "@/lib/db/schema";
import { htmlToPlainText, sanitizeNoteHtml } from "@/lib/note-content";
import type { ActionResult } from "@/lib/types";
import { createId, todayISO } from "@/lib/utils";

const logSchema = z.object({
  taskId: z.string().min(1, "请选择学习任务"),
  stageId: z.string().optional(),
  parentId: z.string().optional(),
  title: z
    .string()
    .trim()
    .min(1, "请填写笔记标题")
    .max(100, "笔记标题不能超过 100 个字"),
  contentHtml: z.string().max(10_000_000, "图片过大，请压缩后重试").default(""),
  plainText: z.string().trim().min(2, "请至少写下两个字的笔记内容"),
});

export async function createStudyLogAction(
  _previousState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = logSchema.safeParse({
    taskId: formData.get("taskId"),
    stageId: formData.get("stageId") || undefined,
    parentId: formData.get("parentId") || undefined,
    title: formData.get("title"),
    contentHtml: formData.get("contentHtml") ?? "",
    plainText: formData.get("content") ?? "",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "请检查记录内容" };
  }

  const task = db
    .select({ id: learningTasks.id })
    .from(learningTasks)
    .where(eq(learningTasks.id, parsed.data.taskId))
    .get();
  if (!task) return { error: "学习任务不存在，请重新选择。" };

  if (parsed.data.stageId) {
    const stage = db
      .select({ id: stages.id })
      .from(stages)
      .where(
        and(
          eq(stages.id, parsed.data.stageId),
          eq(stages.taskId, parsed.data.taskId),
        ),
      )
      .get();
    if (!stage) return { error: "所选阶段不属于当前任务。" };
  }

  if (parsed.data.parentId) {
    const parent = db
      .select({ id: studyLogs.id })
      .from(studyLogs)
      .where(
        and(
          eq(studyLogs.id, parsed.data.parentId),
          eq(studyLogs.taskId, parsed.data.taskId),
        ),
      )
      .get();
    if (!parent) return { error: "上一级笔记不存在或不属于当前任务。" };
  }

  const contentHtml = sanitizeNoteHtml(parsed.data.contentHtml);
  const content = htmlToPlainText(contentHtml) || parsed.data.plainText;
  if (content.length < 2) {
    return { error: "请至少写下一段笔记内容或插入一张图片。" };
  }

  const logId = createId();
  try {
    db.insert(studyLogs)
      .values({
        id: logId,
        taskId: parsed.data.taskId,
        stageId: parsed.data.stageId || null,
        parentId: parsed.data.parentId || null,
        title: parsed.data.title,
        contentHtml,
        noteStatus: "saved",
        analysisJson: "",
        confirmedAt: null,
        studyDate: todayISO(),
        content,
        questions: "",
        durationMinutes: null,
        createdAt: Date.now(),
      })
      .run();
  } catch {
    return { error: "记录保存失败，请稍后重试。" };
  }

  revalidatePath("/");
  revalidatePath("/history");
  revalidatePath(`/tasks/${parsed.data.taskId}`);
  redirect(`/logs/${logId}`);
}

const updateLogSchema = logSchema.pick({
  title: true,
  contentHtml: true,
  plainText: true,
});

export async function updateStudyLogAction(
  _previousState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const logId = String(formData.get("logId") ?? "");
  const parsed = updateLogSchema.safeParse({
    title: formData.get("title"),
    contentHtml: formData.get("contentHtml") ?? "",
    plainText: formData.get("content") ?? "",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "请检查笔记内容" };
  }

  const existing = db
    .select({ id: studyLogs.id, taskId: studyLogs.taskId })
    .from(studyLogs)
    .where(eq(studyLogs.id, logId))
    .get();
  if (!existing) return { error: "笔记不存在。" };

  const contentHtml = sanitizeNoteHtml(parsed.data.contentHtml);
  const content = htmlToPlainText(contentHtml) || parsed.data.plainText;
  if (content.length < 2) {
    return { error: "请至少保留一段笔记内容或一张图片。" };
  }

  db.update(studyLogs)
    .set({
      title: parsed.data.title,
      contentHtml,
      content,
      noteStatus: "saved",
      analysisJson: "",
      confirmedAt: null,
    })
    .where(eq(studyLogs.id, logId))
    .run();

  revalidatePath("/");
  revalidatePath("/history");
  revalidatePath(`/tasks/${existing.taskId}`);
  revalidatePath(`/logs/${logId}`);
  redirect(`/logs/${logId}`);
}
