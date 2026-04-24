"use client";
import { useTransition } from "react";
import { updateStatus } from "../actions";

const STATUSES = [
  { value: "IN_PROGRESS", label: "En cours" },
  { value: "WAITING_INFO", label: "Attente info" },
  { value: "RESOLVED", label: "Résolu" },
  { value: "CLOSED", label: "Fermer" },
];

export default function StatusButtons({ ticketId, status }: { ticketId: number; status: string }) {
  const [pending, start] = useTransition();
  return (
    <div className="space-y-2">
      <p className="text-xs uppercase text-slate-500">Changer le statut</p>
      <div className="grid grid-cols-2 gap-2">
        {STATUSES.map((s) => (
          <button
            key={s.value}
            disabled={pending || s.value === status}
            onClick={() => start(() => updateStatus(ticketId, s.value))}
            className="text-xs px-3 py-2 rounded border border-slate-300 hover:bg-slate-50 disabled:opacity-40 disabled:bg-blue-50"
          >
            {s.label}
          </button>
        ))}
      </div>
    </div>
  );
}
