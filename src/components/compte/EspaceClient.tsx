"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { STATUTS, dateCourte } from "@/components/admin/api";
import { boutonContour, boutonPlein } from "@/components/ui";
import { formatPrix } from "@/lib/contenu";
import { FormulaireCompte } from "./FormulaireCompte";
import { useCompte } from "./useCompte";

type Cmd = {
  id: string;
  cree_le: string;
  type: "sucre" | "sale";
  statut: string;
  date_evenement: string;
  total_estime: number | null;
  devis: { total: number; statut: string } | null;
};

export function EspaceClient() {
  const { pret, actifs, utilisateur, recharger } = useCompte();
  const router = useRouter();
  const retour = useSearchParams().get("retour");
  const [commandes, setCommandes] = useState<Cmd[] | null>(null);

  useEffect(() => {
    if (!utilisateur) return;
    fetch("/api/compte/commandes", { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => setCommandes(j.commandes ?? []))
      .catch(() => setCommandes([]));
  }, [utilisateur]);

  if (!pret) return <div className="h-72 animate-pulse rounded-[1.75rem] bg-creme" />;
  if (!actifs) {
    return (
      <p className="rounded-2xl bg-creme p-6 text-center text-taupe">
        Les comptes clients ne sont pas encore ouverts. Vous pouvez déjà préparer votre commande.
      </p>
    );
  }
  if (!utilisateur) {
    return (
      <div className="mx-auto max-w-md">
        <p className="mb-6 text-center text-doux">Un compte vous permet de passer commande et de suivre vos demandes.</p>
        <FormulaireCompte
          onConnecte={async () => {
            const u = await recharger();
            if (u && retour?.startsWith("/")) router.push(retour);
            else if (u?.admin) router.push("/admin");
            return u;
          }}
        />
      </div>
    );
  }

  async function deconnecter() {
    await fetch("/api/compte/deconnexion", { method: "POST" });
    await recharger();
  }

  return (
    <div className="space-y-6">
      <section className="rounded-[1.75rem] border border-sable bg-white p-6">
        <p className="font-serif text-2xl text-encre">{utilisateur.nom || "Bonjour"}</p>
        <p className="mt-1 text-doux">{utilisateur.email}{utilisateur.telephone ? ` · ${utilisateur.telephone}` : ""}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/sucre/personnaliser" className={boutonPlein}>Commander un gâteau</Link>
          <Link href="/sale" className={boutonContour}>Commander du salé</Link>
          {utilisateur.admin && <Link href="/admin" className={boutonContour}>Espace admin</Link>}
        </div>
      </section>

      <section className="rounded-[1.75rem] border border-sable bg-white p-6">
        <h2 className="font-serif text-2xl text-encre">Mes commandes</h2>
        {commandes === null ? (
          <div className="mt-4 h-24 animate-pulse rounded-xl bg-creme" />
        ) : commandes.length === 0 ? (
          <p className="mt-3 text-doux">Aucune commande pour le moment.</p>
        ) : (
          <ul className="mt-3 divide-y divide-sable">
            {commandes.map((c) => {
              const montant = c.devis?.statut === "envoye" ? c.devis.total : c.total_estime;
              return (
                <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div>
                    <p className="text-encre">{c.type === "sucre" ? "Gâteau personnalisé" : "Traiteur salé"}</p>
                    <p className="text-sm text-doux">Pour le {dateCourte(c.date_evenement)}{montant != null ? ` · ${formatPrix(Number(montant))}` : ""}</p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs ${STATUTS[c.statut]?.classe ?? ""}`}>
                    {c.statut === "nouvelle" ? "Reçue" : STATUTS[c.statut]?.label ?? c.statut}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
        <p className="mt-4 text-xs text-doux">Aucun paiement en ligne : l&apos;acompte de 50 % se règle directement avec nous après validation.</p>
      </section>

      <button type="button" onClick={deconnecter} className={boutonContour}>Se déconnecter</button>
    </div>
  );
}
