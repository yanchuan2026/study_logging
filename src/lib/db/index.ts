import "server-only";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import * as schema from "./schema";

const globalForDatabase = globalThis as unknown as {
  __studyAtlasSqlite?: Database.Database;
  __studyAtlasDb?: ReturnType<typeof drizzle<typeof schema>>;
};

function createDatabase() {
  const dataDirectory = join(process.cwd(), "data");
  const databasePath = join(
    dataDirectory,
    process.env.DATABASE_FILE ?? "study-atlas.db",
  );
  mkdirSync(dataDirectory, { recursive: true });

  const sqlite = new Database(databasePath);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");
  sqlite.pragma("busy_timeout = 5000");

  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS learning_tasks (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'active',
      start_date TEXT NOT NULL,
      target_date TEXT,
      archived_at INTEGER,
      created_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS learning_tasks_status_idx ON learning_tasks(status);
    CREATE INDEX IF NOT EXISTS learning_tasks_archived_idx ON learning_tasks(archived_at);

    CREATE TABLE IF NOT EXISTS stages (
      id TEXT PRIMARY KEY,
      task_id TEXT NOT NULL REFERENCES learning_tasks(id) ON DELETE CASCADE,
      parent_id TEXT,
      title TEXT NOT NULL,
      learning_goal TEXT NOT NULL DEFAULT '',
      completion_criteria TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'pending',
      completed_at INTEGER,
      created_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS stages_task_idx ON stages(task_id);

    CREATE TABLE IF NOT EXISTS study_logs (
      id TEXT PRIMARY KEY,
      task_id TEXT NOT NULL REFERENCES learning_tasks(id) ON DELETE RESTRICT,
      stage_id TEXT REFERENCES stages(id) ON DELETE SET NULL,
      parent_id TEXT,
      title TEXT NOT NULL DEFAULT '',
      content_html TEXT NOT NULL DEFAULT '',
      note_status TEXT NOT NULL DEFAULT 'confirmed',
      analysis_json TEXT NOT NULL DEFAULT '',
      confirmed_at INTEGER,
      study_date TEXT NOT NULL,
      content TEXT NOT NULL,
      questions TEXT NOT NULL DEFAULT '',
      duration_minutes INTEGER,
      created_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS study_logs_task_idx ON study_logs(task_id);
    CREATE INDEX IF NOT EXISTS study_logs_date_idx ON study_logs(study_date);

    CREATE TABLE IF NOT EXISTS ai_sessions (
      id TEXT PRIMARY KEY,
      study_log_id TEXT NOT NULL REFERENCES study_logs(id) ON DELETE CASCADE,
      mode TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'active',
      difficulty TEXT NOT NULL DEFAULT 'standard',
      context_snapshot TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS ai_sessions_log_idx ON ai_sessions(study_log_id);

    CREATE TABLE IF NOT EXISTS ai_messages (
      id TEXT PRIMARY KEY,
      ai_session_id TEXT NOT NULL REFERENCES ai_sessions(id) ON DELETE CASCADE,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      sort_order INTEGER NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS ai_messages_session_idx ON ai_messages(ai_session_id);

    CREATE TABLE IF NOT EXISTS plan_sessions (
      id TEXT PRIMARY KEY,
      status TEXT NOT NULL DEFAULT 'preview',
      request_json TEXT NOT NULL,
      plan_json TEXT NOT NULL,
      imported_task_id TEXT,
      created_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS plan_sessions_status_idx ON plan_sessions(status);
  `);

  // Existing local data predates notebooks. Add columns in place so an upgrade
  // never rebuilds or drops the user's SQLite database.
  const addColumnIfMissing = (
    table: string,
    column: string,
    definition: string,
  ) => {
    const columns = sqlite.prepare(`PRAGMA table_info(${table})`).all() as Array<{
      name: string;
    }>;
    if (!columns.some((item) => item.name === column)) {
      sqlite.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
    }
  };

  addColumnIfMissing("stages", "parent_id", "TEXT");
  addColumnIfMissing("study_logs", "parent_id", "TEXT");
  addColumnIfMissing("study_logs", "title", "TEXT NOT NULL DEFAULT ''");
  addColumnIfMissing(
    "study_logs",
    "content_html",
    "TEXT NOT NULL DEFAULT ''",
  );
  addColumnIfMissing(
    "study_logs",
    "note_status",
    "TEXT NOT NULL DEFAULT 'confirmed'",
  );
  addColumnIfMissing(
    "study_logs",
    "analysis_json",
    "TEXT NOT NULL DEFAULT ''",
  );
  addColumnIfMissing("study_logs", "confirmed_at", "INTEGER");
  sqlite.exec(`
    CREATE INDEX IF NOT EXISTS stages_parent_idx ON stages(parent_id);
    CREATE INDEX IF NOT EXISTS study_logs_parent_idx ON study_logs(parent_id);
    UPDATE study_logs
    SET title = substr(
      trim(replace(replace(content, char(10), ' '), char(13), ' ')),
      1,
      80
    )
    WHERE trim(title) = '' AND trim(content) <> '';
    UPDATE study_logs
    SET note_status = 'saved'
    WHERE note_status = 'confirmed' AND trim(analysis_json) = '';
  `);

  return {
    sqlite,
    db: drizzle(sqlite, { schema }),
  };
}

if (!globalForDatabase.__studyAtlasSqlite || !globalForDatabase.__studyAtlasDb) {
  const created = createDatabase();
  globalForDatabase.__studyAtlasSqlite = created.sqlite;
  globalForDatabase.__studyAtlasDb = created.db;
}

export const sqlite = globalForDatabase.__studyAtlasSqlite;
export const db = globalForDatabase.__studyAtlasDb;
