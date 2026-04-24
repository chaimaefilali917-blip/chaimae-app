import { db } from "./db";

export async function ticketKpis() {
  const [total, open, escalated, resolved, breaching] = await Promise.all([
    db.ticket.count(),
    db.ticket.count({ where: { status: { in: ["NEW", "IN_PROGRESS", "WAITING_INFO", "ESCALATED"] } } }),
    db.ticket.count({ where: { status: "ESCALATED" } }),
    db.ticket.count({ where: { status: { in: ["RESOLVED", "CLOSED"] } } }),
    db.ticket.count({
      where: {
        status: { in: ["NEW", "IN_PROGRESS", "WAITING_INFO"] },
        slaDeadline: { lt: new Date() },
      },
    }),
  ]);
  return { total, open, escalated, resolved, breaching };
}

export async function ticketsByLevel() {
  const rows = await db.ticket.groupBy({
    by: ["currentLevel"],
    _count: { _all: true },
  });
  return rows.map((r) => ({ level: r.currentLevel, count: r._count._all }));
}

export async function ticketsByStatus() {
  const rows = await db.ticket.groupBy({
    by: ["status"],
    _count: { _all: true },
  });
  return rows.map((r) => ({ status: r.status, count: r._count._all }));
}

export async function ticketsByCategory() {
  const tickets = await db.ticket.findMany({
    select: { equipment: { select: { category: true } } },
  });
  const map = new Map<string, number>();
  for (const t of tickets) {
    const c = t.equipment.category;
    map.set(c, (map.get(c) ?? 0) + 1);
  }
  return Array.from(map.entries()).map(([category, count]) => ({ category, count }));
}

export async function topErrorCodes(limit = 10) {
  const rows = await db.ticket.groupBy({
    by: ["errorCodeId"],
    _count: { _all: true },
    where: { errorCodeId: { not: null } },
    orderBy: { _count: { errorCodeId: "desc" } },
    take: limit,
  });
  const ids = rows.map((r) => r.errorCodeId!).filter(Boolean);
  const codes = await db.errorCode.findMany({ where: { id: { in: ids } } });
  const codeMap = new Map(codes.map((c) => [c.id, c]));
  return rows.map((r) => ({
    code: codeMap.get(r.errorCodeId!)?.code ?? "—",
    description: codeMap.get(r.errorCodeId!)?.description ?? "",
    count: r._count._all,
  }));
}

export async function ticketsByRegion() {
  const tickets = await db.ticket.findMany({
    select: { client: { select: { region: true } } },
  });
  const map = new Map<string, number>();
  for (const t of tickets) {
    map.set(t.client.region, (map.get(t.client.region) ?? 0) + 1);
  }
  return Array.from(map.entries()).map(([region, count]) => ({ region, count }));
}

export async function meanResolutionMinutesByLevel() {
  const tickets = await db.ticket.findMany({
    where: { resolvedAt: { not: null } },
    select: { currentLevel: true, openedAt: true, resolvedAt: true },
  });
  const buckets = new Map<string, number[]>();
  for (const t of tickets) {
    if (!t.resolvedAt) continue;
    const m = (t.resolvedAt.getTime() - t.openedAt.getTime()) / 60_000;
    const arr = buckets.get(t.currentLevel) ?? [];
    arr.push(m);
    buckets.set(t.currentLevel, arr);
  }
  return Array.from(buckets.entries()).map(([level, arr]) => ({
    level,
    mean: Math.round(arr.reduce((a, b) => a + b, 0) / arr.length),
  }));
}

export async function firstCallResolutionRate() {
  const total = await db.ticket.count({ where: { status: { in: ["RESOLVED", "CLOSED"] } } });
  if (total === 0) return 0;
  const resolvedAtN1 = await db.ticket.count({
    where: { status: { in: ["RESOLVED", "CLOSED"] }, currentLevel: "N1" },
  });
  return Math.round((resolvedAtN1 / total) * 100);
}

export async function ticketsPerOperator() {
  const rows = await db.ticket.groupBy({
    by: ["createdById"],
    _count: { _all: true },
  });
  const ids = rows.map((r) => r.createdById);
  const users = await db.user.findMany({ where: { id: { in: ids } } });
  const map = new Map(users.map((u) => [u.id, u.name]));
  return rows.map((r) => ({
    operator: map.get(r.createdById) ?? "—",
    count: r._count._all,
  }));
}
