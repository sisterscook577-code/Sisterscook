"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { SALE, type ProduitSale } from "@/lib/contenu";

export type LignePanier = { produit: ProduitSale; quantite: number };

type Panier = {
  lignes: LignePanier[];
  quantites: Record<string, number>;
  nombrePieces: number;
  total: number;
  totalComplet: boolean;
  definir: (id: string, quantite: number) => void;
  retirer: (id: string) => void;
  vider: () => void;
  pret: boolean;
};

const CLE = "sistercook-panier";
const PanierCtx = createContext<Panier | null>(null);
export const MINIMUM = SALE.minimumParReference;

export function PanierProvider({ children }: { children: ReactNode }) {
  const [quantites, setQuantites] = useState<Record<string, number>>({});
  const [pret, setPret] = useState(false);

  useEffect(() => {
    try {
      const brut = localStorage.getItem(CLE);
      if (brut) {
        const lu = JSON.parse(brut) as Record<string, number>;
        const valide: Record<string, number> = {};
        for (const [id, q] of Object.entries(lu)) {
          if (SALE.produits.some((p) => p.id === id) && Number.isFinite(q) && q >= MINIMUM) valide[id] = Math.floor(q);
        }
        // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture unique du stockage local
        setQuantites(valide);
      }
    } catch {}
    setPret(true);
  }, []);

  useEffect(() => {
    if (pret) localStorage.setItem(CLE, JSON.stringify(quantites));
  }, [quantites, pret]);

  const definir = useCallback((id: string, quantite: number) => {
    setQuantites((q) => {
      const n = { ...q };
      if (quantite <= 0) delete n[id];
      else n[id] = Math.max(MINIMUM, Math.min(999, Math.floor(quantite)));
      return n;
    });
  }, []);

  const retirer = useCallback((id: string) => definir(id, 0), [definir]);
  const vider = useCallback(() => setQuantites({}), []);

  const valeur = useMemo<Panier>(() => {
    const lignes = SALE.produits
      .filter((p) => quantites[p.id])
      .map((produit) => ({ produit, quantite: quantites[produit.id] }));
    const totalComplet = lignes.every((l) => typeof l.produit.prix === "number");
    const total = lignes.reduce((s, l) => s + (l.produit.prix ?? 0) * l.quantite, 0);
    const nombrePieces = lignes.reduce((s, l) => s + l.quantite, 0);
    return { lignes, quantites, nombrePieces, total, totalComplet, definir, retirer, vider, pret };
  }, [quantites, definir, retirer, vider, pret]);

  return <PanierCtx.Provider value={valeur}>{children}</PanierCtx.Provider>;
}

export function usePanier() {
  const ctx = useContext(PanierCtx);
  if (!ctx) throw new Error("usePanier doit être utilisé dans PanierProvider");
  return ctx;
}
