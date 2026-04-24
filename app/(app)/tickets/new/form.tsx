"use client";
import { useState, useMemo } from "react";
import { createTicket } from "../actions";

type Client = { id: string; name: string; city: string; phone: string };
type Equip = { id: string; serialNumber: string; model: string; clientId: string; clientName: string };
type ErrCode = {
  id: string; code: string; model: string; description: string; severity: string;
  remoteActions: string; suspectedParts: string; diagnosticTests: string; resolutionHint: string;
};

export default function NewTicketForm({
  clients, equipment, errorCodes,
}: { clients: Client[]; equipment: Equip[]; errorCodes: ErrCode[] }) {
  const [clientId, setClientId] = useState("");
  const [equipmentId, setEquipmentId] = useState("");
  const [errorCodeId, setErrorCodeId] = useState("");
  const [priority, setPriority] = useState("MEDIUM");
  const [freeText, setFreeText] = useState("");

  const filteredEquip = useMemo(
    () => (clientId ? equipment.filter((e) => e.clientId === clientId) : equipment),
    [clientId, equipment],
  );
  const selectedEquip = equipment.find((e) => e.id === equipmentId);
  const filteredCodes = useMemo(
    () => (selectedEquip ? errorCodes.filter((c) => c.model === selectedEquip.model) : errorCodes),
    [selectedEquip, errorCodes],
  );
  const selectedCode = errorCodes.find((c) => c.id === errorCodeId);

  return (
    <form action={createTicket} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-4 bg-white rounded-xl shadow-sm p-6">
        <h2 className="font-semibold text-lg">Détails de l&apos;appel</h2>

        <div>
          <label className="block text-sm font-medium mb-1">Client (laboratoire)</label>
          <select
            name="clientId"
            value={clientId}
            onChange={(e) => { setClientId(e.target.value); setEquipmentId(""); setErrorCodeId(""); }}
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
            required
          >
            <option value="">— Sélectionner —</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>{c.name} — {c.city}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Équipement (n° de série)</label>
          <select
            name="equipmentId"
            value={equipmentId}
            onChange={(e) => { setEquipmentId(e.target.value); setErrorCodeId(""); }}
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
            required
          >
            <option value="">— Sélectionner —</option>
            {filteredEquip.map((e) => (
              <option key={e.id} value={e.id}>{e.model} — {e.serialNumber} ({e.clientName})</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Code erreur</label>
          <select
            name="errorCodeId"
            value={errorCodeId}
            onChange={(e) => setErrorCodeId(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
          >
            <option value="">— Aucun / Code inconnu —</option>
            {filteredCodes.map((c) => (
              <option key={c.id} value={c.id}>{c.code} — {c.description}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Priorité</label>
          <select
            name="priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
          >
            <option value="LOW">Basse</option>
            <option value="MEDIUM">Moyenne</option>
            <option value="HIGH">Haute</option>
            <option value="CRITICAL">Critique</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Description de l&apos;incident</label>
          <textarea
            name="freeText"
            value={freeText}
            onChange={(e) => setFreeText(e.target.value)}
            rows={4}
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
            placeholder="Symptômes décrits par le client..."
            required
          />
        </div>

        <button
          type="submit"
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg font-medium"
        >
          Créer le ticket
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="font-semibold text-lg mb-3">Indications de maintenance</h2>
        {!selectedCode && (
          <p className="text-sm text-slate-400">
            Sélectionnez un code erreur pour afficher les actions recommandées.
          </p>
        )}
        {selectedCode && (
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-2">
              <span className="font-mono font-bold text-blue-700">{selectedCode.code}</span>
              <SeverityBadge level={selectedCode.severity} />
            </div>
            <p className="text-slate-700">{selectedCode.description}</p>
            <div>
              <p className="font-medium text-slate-600 mb-1">Actions à distance :</p>
              <ul className="list-disc list-inside text-slate-700 space-y-0.5">
                {selectedCode.remoteActions.split("\n").filter(Boolean).map((a, i) => (
                  <li key={i}>{a}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-medium text-slate-600 mb-1">Pièces suspectées :</p>
              <p className="text-slate-700">{selectedCode.suspectedParts}</p>
            </div>
            <div>
              <p className="font-medium text-slate-600 mb-1">Tests de diagnostic :</p>
              <p className="text-slate-700 whitespace-pre-line">{selectedCode.diagnosticTests}</p>
            </div>
            <div className="pt-2 border-t border-slate-100">
              <p className="text-xs">
                Décision recommandée :{" "}
                <span className="font-bold">
                  {selectedCode.resolutionHint === "REMOTE" ? "Résolution à distance possible" : "Intervention terrain requise"}
                </span>
              </p>
            </div>
          </div>
        )}
      </div>
    </form>
  );
}

function SeverityBadge({ level }: { level: string }) {
  const colors: Record<string, string> = {
    LOW: "bg-emerald-100 text-emerald-800",
    MEDIUM: "bg-amber-100 text-amber-800",
    HIGH: "bg-orange-100 text-orange-800",
    CRITICAL: "bg-red-100 text-red-800",
  };
  const labels: Record<string, string> = {
    LOW: "Faible", MEDIUM: "Moyenne", HIGH: "Élevée", CRITICAL: "Critique",
  };
  return (
    <span className={`text-xs px-2 py-0.5 rounded ${colors[level] ?? ""}`}>
      {labels[level] ?? level}
    </span>
  );
}
