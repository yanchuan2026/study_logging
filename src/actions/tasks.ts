"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, asc, eq, max } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { learningTasks, stages } from "@/lib/db/schema";
import type { ActionResult, TaskStatus } from "@/lib/types";
import { createId, todayISO } from "@/lib/utils";

const taskSchema = z.object({
  title: z.string().trim().min(2, "任务名称至少需要 2 个字").max(80),
  description: z.string().trim().max(1000).default(""),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "开始日期格式不正确"),
  targetDate: z.string().optional(),
});

export async function createTaskAction(
  _previousState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = taskSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description") ?? "",
    startDate: formData.get("startDate"),
    targetDate: formData.get("targetDate") || undefined,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "请检查任务信息" };
  }

  const titles = formData.getAll("stageTitle").map((value) => String(value).trim());
  const goals = formData.getAll("stageGoal").map((value) => String(value).trim());
  const criteria = formData
    .getAll("stageCriteria")
    .map((value) => String(value).trim());
  const stageDrafts = titles
    .map((title, index) => ({
      title,
      learningGoal: goals[index] ?? "",
      completionCriteria: criteria[index] ?? "",
    }))
    .filter((stage) => stage.title);

  if (stageDrafts.length === 0) {
    return { error: "至少创建一个目录，笔记才有一个可放置的位置。" };
  }
  if (stageDrafts.length > 20) {
    return { error: "第一版最多支持 20 个一级目录。" };
  }

  const taskId = createId();
  const now = Date.now();
  try {
    db.transaction((tx) => {
      tx.insert(learningTasks)
        .values({
          id: taskId,
          title: parsed.data.title,
          description: parsed.data.description,
          status: "active",
          startDate: parsed.data.startDate,
          targetDate: parsed.data.targetDate || null,
          archivedAt: null,
          createdAt: now,
        })
        .run();

      stageDrafts.forEach((stage, index) => {
        tx.insert(stages)
          .values({
            id: createId(),
            taskId,
            parentId: null,
            title: stage.title,
            learningGoal: stage.learningGoal,
            completionCriteria: stage.completionCriteria,
            sortOrder: index,
            status: "pending",
            completedAt: null,
            createdAt: now,
          })
          .run();
      });
    });
  } catch {
    return { error: "任务保存失败，请稍后重试。" };
  }

  revalidatePath("/");
  revalidatePath("/tasks");
  redirect(`/tasks/${taskId}`);
}

export async function updateTaskStatusAction(formData: FormData) {
  const taskId = String(formData.get("taskId") ?? "");
  const operation = String(formData.get("operation") ?? "");
  if (!taskId) return;

  const current = db
    .select()
    .from(learningTasks)
    .where(eq(learningTasks.id, taskId))
    .get();
  if (!current) return;

  if (operation === "archive") {
    db.update(learningTasks)
      .set({ archivedAt: Date.now() })
      .where(eq(learningTasks.id, taskId))
      .run();
  } else if (operation === "unarchive") {
    db.update(learningTasks)
      .set({
        archivedAt: null,
        ...(current.status === "completed" ? { status: "active" } : {}),
      })
      .where(eq(learningTasks.id, taskId))
      .run();
  } else {
    const nextStatus = operation as TaskStatus;
    if (!["active", "paused", "completed"].includes(nextStatus)) return;
    if (nextStatus === "completed") {
      const taskStages = db
        .select({ status: stages.status })
        .from(stages)
        .where(eq(stages.taskId, taskId))
        .all();
      if (
        taskStages.length === 0 ||
        taskStages.some((stage) => stage.status !== "completed")
      ) {
        return;
      }
    }
    db.update(learningTasks)
      .set({
        status: nextStatus,
        ...(nextStatus === "completed" ? { archivedAt: Date.now() } : {}),
      })
      .where(eq(learningTasks.id, taskId))
      .run();
  }

  revalidatePath("/");
  revalidatePath("/tasks");
  revalidatePath(`/tasks/${taskId}`);
}

export async function updateStageStatusAction(formData: FormData) {
  const stageId = String(formData.get("stageId") ?? "");
  const taskId = String(formData.get("taskId") ?? "");
  const operation = String(formData.get("operation") ?? "");
  if (!stageId || !taskId) return;

  if (operation === "complete") {
    db.update(stages)
      .set({ status: "completed", completedAt: Date.now() })
      .where(and(eq(stages.id, stageId), eq(stages.taskId, taskId)))
      .run();
  } else if (operation === "reopen") {
    db.update(stages)
      .set({ status: "in_progress", completedAt: null })
      .where(and(eq(stages.id, stageId), eq(stages.taskId, taskId)))
      .run();
  } else if (operation === "start") {
    db.update(stages)
      .set({ status: "in_progress" })
      .where(and(eq(stages.id, stageId), eq(stages.taskId, taskId)))
      .run();
  }

  revalidatePath("/");
  revalidatePath("/tasks");
  revalidatePath(`/tasks/${taskId}`);
}

export async function addStageAction(formData: FormData) {
  const taskId = String(formData.get("taskId") ?? "");
  const parentId = String(formData.get("parentId") ?? "") || null;
  const title = String(formData.get("title") ?? "").trim();
  const learningGoal = String(formData.get("learningGoal") ?? "").trim();
  const completionCriteria = String(
    formData.get("completionCriteria") ?? "",
  ).trim();
  if (!taskId || title.length < 2) return;

  const task = db
    .select({ id: learningTasks.id })
    .from(learningTasks)
    .where(eq(learningTasks.id, taskId))
    .get();
  if (!task) return;

  if (parentId) {
    const parent = db
      .select({ id: stages.id })
      .from(stages)
      .where(and(eq(stages.id, parentId), eq(stages.taskId, taskId)))
      .get();
    if (!parent) return;
  }

  const maxOrder = db
    .select({ value: max(stages.sortOrder) })
    .from(stages)
    .where(eq(stages.taskId, taskId))
    .get();

  db.insert(stages)
    .values({
      id: createId(),
      taskId,
      parentId,
      title: title.slice(0, 100),
      learningGoal: learningGoal.slice(0, 500),
      completionCriteria: completionCriteria.slice(0, 500),
      sortOrder: (maxOrder?.value ?? -1) + 1,
      status: "pending",
      completedAt: null,
      createdAt: Date.now(),
    })
    .run();

  revalidatePath(`/tasks/${taskId}`);
}

export async function updateTaskDatesAction(formData: FormData) {
  const taskId = String(formData.get("taskId") ?? "");
  const startDate = String(formData.get("startDate") ?? todayISO());
  const targetDate = String(formData.get("targetDate") ?? "");
  if (!taskId) return;
  db.update(learningTasks)
    .set({ startDate, targetDate: targetDate || null })
    .where(eq(learningTasks.id, taskId))
    .run();
  revalidatePath(`/tasks/${taskId}`);
}
