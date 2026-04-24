import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { STATUS_LABELS_FR, PRIORITY_LABELS_FR, INTERVENTION_LABELS_FR } from "@/lib/constants";
import { formatDateFr } from "@/lib/utils";
import EscalateButton from "./_escalate";
import StatusButtons from "./_status";
import InterventionForm from "./_intervention";

export default async function TicketDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ticketId = Number(id);
  if (Number.isNaN(ticketId)) notFound();

  const ticket = await db.ticket.findUnique({
    where: { id: ticketId },
    include: {
      client: true,
      equipment: true,
      errorCode: true,
      createdBy: true,
      assignedTo: true,
      escalations: { include: { byUser: true }, orderBy: { at: "asc" } },
      interventions: { include: { technician: true }, orderBy: { date: "asc" } },
      auditLogs: { include: { user: true }, orderBy: { at: "asc" } },
    },
  });
  if (!ticket) notFound();

  const breached = ticket.slaDeadline < new Date() && !["RESOLVED", "CLOSED"].includes(ticket.status);

  return (
    <div className="p-8 max-w-6xl space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Link href="/tickets" className="text-sm text-blue-600">← Tous les tickets</Link>
          <h1 className="text-3xl font-bold mt-1">Ticket #{ticket.id}</h1>
          <p className="text-slate-500">
            Ouvert le {formatDateFr(ticket.openedAt)} par {ticket.createdBy.name}
          </p>
        </div>
        <div className="text-right space-y-1">
          <div className="text-xs text-slate-500">SLA</div>
          <div className={`font-medium ${breached ? "text-red-600" : "text-slate-700"}`}>
            {formatDateFr(ticket.slaDeadline)}
          </div>
          {breached && <div className="text-xs text-red-600 font-bold">DÉLAI DÉPASSÉ</div>}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card title="Informations">
            <Field label="Client" value={`${ticket.client.name} — ${ticket.client.city}`} />
            <Field label="Téléphone" value={ticket.client.phone} />
            <Field
              label="Équipement"
              value={
                <Link href={`/equipment/${ticket.equipment.serialNumber}`} className="text-blue-600">
                  {ticket.equipment.model} — {ticket.equipment.serialNumber}
                </Link>
              }
            />
            <Field label="Priorité" value={PRIORITY_LABELS_FR[ticket.priority as keyof typeof PRIORITY_LABELS_FR]} />
            <Field label="Niveau actuel" value={<span className="font-bold">{ticket.currentLevel}</span>} />
            <Field label="Statut" value={STATUS_LABELS_FR[ticket.status as keyof typeof STATUS_LABELS_FR]} />
            <Field label="Description" value={<span className="whitespace-pre-line">{ticket.freeText}</span>} />
          </Card>

          {ticket.errorCode && (
            <Card title={`Code erreur ${ticket.errorCode.code}`}>
              <p className="font-medium">{ticket.errorCode.description}</p>
              <div className="mt-2">
                <p className="text-xs text-slate-500 uppercase mt-3">Actions à distance</p>
                <ul className="list-disc list-inside text-sm">
                  {ticket.errorCode.remoteActions.split("\n").filter(Boolean).map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
                <p className="text-xs text-slate-500 uppercase mt-3">Pièces suspectées</p>
                <p className="text-sm">{ticket.errorCode.suspectedParts}</p>
                <p className="text-xs text-slate-500 uppercase mt-3">Diagnostics</p>
                <p className="text-sm whitespace-pre-line">{ticket.errorCode.diagnosticTests}</p>
              </div>
            </Card>
          )}

          <Card title="Historique des escalades">
            {ticket.escalations.length === 0 && (
              <p className="text-sm text-slate-400">Aucune escalade.</p>
            )}
            <ul className="space-y-2">
              {ticket.escalations.map((e) => (
                <li key={e.id} className="text-sm border-l-2 border-orange-400 pl-3">
                  <div className="font-medium">{e.fromLevel} → {e.toLevel}</div>
                  <div className="text-slate-600">{e.reason}</div>
                  <div className="text-xs text-slate-400">
                    {formatDateFr(e.at)} — {e.byUser.name} {e.automatic && "(auto)"}
                  </div>
                </li>
              ))}
            </ul>
          </Card>

          <Card title="Interventions">
            {ticket.interventions.length === 0 && (
              <p className="text-sm text-slate-400 mb-3">Aucune intervention enregistrée.</p>
            )}
            <ul className="space-y-3 mb-4">
              {ticket.interventions.map((i) => (
                <li key={i.id} className="text-sm border-l-2 border-emerald-400 pl-3">
                  <div className="font-medium">
                    {INTERVENTION_LABELS_FR[i.type] ?? i.type} — {i.technician.name}
                  </div>
                  <div className="text-slate-600 whitespace-pre-line">{i.actions}</div>
                  {i.partsUsed && <div className="text-xs text-slate-500">Pièces : {i.partsUsed}</div>}
                  <div className="text-xs text-slate-400">{formatDateFr(i.date)}</div>
                </li>
              ))}
            </ul>
            <InterventionForm ticketId={ticket.id} />
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Actions">
            <StatusButtons ticketId={ticket.id} status={ticket.status} />
            <div className="mt-4">
              <EscalateButton ticketId={ticket.id} currentLevel={ticket.currentLevel} />
            </div>
          </Card>

          <Card title="Journal">
            <ul className="space-y-1 text-xs">
              {ticket.auditLogs.map((l) => (
                <li key={l.id}>
                  <span className="text-slate-400">{formatDateFr(l.at)}</span>{" "}
                  <span className="font-medium">{l.action}</span>{" "}
                  <span className="text-slate-500">— {l.user.name}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-5">
      <h3 className="font-semibold mb-3">{title}</h3>
      {children}
    </div>
  );
}

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="mb-2">
      <p className="text-xs uppercase text-slate-500">{label}</p>
      <div className="text-sm">{value}</div>
    </div>
  );
}
