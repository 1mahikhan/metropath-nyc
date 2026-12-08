export type CheckResult = "ok" | "not configured" | "error";

export interface HealthReport {
  database: CheckResult;
  redis: CheckResult;
  feeds: CheckResult;
}

// a failed or slow check becomes "error", so the health endpoint never hangs or shows error details
export async function runCheck(check: () => Promise<unknown>, timeoutMs = 3000): Promise<CheckResult> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error("Timed out")), timeoutMs);
  });

  try {
    await Promise.race([check(), timeout]);
    return "ok";
  } catch {
    return "error";
  } finally {
    clearTimeout(timer);
  }
}

// Redis is optional (the cache falls back to memory), the database and MTA feeds are not
export function isHealthy(report: HealthReport): boolean {
  return report.database === "ok" && report.feeds === "ok" && report.redis !== "error";
}
