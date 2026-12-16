import { aiMessages, aiSessions, learningTasks, planSessions, stages, studyLogs } from "@/lib/db/schema";
import { db } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const exportedAt = new Date().toISOString();
  const payload = {
    product: "学迹 Study Atlas",
    version: 1,
    exportedAt,
    data: {
      learningTasks: db.select().from(learningTasks).all(),
      stages: db.select().from(stages).all(),
      studyLogs: db.select().from(studyLogs).all(),
      aiSessions: db.select().from(aiSessions).all(),
      aiMessages: db.select().from(aiMessages).all(),
      planSessions: db.select().from(planSessions).all(),
    },
  };
  const date = exportedAt.slice(0, 10);
  return new Response(JSON.stringify(payload, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="study-atlas-${date}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
