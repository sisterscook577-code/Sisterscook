"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type Utilisateur = { id: string; email: string; nom: string; telephone: string; admin: boolean };

/** État du compte du visiteur. `actifs` = les comptes sont branchés (base de données configurée). */
export function useCompte(onUtilisateur?: (u: Utilisateur) => void) {
  const rappel = useRef(onUtilisateur);
  useEffect(() => {
    rappel.current = onUtilisateur;
  });
  const [etat, setEtat] = useState<{ pret: boolean; actifs: boolean; utilisateur: Utilisateur | null }>({
    pret: false,
    actifs: false,
    utilisateur: null,
  });
  const recharger = useCallback(async () => {
    try {
      const r = await fetch("/api/compte/moi", { cache: "no-store" });
      const j = await r.json();
      setEtat({ pret: true, actifs: Boolean(j.actifs), utilisateur: j.utilisateur ?? null });
      if (j.utilisateur) rappel.current?.(j.utilisateur);
      return (j.utilisateur ?? null) as Utilisateur | null;
    } catch {
      setEtat((e) => ({ ...e, pret: true }));
      return null;
    }
  }, []);
  useEffect(() => {
    let annule = false;
    fetch("/api/compte/moi", { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => {
        if (annule) return;
        setEtat({ pret: true, actifs: Boolean(j.actifs), utilisateur: j.utilisateur ?? null });
        if (j.utilisateur) rappel.current?.(j.utilisateur);
      })
      .catch(() => !annule && setEtat((e) => ({ ...e, pret: true })));
    return () => {
      annule = true;
    };
  }, []);
  return { ...etat, recharger };
}
