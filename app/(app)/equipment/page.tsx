import Link from "next/link";
import { db } from "@/lib/db";
import { CATEGORY_LABELS_FR } from "@/lib/constants";
import { formatDateOnlyFr } from "@/lib/utils";

export default async function EquipmentPage() {
  const equipment = await db.equipment.findMany({
    include: {
      client: true,
      _count: { select: { tickets: true } },
    },
    orderBy: { serialNumber: "asc" },
  });

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Équipements</h1>
        <p className="text-slate-500">Parc d&apos;automates Mindray installés au Maroc</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-100 text-left">
            <tr>
              <th className="px-4 py-3">N° de série</th>
              <th className="px-4 py-3">Modèle</th>
              <th className="px-4 py-3">Catégorie</th>
              <th className="px-4 py-3">Client</th>
              <th className="px-4 py-3">Installé le</th>
              <th className="px-4 py-3">Firmware</th>
              <th className="px-4 py-3">Tickets</th>
            </tr>
          </thead>
          <tbody>
            {equipment.map((e) => (
              <tr key={e.id} className="border-t border-slate-100 hover:bg-slate-50">
                <td className="px-4 py-3 font-mono">
                  <Link href={`/equipment/${e.serialNumber}`} className="text-blue-600">
                    {e.serialNumber}
                  </Link>
                </td>
                <td className="px-4 py-3 font-medium">{e.model}</td>
                <td className="px-4 py-3">{CATEGORY_LABELS_FR[e.category as keyof typeof CATEGORY_LABELS_FR]}</td>
                <td className="px-4 py-3">{e.client.name} — {e.client.city}</td>
                <td className="px-4 py-3">{formatDateOnlyFr(e.installedAt)}</td>
                <td className="px-4 py-3 font-mono text-xs">{e.firmwareVersion ?? "—"}</td>
                <td className="px-4 py-3">{e._count.tickets}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
