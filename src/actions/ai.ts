"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { asc, eq, max } from "drizzle-orm";
import {
  AiConfigurationError,
  analyzeNote,
  buildStudyContext,
  continueFollowup,
  generateFirstFollowup,
  generateFramework,
  generateQuiz,
  getAiConfig,
} from "@/lib/ai/provider";
import { db } from "@/lib/db";
import {
  aiMessages,
  aiSessions,
  studyLogs,
} from "@/lib/db/schema";
import { getStudyLog, listLogs } from "@/lib/db/queries";
import type {
  ActionResult,
  AiMode,
  NoteAnalysis,
  QuizPayload,
} from "@/lib/types";
import { createId, safeJsonParse } from "@/lib/utils";

function getErrorMessage(error: unknown) {
  if (error instanceof AiConfigurationError) return error.message;
  if (error instanceof Error) return error.message;
  return "AI 调用失败，请稍后重试。";
}

function getConversation(
  messages: Array<{ role: string; content: string }>,
) {
  return messages
    .map(
      (message) =>
        `${message.role === "user" ? "学习者" : "教练"}：${message.content}`,
    )
    .join("\n\n");
}

export async function startAiSessionAction(
  _previousState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const logId = String(formData.get("logId") ?? "");
  const mode = String(formData.get("mode") ?? "") as AiMode;
  const difficulty = String(formData.get("difficulty") ?? "标准");
  if (!logId || !["quiz", "followup", "framework"].includes(mode)) {
    return { error: "请选择一种有效的检验方式。" };
  }

  const log = getStudyLog(logId);
  if (!log) return { error: "笔记不存在。" };
  if (log.noteStatus !== "confirmed") {
    return { error: "请先确认这篇笔记，再开始检验。" };
  }
  if (!log.analysisJson) {
    return { error: "这篇笔记还没有知识分析，请先确认并生成分析。" };
  }

  const recentLogs = listLogs({ taskId: log.taskId, limit: 4 }).filter(
    (item) => item.id !== log.id,
  );
  const context = buildStudyContext({
    taskTitle: log.task.title,
    taskDescription: log.task.description,
    stageTitle: log.stage?.title ?? null,
    stageGoal: log.stage?.learningGoal ?? "",
    stageCriteria: log.stage?.completionCriteria ?? "",
    log,
    recentLogs,
  });

  let firstContent = "";
  try {
    if (mode === "quiz") {
      const quiz = await generateQuiz(context, difficulty);
      firstContent = JSON.stringify(quiz);
    } else if (mode === "followup") {
      firstContent = await generateFirstFollowup(context);
    } else {
      firstContent = await generateFramework(context);
    }
  } catch (error) {
    return { error: getErrorMessage(error) };
  }

  const sessionId = createId();
  const now = Date.now();
  db.transaction((tx) => {
    tx.insert(aiSessions)
      .values({
        id: sessionId,
        studyLogId: logId,
        mode,
        status: "active",
        difficulty,
        contextSnapshot: context,
        createdAt: now,
      })
      .run();
    tx.insert(aiMessages)
      .values({
        id: createId(),
        aiSessionId: sessionId,
        role: "assistant",
        content: firstContent,
        sortOrder: 0,
        createdAt: now,
      })
      .run();
  });

  revalidatePath("/");
  revalidatePath(`/logs/${logId}`);
  redirect(`/logs/${logId}#session-${sessionId}`);
}

export async function confirmNoteAction(
  _previousState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const logId = String(formData.get("logId") ?? "");
  if (!logId) return { error: "没有找到要确认的笔记。" };

  const log = getStudyLog(logId);
  if (!log) return { error: "笔记不存在。" };

  const configError = getAiConfig().configured
    ? ""
    : "AI 尚未配置。笔记已确认，配置后请再次点击生成分析。";

  if (configError) {
    db.update(studyLogs)
      .set({ noteStatus: "confirmed", confirmedAt: Date.now() })
      .where(eq(studyLogs.id, logId))
      .run();
    revalidatePath("/");
    revalidatePath(`/logs/${logId}`);
    revalidatePath(`/tasks/${log.taskId}`);
    return { success: configError };
  }

  const recentLogs = listLogs({ taskId: log.taskId, limit: 5 }).filter(
    (item) => item.id !== log.id,
  );
  const context = buildStudyContext({
    taskTitle: log.task.title,
    taskDescription: log.task.description,
    stageTitle: log.stage?.title ?? null,
    stageGoal: log.stage?.learningGoal ?? "",
    stageCriteria: log.stage?.completionCriteria ?? "",
    log: { ...log, analysisJson: "" },
    recentLogs,
  });

  let analysis: NoteAnalysis;
  try {
    analysis = await analyzeNote(context);
  } catch (error) {
    return { error: getErrorMessage(error) };
  }

  db.update(studyLogs)
    .set({
      noteStatus: "confirmed",
      analysisJson: JSON.stringify(analysis),
      confirmedAt: Date.now(),
    })
    .where(eq(studyLogs.id, logId))
    .run();

  revalidatePath("/");
  revalidatePath(`/logs/${logId}`);
  revalidatePath(`/tasks/${log.taskId}`);
  return { success: "笔记已确认，知识框架和候选题点已经准备好。" };
}

