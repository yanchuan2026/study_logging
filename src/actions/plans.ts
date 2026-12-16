"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { generatePlanDraft } from "@/lib/ai/provider";
import { db } from "@/lib/db";
import {
  learningTasks,
  planSessions,
  stages,
} from "@/lib/db/schema";
import { getPlan } from "@/lib/db/queries";
import type { ActionResult, PlanDraft } from "@/lib/types";
import { createId, todayISO } from "@/lib/utils";

const planRequestSchema = z.object({
  topic: z.string().trim().min(2, "请写下想学习的领域").max(100),
  background: z.string().trim().min(2, "请简单描述当前基础").max(500),
  weeklyHours: z.string().trim().min(1, "请填写每周可投入时间").max(30),
  deadline: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "请选择目标日期"),
  depth: z.string().trim().min(1).max(30),
});

export async function createPlanPreviewAction(
  _previousState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const request = {
    topic: String(formData.get("topic") ?? ""),
    background: String(formData.get("background") ?? ""),
    weeklyHours: String(formData.get("weeklyHours") ?? ""),
    deadline: String(formData.get("deadline") ?? ""),
    depth: String(formData.get("depth") ?? ""),
  };
  const parsed = planRequestSchema.safeParse(request);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "请检查计划需求。" };
  }

  let generated: Awaited<ReturnType<typeof generatePlanDraft>>;
  try {
    generated = await generatePlanDraft(parsed.data);
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "学习计划生成失败，请稍后重试。",
    };
  }

  const planId = createId();
  db.insert(planSessions)
    .values({
      id: planId,
      status: "preview",
      requestJson: JSON.stringify({
        ...parsed.data,
        source: generated.source,
      }),
      planJson: JSON.stringify(generated.plan),
      importedTaskId: null,
      createdAt: Date.now(),
    })
    .run();

  revalidatePath("/plans");
  redirect(`/plans/${planId}`);
}

export async function updatePlanPreviewAction(
  _previousState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const planId = String(formData.get("planId") ?? "");
  const current = getPlan(planId);
  if (!current) return { error: "计划不存在。" };
  if (current.status === "imported") {
    return { error: "这份计划已经加入学习空间，不能在这里修改。" };
  }

  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const stageTitles = formData
    .getAll("stageTitle")
    .map((value) => String(value).trim());
  const goals = formData
    .getAll("stageGoal")
    .map((value) => String(value).trim());
  const criteria = formData
    .getAll("stageCriteria")
    .map((value) => String(value).trim());
  const draftStages = stageTitles
    .map((stageTitle, index) => ({
      title: stageTitle,
      learningGoal: goals[index] ?? "",
      completionCriteria: criteria[index] ?? "",
    }))
    .filter((stage) => stage.title);

  if (title.length < 2) return { error: "计划标题至少需要 2 个字。" };
  if (draftStages.length === 0) return { error: "至少保留一个阶段。" };
  if (draftStages.length > 10) return { error: "第一版计划最多 10 个阶段。" };

  const plan: PlanDraft = { title, description, stages: draftStages };
  db.update(planSessions)
    .set({ planJson: JSON.stringify(plan) })
    .where(eq(planSessions.id, planId))
    .run();

  revalidatePath(`/plans/${planId}`);
  return { success: "计划预览已保存。" };
}

export async function importPlanAction(
  _previousState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const planId = String(formData.get("planId") ?? "");
  const scope = String(formData.get("scope") ?? "full");
  const draftJson = String(formData.get("draftPlan") ?? "");
  const session = getPlan(planId);
  if (!session) return { error: "计划不存在。" };

  if (session.importedTaskId) {
    redirect(`/tasks/${session.importedTaskId}`);
  }

  let plan = session.plan;
  if (draftJson) {
    try {
      const draft = JSON.parse(draftJson) as PlanDraft;
      if (
        !draft ||
        typeof draft.title !== "string" ||
        draft.title.trim().length < 2 ||
        !Array.isArray(draft.stages) ||
        draft.stages.length === 0
      ) {
        return { error: "计划编辑内容不完整，请检查标题和阶段。" };
      }
      plan = {
        title: draft.title.trim().slice(0, 100),
        description: String(draft.description ?? "").trim().slice(0, 1000),
        stages: draft.stages.slice(0, 10).map((stage) => ({
          title: String(stage.title ?? "").trim(),
          learningGoal: String(stage.learningGoal ?? "").trim(),
          completionCriteria: String(stage.completionCriteria ?? "").trim(),
        })),
      };
      if (plan.stages.some((stage) => !stage.title)) {
        return { error: "每个阶段都需要填写名称。" };
      }
      db.update(planSessions)
        .set({ planJson: JSON.stringify(plan) })
        .where(eq(planSessions.id, planId))
        .run();
    } catch {
      return { error: "无法读取当前计划编辑内容。" };
    }
  }

  const selectedStages =
    scope === "first"
      ? plan.stages.slice(0, 1)
      : plan.stages;
  if (selectedStages.length === 0) {
    return { error: "这份计划没有可导入的阶段。" };
  }

  const taskId = createId();
  const now = Date.now();
  db.transaction((tx) => {
    tx.insert(learningTasks)
      .values({
        id: taskId,
        title: plan.title,
        description: plan.description,
        status: "active",
        startDate: todayISO(),
        targetDate: session.request.deadline || null,
        archivedAt: null,
        createdAt: now,
      })
      .run();

    selectedStages.forEach((stage, index) => {
      tx.insert(stages)
        .values({
          id: createId(),
          taskId,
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

    tx.update(planSessions)
      .set({ status: "imported", importedTaskId: taskId })
      .where(eq(planSessions.id, planId))
      .run();
  });

  revalidatePath("/");
  revalidatePath("/tasks");
  revalidatePath("/plans");
  revalidatePath(`/plans/${planId}`);
  redirect(`/tasks/${taskId}`);
}
