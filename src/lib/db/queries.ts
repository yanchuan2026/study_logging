import "server-only";
import {
  and,
  asc,
  desc,
  eq,
  gte,
  getTableColumns,
  inArray,
  isNotNull,
  isNull,
  lte,
} from "drizzle-orm";
import {
  aiMessages,
  aiSessions,
  learningTasks,
  planSessions,
  stages,
  studyLogs,
} from "./schema";
import { db } from ".";
import type {
  AiMode,
  AiMessage,
  AiSession,
  LearningTask,
  LogWithRelations,
  NoteStatus,
  PlanDraft,
  PlanStatus,
  Stage,
  StageStatus,
  StudyLog,
  TaskStatus,
  TaskWithStages,
} from "../types";
import {
  calculateTaskProgress,
} from "../utils";

const { contentHtml: _contentHtml, ...studyLogListColumns } =
  getTableColumns(studyLogs);

function mapTask(row: typeof learningTasks.$inferSelect): LearningTask {
  return {
    ...row,
    status: row.status as TaskStatus,
  };
}

function mapStage(row: typeof stages.$inferSelect): Stage {
  return {
    ...row,
    status: row.status as StageStatus,
  };
}

function mapLog(row: typeof studyLogs.$inferSelect): StudyLog {
  return {
    ...row,
    noteStatus: row.noteStatus as NoteStatus,
  };
}

export function listTasks(options?: {
  includeArchived?: boolean;
  statuses?: TaskStatus[];
}) {
  const filters = [];
  if (!options?.includeArchived) filters.push(isNull(learningTasks.archivedAt));
  if (options?.statuses?.length) {
    filters.push(inArray(learningTasks.status, options.statuses));
  }

  const taskRows = db
    .select()
    .from(learningTasks)
    .where(filters.length ? and(...filters) : undefined)
    .orderBy(desc(learningTasks.createdAt))
    .all();

  if (taskRows.length === 0) return [];

  const stageRows = db
    .select()
    .from(stages)
    .where(
      inArray(
        stages.taskId,
        taskRows.map((task) => task.id),
      ),
    )
    .orderBy(asc(stages.sortOrder))
    .all();

  const logs = db
    .select({
      id: studyLogs.id,
      taskId: studyLogs.taskId,
    })
    .from(studyLogs)
    .where(
      inArray(
        studyLogs.taskId,
        taskRows.map((task) => task.id),
      ),
    )
    .all();

  return taskRows.map((row) => {
    const taskStages = stageRows
      .filter((stage) => stage.taskId === row.id)
      .map(mapStage);
    return {
      ...mapTask(row),
      stages: taskStages,
      progress: calculateTaskProgress(taskStages),
      logCount: logs.filter((log) => log.taskId === row.id).length,
    } satisfies TaskWithStages;
  });
}

export function getTask(taskId: string) {
  const taskRow = db
    .select()
    .from(learningTasks)
    .where(eq(learningTasks.id, taskId))
    .get();
  if (!taskRow) return null;

  const stageRows = db
    .select()
    .from(stages)
    .where(eq(stages.taskId, taskId))
    .orderBy(asc(stages.sortOrder))
    .all()
    .map(mapStage);

  return {
    ...mapTask(taskRow),
    stages: stageRows,
    progress: calculateTaskProgress(stageRows),
  };
}

export function getActiveTaskOptions() {
  return db
    .select({
      id: learningTasks.id,
      title: learningTasks.title,
      status: learningTasks.status,
    })
    .from(learningTasks)
    .where(isNull(learningTasks.archivedAt))
    .orderBy(desc(learningTasks.createdAt))
    .all();
}

export function getStagesForTasks(taskIds: string[]) {
  if (taskIds.length === 0) return [];
  return db
    .select()
    .from(stages)
    .where(inArray(stages.taskId, taskIds))
    .orderBy(asc(stages.sortOrder))
    .all()
    .map(mapStage);
}

export function listLogs(options?: {
  taskId?: string;
  limit?: number;
  fromDate?: string;
  toDate?: string;
}) {
  const filters = [];
  if (options?.taskId) filters.push(eq(studyLogs.taskId, options.taskId));
  if (options?.fromDate) filters.push(gte(studyLogs.studyDate, options.fromDate));
  if (options?.toDate) filters.push(lte(studyLogs.studyDate, options.toDate));

  const query = db
    .select({
      log: studyLogListColumns,
      taskTitle: learningTasks.title,
      stageTitle: stages.title,
    })
    .from(studyLogs)
    .innerJoin(learningTasks, eq(studyLogs.taskId, learningTasks.id))
    .leftJoin(stages, eq(studyLogs.stageId, stages.id))
    .where(filters.length ? and(...filters) : undefined)
    .orderBy(desc(studyLogs.createdAt));

  const rows = options?.limit ? query.limit(options.limit).all() : query.all();
  if (rows.length === 0) return [];

  const sessionRows = db
    .select({
      id: aiSessions.id,
      studyLogId: aiSessions.studyLogId,
    })
    .from(aiSessions)
    .where(
      inArray(
        aiSessions.studyLogId,
        rows.map((row) => row.log.id),
      ),
    )
    .all();

  return rows.map(
    (row) =>
      ({
        ...mapLog({ ...row.log, contentHtml: "" }),
        taskTitle: row.taskTitle,
        stageTitle: row.stageTitle,
        aiSessionCount: sessionRows.filter(
          (session) => session.studyLogId === row.log.id,
        ).length,
        latestReview: null,
      }) satisfies LogWithRelations,
  );
}

