"use server";
import { db } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { computeSlaDeadline, nextLevel } from "@/lib/sla";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createTicket(formData: FormData) {
  const session = await requireSession();
  const clientId = String(formData.get("clientId"));
  const equipmentId = String(formData.get("equipmentId"));
  const errorCodeId = (formData.get("errorCodeId") as string) || null;
  const freeText = String(formData.get("freeText") ?? "");
  const priority = String(formData.get("priority") ?? "MEDIUM");

  if (!clientId || !equipmentId) {
    throw new Error("Client et équipement requis");
  }

  const slaDeadline = await computeSlaDeadline("N1", priority);
  const ticket = await db.ticket.create({
    data: {
      clientId,
      equipmentId,
      errorCodeId: errorCodeId || null,
      freeText,
      priority,
      currentLevel: "N1",
      status: "NEW",
      createdById: session.id,
      slaDeadline,
    },
  });
  await db.auditLog.create({
    data: { ticketId: ticket.id, userId: session.id, action: "CREATED" },
  });

  revalidatePath("/tickets");
  revalidatePath("/dashboard");
  redirect(`/tickets/${ticket.id}`);
}

export async function escalateTicket(ticketId: number, reason: string) {
  const session = await requireSession();
  const ticket = await db.ticket.findUnique({ where: { id: ticketId } });
  if (!ticket) throw new Error("Ticket introuvable");
  const next = nextLevel(ticket.currentLevel);
  if (!next) throw new Error("Niveau N3 déjà atteint");

  const newDeadline = await computeSlaDeadline(next, ticket.priority);
  await db.$transaction([
    db.escalation.create({
      data: {
        ticketId,
        fromLevel: ticket.currentLevel,
        toLevel: next,
        reason: reason || "Escalade manuelle",
        byUserId: session.id,
      },
    }),
    db.ticket.update({
      where: { id: ticketId },
      data: { currentLevel: next, status: "ESCALATED", slaDeadline: newDeadline },
    }),
    db.auditLog.create({
      data: {
        ticketId,
        userId: session.id,
        action: `ESCALATED_TO_${next}`,
        payload: reason,
      },
    }),
  ]);

  revalidatePath(`/tickets/${ticketId}`);
  revalidatePath("/tickets");
  revalidatePath("/dashboard");
}

export async function updateStatus(ticketId: number, status: string) {
  const session = await requireSession();
  const data: { status: string; resolvedAt?: Date | null } = { status };
  if (status === "RESOLVED" || status === "CLOSED") {
    data.resolvedAt = new Date();
  }
  await db.ticket.update({ where: { id: ticketId }, data });
  await db.auditLog.create({
    data: { ticketId, userId: session.id, action: `STATUS_${status}` },
  });
  revalidatePath(`/tickets/${ticketId}`);
  revalidatePath("/tickets");
  revalidatePath("/dashboard");
}

export async function addIntervention(formData: FormData) {
  const session = await requireSession();
  const ticketId = Number(formData.get("ticketId"));
  const actions = String(formData.get("actions") ?? "");
  const partsUsed = String(formData.get("partsUsed") ?? "");
  const type = String(formData.get("type") ?? "REMOTE");

  await db.intervention.create({
    data: {
      ticketId,
      technicianId: session.id,
      actions,
      partsUsed,
      type,
    },
  });
  await db.auditLog.create({
    data: { ticketId, userId: session.id, action: "INTERVENTION_ADDED" },
  });
  revalidatePath(`/tickets/${ticketId}`);
}
