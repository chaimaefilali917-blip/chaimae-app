import { db } from "./db";

export async function computeSlaDeadline(level: string, priority: string): Promise<Date> {
  const rule = await db.slaRule.findUnique({ where: { level } });
  const base = rule?.maxMinutes ?? 60;
  const multiplier =
    priority === "CRITICAL" ? 0.25 :
    priority === "HIGH"     ? 0.5  :
    priority === "MEDIUM"   ? 1    :
                              2;
  const minutes = Math.max(5, Math.round(base * multiplier));
  return new Date(Date.now() + minutes * 60_000);
}

export function nextLevel(level: string): string | null {
  if (level === "N1") return "N2";
  if (level === "N2") return "N3";
  return null;
}