export function getStudyLog(logId: string) {
  const row = db
    .select({
      log: studyLogs,
      task: learningTasks,
      stage: stages,
    })
    .from(studyLogs)
    .innerJoin(learningTasks, eq(studyLogs.taskId, learningTasks.id))
    .leftJoin(stages, eq(studyLogs.stageId, stages.id))
    .where(eq(studyLogs.id, logId))
    .get();
  if (!row) return null;

  const sessionRows = db
    .select()
    .from(aiSessions)
    .where(eq(aiSessions.studyLogId, logId))
    .orderBy(desc(aiSessions.createdAt))
    .all();

  const messageRows =
    sessionRows.length > 0
      ? db
          .select()
          .from(aiMessages)
          .where(
            inArray(
              aiMessages.aiSessionId,
              sessionRows.map((session) => session.id),
            ),
          )
          .orderBy(asc(aiMessages.sortOrder))
          .all()
      : [];

  return {
    ...mapLog(row.log),
    task: getTask(row.log.taskId)!,
    stage: row.stage ? mapStage(row.stage) : null,
    sessions: sessionRows.map(
      (session) =>
        ({
          ...session,
          mode: session.mode as AiMode,
          messages: messageRows
            .filter((message) => message.aiSessionId === session.id)
            .map(
              (message) =>
                ({
                  ...message,
                  role: message.role as "user" | "assistant",
                }) satisfies AiMessage,
            ),
        }) satisfies AiSession & { messages: AiMessage[] },
    ),
  };
}

export function getLogContext(logId: string) {
  return getStudyLog(logId);
}

export function getDashboardData() {
  const activeTasks = listTasks({
    statuses: ["active", "paused"],
  });
  const recentLogs = listLogs({ limit: 8 });
  const totalNoteCount = db
    .select({ id: studyLogs.id })
    .from(studyLogs)
    .all().length;

  const recentReviews = db
    .select({
      id: aiMessages.id,
      content: aiMessages.content,
      createdAt: aiMessages.createdAt,
      logId: aiSessions.studyLogId,
      taskTitle: learningTasks.title,
    })
    .from(aiMessages)
    .innerJoin(aiSessions, eq(aiMessages.aiSessionId, aiSessions.id))
    .innerJoin(studyLogs, eq(aiSessions.studyLogId, studyLogs.id))
    .innerJoin(learningTasks, eq(studyLogs.taskId, learningTasks.id))
    .where(
      and(
        inArray(aiSessions.mode, ["framework", "review"]),
        eq(aiMessages.role, "assistant"),
      ),
    )
    .orderBy(desc(aiMessages.createdAt))
    .limit(3)
    .all();

  return {
    activeTasks,
    recentLogs,
    totalNoteCount,
    recentReviews,
  };
}

export function listPlans(status?: PlanStatus) {
  const rows = db
    .select()
    .from(planSessions)
    .where(status ? eq(planSessions.status, status) : undefined)
    .orderBy(desc(planSessions.createdAt))
    .all();
  return rows.map((row) => ({
    ...row,
    status: row.status as PlanStatus,
    plan: JSON.parse(row.planJson) as PlanDraft,
    request: JSON.parse(row.requestJson) as Record<string, string>,
  }));
}

export function getPlan(id: string) {
  const row = db
    .select()
    .from(planSessions)
    .where(eq(planSessions.id, id))
    .get();
  if (!row) return null;
  return {
    ...row,
    status: row.status as PlanStatus,
    plan: JSON.parse(row.planJson) as PlanDraft,
    request: JSON.parse(row.requestJson) as Record<string, string>,
  };
}

export function listArchivedTasks() {
  return listTasks({ includeArchived: true }).filter(
    (task) => task.archivedAt !== null,
  );
}

export function listPendingReviewSessions() {
  return db
    .select()
    .from(aiSessions)
    .where(
      and(
        eq(aiSessions.mode, "review"),
        eq(aiSessions.status, "active"),
        isNotNull(aiSessions.studyLogId),
      ),
    )
    .orderBy(desc(aiSessions.createdAt))
    .all();
}
