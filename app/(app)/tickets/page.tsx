import Link from "next/link";
import { db } from "@/lib/db";
import { STATUS_LABELS_FR, PRIORITY_LABELS_FR } from "@/lib/constants";
import { formatDateFr } from "@/lib/utils";

export default async function TicketsPage() {
  const tickets = await db.ticket.findMany({
    include: { client: true, equipment: true, errorCode: true },
    orderBy: { openedAt: "desc" },
    take: 100,
  });

  return (
    <div className="p-8 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Tickets</h1>
          <p className="text-slate-500">Liste des appels et incidents enregistrés</p>
        </div>
        <Link
          href="/tickets/new"
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
        >
          + Nouveau ticket
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-100 text-left">
            <tr>
              <th className="px-4 py-3">N°</th>
              <th className="px-4 py-3">Client</th>
              <th className="px-4 py-3">Équipement</th>
              <th className="px-4 py-3">Code erreur</th>
              <th className="px-4 py-3">Priorité</th>
              <th className="px-4 py-3">Niveau</th>
              <th className="px-4 py-3">Statut</th>
              <th className="px-4 py-3">Ouverture</th>
              <th className="px-4 py-3">SLA</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map((t) => {
              const breached = t.slaDeadline < new Date() && !["RESOLVED", "CLOSED"].includes(t.status);
              return (
                <tr key={t.id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <Link href={`/tickets/${t.id}`} className="text-blue-600 font-medium">
                      #{t.id}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium">{t.client.name}</div>
                    <div className="text-xs text-slate-500">{t.client.city}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div>{t.equipment.model}</div>
                    <div className="text-xs text-slate-500 font-mono">{t.equipment.serialNumber}</div>
                  </td>
                  <td className="px-4 py-3 font-mono">{t.errorCode?.code ?? "—"}</td>
                  <td className="px-4 py-3">{PRIORITY_LABELS_FR[t.priority as keyof typeof PRIORITY_LABELS_FR]}</td>
                  <td className="px-4 py-3"><span className="font-semibold">{t.currentLevel}</span></td>
                  <td className="px-4 py-3">
                    <StatusBadge status={t.status} />
                  </td>
                  <td className="px-4 py-3 text-xs">{formatDateFr(t.openedAt)}</td>
                  <td className={`px-4 py-3 text-xs ${breached ? "text-red-600 font-bold" : ""}`}>
                    {formatDateFr(t.slaDeadline)}
                  </td>
                </tr>
              );
            })}
            {tickets.length === 0 && (
              <tr><td colSpan={9} className="text-center py-12 text-slate-400">Aucun ticket</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    NEW: "bg-blue-100 text-blue-800",
    IN_PROGRESS: "bg-amber-100 text-amber-800",
    WAITING_INFO: "bg-purple-100 text-purple-800",
    ESCALATED: "bg-orange-100 text-orange-800",
    RESOLVED: "bg-emerald-100 text-emerald-800",
    CLOSED: "bg-slate-200 text-slate-700",
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${colors[status] ?? "bg-slate-100"}`}>
      {STATUS_LABELS_FR[status as keyof typeof STATUS_LABELS_FR] ?? status}
    </span>
  );
}
