import { db } from "@/lib/db";
import { computeSlaDeadline, nextLevel } from "@/lib/sla";

export async function POST() {
  return runScan();
}
export async function GET() {
  return runScan();
}

async function runScan() {
  const now = new Date();
  const overdue = await db.ticket.findMany({
    where: {
      status: { in: ["NEW", "IN_PROGRESS", "WAITING_INFO"] },
      slaDeadline: { lt: now },
    },
  });
  let escalated = 0;
  for (const t of overdue) {
    const next = nextLevel(t.currentLevel);
    if (!next) continue;
    const rule = await db.slaRule.findUnique({ where: { level: t.currentLevel } });
    if (rule && !rule.autoEscalate) continue;

    const newDeadline = await computeSlaDeadline(next, t.priority);
    const systemUser = await db.user.findFirst({ where: { role: "SUPERVISOR" } });
    if (!systemUser) continue;

    await db.$transaction([
      db.escalation.create({
        data: {
          ticketId: t.id,
          fromLevel: t.currentLevel,
          toLevel: next,
          reason: "Escalade automatique — SLA dépassé",
          byUserId: systemUser.id,
          automatic: true,
        },
      }),
      db.ticket.update({
        where: { id: t.id },
        data: { currentLevel: next, status: "ESCALATED", slaDeadline: newDeadline },
      }),
      db.auditLog.create({
        data: {
          ticketId: t.id,
          userId: systemUser.id,
          action: `AUTO_ESCALATED_TO_${next}`,
          payload: "SLA dépassé",
        },
      }),
    ]);
    escalated++;
  }
  return Response.json({ ok: true, scanned: overdue.length, escalated });
}
