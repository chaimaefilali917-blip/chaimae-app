"use client";
import { useState, useTransition } from "react";
import { escalateTicket } from "../actions";

export default function EscalateButton({
  ticketId, currentLevel,
}: { ticketId: number; currentLevel: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [pending, start] = useTransition();
  const next = currentLevel === "N1" ? "N2" : currentLevel === "N2" ? "N3" : null;

  if (!next) {
    return <p className="text-xs text-slate-400">Niveau N3 — escalade max atteinte.</p>;
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="w-full bg-orange-600 hover:bg-orange-700 text-white py-2 rounded-lg font-medium"
      >
        Escalader vers {next}
      </button>
      {open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-md w-full">
            <h3 className="font-semibold text-lg mb-3">Escalade {currentLevel} → {next}</h3>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Motif de l'escalade..."
              rows={4}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 mb-3"
            />
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setOpen(false)}
                className="px-4 py-2 rounded-lg border border-slate-300"
              >
                Annuler
              </button>
              <button
                disabled={pending || !reason.trim()}
                onClick={() => {
                  start(async () => {
                    await escalateTicket(ticketId, reason);
                    setOpen(false);
                    setReason("");
                  });
                }}
                className="px-4 py-2 rounded-lg bg-orange-600 hover:bg-orange-700 text-white disabled:opacity-50"
              >
                {pending ? "Escalade..." : "Confirmer"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
