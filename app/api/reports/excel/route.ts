import ExcelJS from "exceljs";
import { db } from "@/lib/db";
import { STATUS_LABELS_FR, PRIORITY_LABELS_FR, CATEGORY_LABELS_FR } from "@/lib/constants";
import {
  ticketKpis, ticketsByLevel, ticketsByCategory, topErrorCodes,
  ticketsByRegion, meanResolutionMinutesByLevel, firstCallResolutionRate,
  ticketsPerOperator,
} from "@/lib/reports";

export async function GET() {
  const wb = new ExcelJS.Workbook();
  wb.creator = "ISOLAB Hotline";
  wb.created = new Date();

  const [kpis, byLevel, byCat, topErrors, byRegion, meanRes, fcr, byOp, tickets] = await Promise.all([
    ticketKpis(),
    ticketsByLevel(),
    ticketsByCategory(),
    topErrorCodes(50),
    ticketsByRegion(),
    meanResolutionMinutesByLevel(),
    firstCallResolutionRate(),
    ticketsPerOperator(),
    db.ticket.findMany({
      include: { client: true, equipment: true, errorCode: true, createdBy: true },
      orderBy: { openedAt: "desc" },
    }),
  ]);

  // ----- Synthèse -----
  const synth = wb.addWorksheet("Synthèse");
  synth.addRow(["Indicateur", "Valeur"]);
  synth.addRow(["Total tickets", kpis.total]);
  synth.addRow(["Ouverts", kpis.open]);
  synth.addRow(["Escaladés", kpis.escalated]);
  synth.addRow(["Résolus", kpis.resolved]);
  synth.addRow(["SLA dépassés", kpis.breaching]);
  synth.addRow(["FCR (%)", fcr]);
  synth.getRow(1).font = { bold: true };
  synth.columns = [{ width: 30 }, { width: 15 }];

  const addTable = (name: string, headers: string[], rows: (string | number)[][]) => {
    const ws = wb.addWorksheet(name);
    ws.addRow(headers).font = { bold: true };
    rows.forEach((r) => ws.addRow(r));
    ws.columns = headers.map(() => ({ width: 25 }));
  };

  addTable("Par niveau", ["Niveau", "Tickets"], byLevel.map((r) => [r.level, r.count]));
  addTable(
    "Par catégorie",
    ["Catégorie", "Tickets"],
    byCat.map((r) => [CATEGORY_LABELS_FR[r.category as keyof typeof CATEGORY_LABELS_FR], r.count]),
  );
  addTable("Codes erreur", ["Code", "Description", "Tickets"], topErrors.map((r) => [r.code, r.description, r.count]));
  addTable("Par région", ["Région", "Tickets"], byRegion.map((r) => [r.region, r.count]));
  addTable("Temps moyen", ["Niveau", "Minutes"], meanRes.map((r) => [r.level, r.mean]));
  addTable("Par opérateur", ["Opérateur", "Tickets"], byOp.map((r) => [r.operator, r.count]));

  // ----- Détail tickets -----
  const det = wb.addWorksheet("Détail tickets");
  det.addRow([
    "N°", "Client", "Ville", "Région", "Modèle", "N° série", "Code erreur",
    "Priorité", "Niveau", "Statut", "Ouvert", "Résolu", "Créé par",
  ]).font = { bold: true };
  for (const t of tickets) {
    det.addRow([
      t.id, t.client.name, t.client.city, t.client.region,
      t.equipment.model, t.equipment.serialNumber,
      t.errorCode?.code ?? "",
      PRIORITY_LABELS_FR[t.priority as keyof typeof PRIORITY_LABELS_FR] ?? t.priority,
      t.currentLevel,
      STATUS_LABELS_FR[t.status as keyof typeof STATUS_LABELS_FR] ?? t.status,
      t.openedAt.toLocaleString("fr-FR"),
      t.resolvedAt ? t.resolvedAt.toLocaleString("fr-FR") : "",
      t.createdBy.name,
    ]);
  }
  det.columns.forEach((col) => (col.width = 18));

  const buf = await wb.xlsx.writeBuffer();
  return new Response(buf, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename=ISOLAB-rapport-${new Date().toISOString().slice(0, 10)}.xlsx`,
    },
  });
}
