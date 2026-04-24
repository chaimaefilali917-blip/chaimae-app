import {
  ticketKpis, ticketsByLevel, ticketsByCategory, topErrorCodes,
  ticketsByRegion, meanResolutionMinutesByLevel, firstCallResolutionRate,
  ticketsPerOperator,
} from "@/lib/reports";
import { CATEGORY_LABELS_FR } from "@/lib/constants";

export default async function ReportsPage() {
  const [kpis, byLevel, byCat, topErrors, byRegion, meanRes, fcr, byOp] = await Promise.all([
    ticketKpis(),
    ticketsByLevel(),
    ticketsByCategory(),
    topErrorCodes(20),
    ticketsByRegion(),
    meanResolutionMinutesByLevel(),
    firstCallResolutionRate(),
    ticketsPerOperator(),
  ]);

  return (
    <div className="p-8 space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold">Rapports</h1>
          <p className="text-slate-500">Indicateurs clés et exports</p>
        </div>
        <div className="flex gap-2">
          <a
            href="/api/reports/excel"
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm"
          >
            Exporter Excel
          </a>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <Stat label="Total tickets" value={kpis.total} />
        <Stat label="Ouverts" value={kpis.open} />
        <Stat label="Escaladés" value={kpis.escalated} />
        <Stat label="Résolus" value={kpis.resolved} />
        <Stat label="FCR" value={`${fcr}%`} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Table title="Tickets par niveau" rows={byLevel} cols={["level", "count"]} headers={["Niveau", "Tickets"]} />
        <Table
          title="Tickets par catégorie d'automate"
          rows={byCat.map((c) => ({
            category: CATEGORY_LABELS_FR[c.category as keyof typeof CATEGORY_LABELS_FR],
            count: c.count,
          }))}
          cols={["category", "count"]}
          headers={["Catégorie", "Tickets"]}
        />
        <Table
          title="Top codes erreur"
          rows={topErrors}
          cols={["code", "description", "count"]}
          headers={["Code", "Description", "N"]}
        />
        <Table title="Tickets par région" rows={byRegion} cols={["region", "count"]} headers={["Région", "Tickets"]} />
        <Table
          title="Temps moyen de résolution (min)"
          rows={meanRes}
          cols={["level", "mean"]}
          headers={["Niveau", "Minutes"]}
        />
        <Table
          title="Activité par opérateur"
          rows={byOp}
          cols={["operator", "count"]}
          headers={["Opérateur", "Tickets"]}
        />
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-4">
      <p className="text-xs uppercase text-slate-500">{label}</p>
      <p className="text-2xl font-bold mt-1">{value}</p>
    </div>
  );
}

function Table<T extends Record<string, unknown>>({
  title, rows, cols, headers,
}: { title: string; rows: T[]; cols: (keyof T)[]; headers: string[] }) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-5">
      <h3 className="font-semibold mb-3">{title}</h3>
      {rows.length === 0 ? (
        <p className="text-sm text-slate-400">Aucune donnée</p>
      ) : (
        <table className="w-full text-sm">
          <thead><tr className="text-left text-slate-500">
            {headers.map((h) => <th key={h} className="pb-2 font-medium">{h}</th>)}
          </tr></thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="border-t border-slate-100">
                {cols.map((c) => <td key={String(c)} className="py-1.5">{String(r[c] ?? "")}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
