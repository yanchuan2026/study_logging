import { sqlite } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const result = sqlite.prepare("SELECT 1 AS healthy").get() as {
    healthy: number;
  };
  return Response.json({
    ok: result.healthy === 1,
    database: "available",
    timestamp: new Date().toISOString(),
  });
}
