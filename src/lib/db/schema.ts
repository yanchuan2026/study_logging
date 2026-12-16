import {
  index,
  integer,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core";

export const learningTasks = sqliteTable(
  "learning_tasks",
  {
    id: text("id").primaryKey(),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    status: text("status").notNull().default("active"),
    startDate: text("start_date").notNull(),
    targetDate: text("target_date"),
    archivedAt: integer("archived_at"),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [
    index("learning_tasks_status_idx").on(table.status),
    index("learning_tasks_archived_idx").on(table.archivedAt),
  ],
);

export const stages = sqliteTable(
  "stages",
  {
    id: text("id").primaryKey(),
    taskId: text("task_id")
      .notNull()
      .references(() => learningTasks.id, { onDelete: "cascade" }),
    parentId: text("parent_id"),
    title: text("title").notNull(),
    learningGoal: text("learning_goal").notNull().default(""),
    completionCriteria: text("completion_criteria").notNull().default(""),
    sortOrder: integer("sort_order").notNull().default(0),
    status: text("status").notNull().default("pending"),
    completedAt: integer("completed_at"),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [
    index("stages_task_idx").on(table.taskId),
    index("stages_parent_idx").on(table.parentId),
  ],
);

export const studyLogs = sqliteTable(
  "study_logs",
  {
    id: text("id").primaryKey(),
    taskId: text("task_id")
      .notNull()
      .references(() => learningTasks.id, { onDelete: "restrict" }),
    stageId: text("stage_id").references(() => stages.id, {
      onDelete: "set null",
    }),
    parentId: text("parent_id"),
    title: text("title").notNull().default(""),
    contentHtml: text("content_html").notNull().default(""),
    noteStatus: text("note_status").notNull().default("confirmed"),
    analysisJson: text("analysis_json").notNull().default(""),
    confirmedAt: integer("confirmed_at"),
    studyDate: text("study_date").notNull(),
    content: text("content").notNull(),
    questions: text("questions").notNull().default(""),
    durationMinutes: integer("duration_minutes"),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [
    index("study_logs_task_idx").on(table.taskId),
    index("study_logs_date_idx").on(table.studyDate),
    index("study_logs_parent_idx").on(table.parentId),
  ],
);

export const aiSessions = sqliteTable(
  "ai_sessions",
  {
    id: text("id").primaryKey(),
    studyLogId: text("study_log_id")
      .notNull()
      .references(() => studyLogs.id, { onDelete: "cascade" }),
    mode: text("mode").notNull(),
    status: text("status").notNull().default("active"),
    difficulty: text("difficulty").notNull().default("standard"),
    contextSnapshot: text("context_snapshot").notNull(),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [index("ai_sessions_log_idx").on(table.studyLogId)],
);

export const aiMessages = sqliteTable(
  "ai_messages",
  {
    id: text("id").primaryKey(),
    aiSessionId: text("ai_session_id")
      .notNull()
      .references(() => aiSessions.id, { onDelete: "cascade" }),
    role: text("role", { enum: ["user", "assistant"] }).notNull(),
    content: text("content").notNull(),
    sortOrder: integer("sort_order").notNull(),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [index("ai_messages_session_idx").on(table.aiSessionId)],
);

export const planSessions = sqliteTable(
  "plan_sessions",
  {
    id: text("id").primaryKey(),
    status: text("status").notNull().default("preview"),
    requestJson: text("request_json").notNull(),
    planJson: text("plan_json").notNull(),
    importedTaskId: text("imported_task_id"),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [index("plan_sessions_status_idx").on(table.status)],
);

export type LearningTaskRow = typeof learningTasks.$inferSelect;
export type StageRow = typeof stages.$inferSelect;
export type StudyLogRow = typeof studyLogs.$inferSelect;
export type AiSessionRow = typeof aiSessions.$inferSelect;
export type AiMessageRow = typeof aiMessages.$inferSelect;
export type PlanSessionRow = typeof planSessions.$inferSelect;
