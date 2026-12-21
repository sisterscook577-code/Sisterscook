"use client";

import { useState } from "react";

/** Bouton « Annuler ma demande », avec confirmation. */
export function DemandeAnnulable({ id, onAnnulee }: { id: string; onAnnulee: () => void }) {
  const [confirmer, setConfirmer] = useState(false);
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState("");

  async function annuler() {
    setEnCours(true);
    setErreur("");
    try {
      const res = await fetch(`/api/compte/commandes/${id}/annuler`, { method: "POST" });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.message || "L'annulation n'a pas abouti.");
      onAnnulee();
    } catch (e) {
      setErreur(e instanceof Error ? e.message : "L'annulation n'a pas abouti.");
      setEnCours(false);
    }
  }

  return (
    <div className="w-full text-sm">
      {!confirmer ? (
        <button type="button" onClick={() => setConfirmer(true)} className="py-2 text-doux underline hover:text-encre">
          Annuler ma demande
        </button>
      ) : (
        <div className="rounded-xl border border-sable p-3">
          <p className="text-encre">Annuler cette demande de devis ? Il faudra en refaire une pour revenir en arrière.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => setConfirmer(false)} disabled={enCours} className="rounded-full border border-sable px-4 py-2.5 text-taupe">
              Garder ma demande
            </button>
            <button type="button" onClick={annuler} disabled={enCours} className="rounded-full bg-taupe px-4 py-2.5 text-ivoire">
              {enCours ? "Annulation…" : "Oui, annuler"}
            </button>
          </div>
        </div>
      )}
      {erreur && <p className="mt-2 text-rose" role="alert">{erreur}</p>}
    </div>
  );
}
