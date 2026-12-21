"use client";

import Link from "next/link";
import { formatPrix } from "@/lib/contenu";
import { usePanier } from "./PanierContext";

export function BarrePanier() {
  const { nombrePieces, total, totalComplet, lignes, pret } = usePanier();
  if (!pret || !nombrePieces) return null;
  // bottom-20 : au-dessus du badge Netlify, affiché en bas à droite.
  return (
    <div className="apparition fixed inset-x-3 bottom-20 z-30 sm:inset-x-auto sm:right-6">
      <Link
        href="/sale/commande"
        className="flex items-center justify-between gap-6 rounded-full bg-taupe py-2 pl-6 pr-2 text-ivoire shadow-[0_18px_40px_-12px_rgba(59,48,44,0.55)] transition-colors hover:bg-encre"
      >
        <span className="text-sm">
          {lignes.length} référence{lignes.length > 1 ? "s" : ""} · {nombrePieces} pièces
          {totalComplet && <strong className="ml-2 font-normal">{formatPrix(total)}</strong>}
        </span>
        <span className="rounded-full bg-ivoire px-5 py-2.5 text-xs uppercase tracking-[0.16em] text-taupe">Ma commande</span>
      </Link>
    </div>
  );
}
