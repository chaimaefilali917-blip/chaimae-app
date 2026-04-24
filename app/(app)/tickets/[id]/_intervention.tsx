"use client";
import { addIntervention } from "../actions";

export default function InterventionForm({ ticketId }: { ticketId: number }) {
  return (
    <form action={addIntervention} className="space-y-2 border-t border-slate-100 pt-3">
      <input type="hidden" name="ticketId" value={ticketId} />
      <p className="text-xs uppercase text-slate-500">Nouvelle intervention</p>
      <select name="type" className="w-full text-sm rounded border border-slate-300 px-2 py-1">
        <option value="REMOTE">À distance</option>
        <option value="ONSITE">Sur site</option>
        <option value="PREVENTIVE">Préventive</option>
        <option value="FIRMWARE">Firmware</option>
      </select>
      <textarea
        name="actions"
        rows={2}
        placeholder="Actions effectuées..."
        className="w-full text-sm rounded border border-slate-300 px-2 py-1"
        required
      />
      <input
        name="partsUsed"
        placeholder="Pièces utilisées (optionnel)"
        className="w-full text-sm rounded border border-slate-300 px-2 py-1"
      />
      <button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-sm py-1.5 rounded">
        Enregistrer
      </button>
    </form>
  );
}
