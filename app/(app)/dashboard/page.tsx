import {
  ticketKpis,
  ticketsByLevel,
  ticketsByCategory,
  topErrorCodes,
  ticketsByRegion,
  firstCallResolutionRate,
  meanResolutionMinutesByLevel,
} from "@/lib/reports";
import { CATEGORY_LABELS_FR } from "@/lib/constants";
import DashboardCharts from "./_charts";

export default async function DashboardPage() {
  const [kpis, byLevel, byCat, topErrors, byRegion, fcr, meanRes] = await Promise.all([
    ticketKpis(),
    ticketsByLevel(),
    ticketsByCategory(),
    topErrorCodes(8),
    ticketsByRegion(),
    firstCallResolutionRate(),
    meanResolutionMinutesByLevel(),
  ]);

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Tableau de bord</h1>
        <p className="text-slate-500 mt-1">Vue temps réel de l&apos;activité hotline ISOLAB</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <KpiCard label="Tickets totaux"   value={kpis.total}     color="bg-blue-50 text-blue-700" />
        <KpiCard label="Ouverts"          value={kpis.open}      color="bg-amber-50 text-amber-700" />
        <KpiCard label="Escaladés"        value={kpis.escalated} color="bg-orange-50 text-orange-700" />
        <KpiCard label="Résolus"          value={kpis.resolved}  color="bg-emerald-50 text-emerald-700" />
        <KpiCard label="SLA dépassés"     value={kpis.breaching} color="bg-red-50 text-red-700" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-5">
          <p className="text-sm text-slate-500">Résolution au 1er appel (FCR)</p>
          <p className="text-4xl font-bold mt-2">{fcr}%</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-5">
          <p className="text-sm text-slate-500 mb-2">Temps moyen de résolution par niveau</p>
          <ul className="space-y-1 text-sm">
            {meanRes.length === 0 && <li className="text-slate-400">Aucune donnée</li>}
            {meanRes.map((r) => (
              <li key={r.level} className="flex justify-between">
                <span className="font-medium">{r.level}</span>
                <span>{r.mean} min</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-5">
          <p className="text-sm text-slate-500 mb-2">Top régions</p>
          <ul className="space-y-1 text-sm">
            {byRegion.slice(0, 5).map((r) => (
              <li key={r.region} className="flex justify-between">
                <span className="truncate pr-2">{r.region}</span>
                <span className="font-medium">{r.count}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <DashboardCharts
        byLevel={byLevel}
        byCategory={byCat.map((c) => ({
          category: CATEGORY_LABELS_FR[c.category as keyof typeof CATEGORY_LABELS_FR] ?? c.category,
          count: c.count,
        }))}
        topErrors={topErrors}
      />
    </div>
  );
}

function KpiCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className={`rounded-xl shadow-sm p-5 ${color}`}>
      <p className="text-xs uppercase tracking-wide opacity-70">{label}</p>
      <p className="text-3xl font-bold mt-2">{value}</p>
    </div>
  );
}