export async function continueFollowupAction(
  _previousState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const sessionId = String(formData.get("sessionId") ?? "");
  const logId = String(formData.get("logId") ?? "");
  const answer = String(formData.get("answer") ?? "").trim();
  if (!sessionId || !logId || !answer) {
    return { error: "写下一句回答后，教练才能继续追问。" };
  }

  const session = db
    .select()
    .from(aiSessions)
    .where(eq(aiSessions.id, sessionId))
    .get();
  if (!session || session.mode !== "followup" || session.studyLogId !== logId) {
    return { error: "没有找到这场连续追问。" };
  }

  const messages = db
    .select()
    .from(aiMessages)
    .where(eq(aiMessages.aiSessionId, sessionId))
    .orderBy(asc(aiMessages.sortOrder))
    .all();

  let nextQuestion = "";
  try {
    nextQuestion = await continueFollowup(
      session.contextSnapshot,
      `${getConversation(messages)}\n\n学习者：${answer}`,
    );
  } catch (error) {
    return { error: getErrorMessage(error) };
  }

  const now = Date.now();
  const nextOrder =
    db
      .select({ value: max(aiMessages.sortOrder) })
      .from(aiMessages)
      .where(eq(aiMessages.aiSessionId, sessionId))
      .get()?.value ?? -1;

  db.transaction((tx) => {
    tx.insert(aiMessages)
      .values({
        id: createId(),
        aiSessionId: sessionId,
        role: "user",
        content: answer,
        sortOrder: nextOrder + 1,
        createdAt: now,
      })
      .run();
    tx.insert(aiMessages)
      .values({
        id: createId(),
        aiSessionId: sessionId,
        role: "assistant",
        content: nextQuestion,
        sortOrder: nextOrder + 2,
        createdAt: now + 1,
      })
      .run();
  });

  revalidatePath(`/logs/${logId}`);
  redirect(`/logs/${logId}#session-${sessionId}`);
}

export async function submitQuizAction(
  _previousState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const sessionId = String(formData.get("sessionId") ?? "");
  const logId = String(formData.get("logId") ?? "");
  const session = db
    .select()
    .from(aiSessions)
    .where(eq(aiSessions.id, sessionId))
    .get();
  if (!session || session.mode !== "quiz" || session.studyLogId !== logId) {
    return { error: "没有找到这场理解检测。" };
  }
  if (session.status === "completed") {
    return { error: "这场检测已经提交过了，可以重新生成一场。" };
  }

  const assistantMessage = db
    .select()
    .from(aiMessages)
    .where(eq(aiMessages.aiSessionId, sessionId))
    .orderBy(asc(aiMessages.sortOrder))
    .get();
  const quiz = assistantMessage
    ? safeJsonParse<QuizPayload>(assistantMessage.content)
    : null;
  if (!quiz) return { error: "题目数据损坏，请重新生成一场。" };

  const answers = quiz.questions.map((_, index) =>
    Number(formData.get(`answer-${index}`) ?? -1),
  );
  if (answers.some((answer) => answer < 0)) {
    return { error: "还有题目没有作答。" };
  }

  const score = quiz.questions.reduce(
    (total, question, index) =>
      total + (answers[index] === question.correctIndex ? 1 : 0),
    0,
  );
  const details = quiz.questions
    .map((question, index) => {
      const correct = answers[index] === question.correctIndex;
      return `### ${index + 1}. ${correct ? "回答正确" : "需要再看一遍"}

正确答案：**${question.options[question.correctIndex]}**

${question.explanation}`;
    })
    .join("\n\n");
  const evaluation = `## 本次得分 ${score} / ${quiz.questions.length}

${details}`;

  const now = Date.now();
  const nextOrder =
    db
      .select({ value: max(aiMessages.sortOrder) })
      .from(aiMessages)
      .where(eq(aiMessages.aiSessionId, sessionId))
      .get()?.value ?? 0;

  db.transaction((tx) => {
    tx.insert(aiMessages)
      .values({
        id: createId(),
        aiSessionId: sessionId,
        role: "user",
        content: quiz.questions
          .map(
            (question, index) =>
              `${index + 1}. ${question.options[answers[index]] ?? "未作答"}`,
          )
          .join("\n"),
        sortOrder: nextOrder + 1,
        createdAt: now,
      })
      .run();
    tx.insert(aiMessages)
      .values({
        id: createId(),
        aiSessionId: sessionId,
        role: "assistant",
        content: evaluation,
        sortOrder: nextOrder + 2,
        createdAt: now + 1,
      })
      .run();
    tx.update(aiSessions)
      .set({ status: "completed" })
      .where(eq(aiSessions.id, sessionId))
      .run();
  });

  revalidatePath(`/logs/${logId}`);
  redirect(`/logs/${logId}#session-${sessionId}`);
}

export async function deleteEmptyAiSessionAction(formData: FormData) {
  const sessionId = String(formData.get("sessionId") ?? "");
  const logId = String(formData.get("logId") ?? "");
  if (!sessionId) return;
  const messageCount = db
    .select({ id: aiMessages.id })
    .from(aiMessages)
    .where(eq(aiMessages.aiSessionId, sessionId))
    .all().length;
  if (messageCount === 0) {
    db.delete(aiSessions).where(eq(aiSessions.id, sessionId)).run();
    revalidatePath(`/logs/${logId}`);
  }
}
