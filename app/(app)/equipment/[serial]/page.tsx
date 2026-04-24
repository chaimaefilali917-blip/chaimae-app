import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { CATEGORY_LABELS_FR, STATUS_LABELS_FR, INTERVENTION_LABELS_FR } from "@/lib/constants";
import { formatDateFr, formatDateOnlyFr } from "@/lib/utils";

export default async function EquipmentDetail({ params }: { params: Promise<{ serial: string }> }) {
  const { serial } = await params;
  const equipment = await db.equipment.findUnique({
    where: { serialNumber: serial },
    include: {
      client: true,
      tickets: {
        include: {
          errorCode: true,
          interventions: { include: { technician: true }, orderBy: { date: "asc" } },
          escalations: true,
        },
        orderBy: { openedAt: "desc" },
      },
    },
  });
  if (!equipment) notFound();

  // Frequency of error codes
  const codeCounts = new Map<string, { code: string; description: string; count: number }>();
  for (const t of equipment.tickets) {
    if (t.errorCode) {
      const key = t.errorCode.code;
      const existing = codeCounts.get(key);
      if (existing) existing.count++;
      else codeCounts.set(key, { code: t.errorCode.code, description: t.errorCode.description, count: 1 });
    }
  }
  const topCodes = Array.from(codeCounts.values()).sort((a, b) => b.count - a.count).slice(0, 5);

  return (
    <div className="p-8 max-w-6xl space-y-6">
      <div>
        <Link href="/equipment" className="text-sm text-blue-600">← Tous les équipements</Link>
        <h1 className="text-3xl font-bold mt-1">{equipment.model}</h1>
        <p className="text-slate-500 font-mono">{equipment.serialNumber}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-5 lg:col-span-2 space-y-2">
          <h3 className="font-semibold mb-3">Fiche équipement</h3>
          <Field label="Catégorie" value={CATEGORY_LABELS_FR[equipment.category as keyof typeof CATEGORY_LABELS_FR]} />
          <Field label="Client" value={`${equipment.client.name} — ${equipment.client.city}`} />
          <Field label="Adresse" value={equipment.client.address} />
          <Field label="Téléphone" value={equipment.client.phone} />
          <Field label="Installé le" value={formatDateOnlyFr(equipment.installedAt)} />
          <Field label="Firmware" value={equipment.firmwareVersion ?? "—"} />
        </div>

        <div className="bg-white rounded-xl shadow-sm p-5">
          <h3 className="font-semibold mb-3">Codes erreur fréquents</h3>
          {topCodes.length === 0 ? (
            <p className="text-sm text-slate-400">Aucune occurrence.</p>
          ) : (
            <ul className="space-y-1 text-sm">
              {topCodes.map((c) => (
                <li key={c.code} className="flex justify-between">
                  <span>
                    <span className="font-mono font-bold">{c.code}</span>{" "}
                    <span className="text-slate-600">— {c.description}</span>
                  </span>
                  <span className="text-slate-500">×{c.count}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-5">
        <h3 className="font-semibold mb-4">Historique chronologique</h3>
        {equipment.tickets.length === 0 && (
          <p className="text-sm text-slate-400">Aucun ticket pour cet équipement.</p>
        )}
        <ol className="relative border-l border-slate-200 ml-3 space-y-6">
          {equipment.tickets.map((t) => (
            <li key={t.id} className="ml-6">
              <div className="absolute -left-2 w-4 h-4 rounded-full bg-blue-600 mt-1.5"></div>
              <div className="flex items-baseline gap-2">
                <Link href={`/tickets/${t.id}`} className="font-medium text-blue-600">
                  Ticket #{t.id}
                </Link>
                <span className="text-xs text-slate-400">{formatDateFr(t.openedAt)}</span>
                <span className="ml-auto text-xs px-2 py-0.5 rounded bg-slate-100">
                  {STATUS_LABELS_FR[t.status as keyof typeof STATUS_LABELS_FR]}
                </span>
              </div>
              {t.errorCode && (
                <p className="text-xs mt-0.5">
                  <span className="font-mono font-bold">{t.errorCode.code}</span>{" "}
                  <span className="text-slate-600">— {t.errorCode.description}</span>
                </p>
              )}
              <p className="text-sm text-slate-700 mt-1">{t.freeText}</p>
              {t.escalations.length > 0 && (
                <p className="text-xs mt-1 text-orange-700">
                  {t.escalations.length} escalade(s)
                </p>
              )}
              {t.interventions.length > 0 && (
                <ul className="mt-2 space-y-1">
                  {t.interventions.map((i) => (
                    <li key={i.id} className="text-xs text-slate-600">
                      ↳ <span className="font-medium">{INTERVENTION_LABELS_FR[i.type]}</span> par {i.technician.name} : {i.actions}
                      {i.partsUsed && <span className="text-slate-500"> ({i.partsUsed})</span>}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs uppercase text-slate-500">{label}</p>
      <p className="text-sm">{value}</p>
    </div>
  );
}
