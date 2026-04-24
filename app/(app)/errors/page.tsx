import { db } from "@/lib/db";

export default async function ErrorsPage() {
  const codes = await db.errorCode.findMany({
    orderBy: [{ model: "asc" }, { code: "asc" }],
  });
  const grouped = codes.reduce<Record<string, typeof codes>>((acc, c) => {
    (acc[c.model] ??= []).push(c);
    return acc;
  }, {});

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Codes erreur — Base de connaissance</h1>
        <p className="text-slate-500">Indications de maintenance par modèle d&apos;automate Mindray</p>
      </div>

      {Object.entries(grouped).map(([model, list]) => (
        <div key={model} className="bg-white rounded-xl shadow-sm p-5">
          <h2 className="font-bold text-lg mb-4 text-blue-700">{model}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {list.map((c) => (
              <div key={c.id} className="border border-slate-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-mono font-bold text-blue-700">{c.code}</span>
                  <SeverityBadge level={c.severity} />
                  <span className="text-xs text-slate-500 ml-auto">
                    {c.resolutionHint === "REMOTE" ? "À distance" : "Terrain"}
                  </span>
                </div>
                <p className="font-medium text-sm mb-2">{c.description}</p>
                <details className="text-xs">
                  <summary className="cursor-pointer text-slate-600">Voir indications</summary>
                  <div className="mt-2 space-y-2 text-slate-700">
                    <div>
                      <p className="font-semibold">Actions :</p>
                      <ul className="list-disc list-inside">
                        {c.remoteActions.split("\n").filter(Boolean).map((a, i) => <li key={i}>{a}</li>)}
                      </ul>
                    </div>
                    <p><b>Pièces :</b> {c.suspectedParts}</p>
                    <p><b>Diagnostics :</b> <span className="whitespace-pre-line">{c.diagnosticTests}</span></p>
                  </div>
                </details>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function SeverityBadge({ level }: { level: string }) {
  const colors: Record<string, string> = {
    LOW: "bg-emerald-100 text-emerald-800",
    MEDIUM: "bg-amber-100 text-amber-800",
    HIGH: "bg-orange-100 text-orange-800",
    CRITICAL: "bg-red-100 text-red-800",
  };
  return <span className={`text-xs px-2 py-0.5 rounded ${colors[level]}`}>{level}</span>;
}
