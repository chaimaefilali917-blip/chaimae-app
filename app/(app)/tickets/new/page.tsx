import { db } from "@/lib/db";
import NewTicketForm from "./form";

export default async function NewTicketPage() {
  const [clients, equipment, errorCodes] = await Promise.all([
    db.client.findMany({ orderBy: { name: "asc" } }),
    db.equipment.findMany({
      include: { client: true },
      orderBy: { serialNumber: "asc" },
    }),
    db.errorCode.findMany({ orderBy: [{ model: "asc" }, { code: "asc" }] }),
  ]);

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Nouveau ticket</h1>
        <p className="text-slate-500">Saisie d&apos;un appel entrant</p>
      </div>
      <NewTicketForm
        clients={clients}
        equipment={equipment.map((e) => ({
          id: e.id,
          serialNumber: e.serialNumber,
          model: e.model,
          clientId: e.clientId,
          clientName: e.client.name,
        }))}
        errorCodes={errorCodes.map((c) => ({
          id: c.id,
          code: c.code,
          model: c.model,
          description: c.description,
          severity: c.severity,
          remoteActions: c.remoteActions,
          suspectedParts: c.suspectedParts,
          diagnosticTests: c.diagnosticTests,
          resolutionHint: c.resolutionHint,
        }))}
      />
    </div>
  );
}
