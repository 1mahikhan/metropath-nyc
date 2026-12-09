import { feedUrlForRoute } from "@/lib/arrivals/feeds";
import { getDb } from "@/lib/db";
import { isHealthy, runCheck, type CheckResult, type HealthReport } from "@/lib/health";
import { redis } from "@/lib/redis";

async function checkDatabase(): Promise<CheckResult> {
  if (!process.env.DATABASE_URL) return "not configured";
  return runCheck(() => getDb().$queryRaw`SELECT 1`);
}

async function checkRedis(): Promise<CheckResult> {
  const client = redis;
  if (!client) return "not configured";
  return runCheck(() => client.ping());
}

async function checkFeeds(): Promise<CheckResult> {
  const url = feedUrlForRoute("1")!;
  return runCheck(async () => {
    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) throw new Error(`MTA feed returned ${response.status}`);
  });
}

// only reports ok / not configured / error for each service, never connection strings or error text
export async function GET() {
  const [database, redisResult, feeds] = await Promise.all([checkDatabase(), checkRedis(), checkFeeds()]);
  const report: HealthReport = { database, redis: redisResult, feeds };
  const healthy = isHealthy(report);

  return Response.json({ ok: healthy, ...report }, { status: healthy ? 200 : 503 });
}
