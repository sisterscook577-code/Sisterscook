"use client";

import { useEffect, useState } from "react";
import { MINIMUM, usePanier } from "./PanierContext";

export function Quantite({ id, nom }: { id: string; nom: string }) {
  const { quantites, definir, retirer } = usePanier();
  const q = quantites[id] ?? 0;
  const [saisie, setSaisie] = useState(String(q));

  // eslint-disable-next-line react-hooks/set-state-in-effect -- synchronise la saisie avec le panier
  useEffect(() => setSaisie(String(q)), [q]);

  if (!q) {
    return (
      <button
        type="button"
        onClick={() => definir(id, MINIMUM)}
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-taupe/40 px-5 text-sm uppercase tracking-[0.14em] text-taupe transition-colors hover:border-taupe hover:bg-creme"
      >
        <span aria-hidden="true">+</span> Ajouter
        <span className="sr-only">{nom}</span>
      </button>
    );
  }

  const valider = () => {
    const n = parseInt(saisie, 10);
    if (!Number.isFinite(n) || n <= 0) setSaisie(String(q));
    else definir(id, n);
  };

  return (
    <div className="flex items-center gap-1 rounded-full border border-taupe bg-white p-1" role="group" aria-label={`Quantité de ${nom}`}>
      <button
        type="button"
        onClick={() => (q <= MINIMUM ? retirer(id) : definir(id, q - 1))}
        className="flex size-9 items-center justify-center rounded-full text-taupe hover:bg-creme"
        aria-label={q <= MINIMUM ? `Retirer ${nom} du panier` : `Une pièce de moins`}
      >
        {q <= MINIMUM ? (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12" />
          </svg>
        ) : (
          <span aria-hidden="true" className="text-lg leading-none">−</span>
        )}
      </button>
      <input
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        value={saisie}
        onChange={(e) => setSaisie(e.target.value.replace(/\D/g, ""))}
        onBlur={valider}
        onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), valider())}
        className="w-12 bg-transparent text-center text-base text-encre outline-none"
        aria-label={`Nombre de pièces (minimum ${MINIMUM})`}
      />
      <button
        type="button"
        onClick={() => definir(id, q + 1)}
        className="flex size-9 items-center justify-center rounded-full text-taupe hover:bg-creme"
        aria-label="Une pièce de plus"
      >
        <span aria-hidden="true" className="text-lg leading-none">+</span>
      </button>
    </div>
  );
}
