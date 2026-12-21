"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatPrix } from "@/lib/contenu";
import { STATUTS, apiAdmin, dateCourte, joursAvant } from "./api";

type Ligne = {
  id: string;
  cree_le: string;
  type: "sucre" | "sale";
  statut: string;
  date_evenement: string;
  nom: string;
  telephone: string;
  total_estime: number | null;
  parts: number | null;
  devis: { total: number; statut: string } | { total: number; statut: string }[] | null;
};

const FILTRES = [
  { id: "a-venir", label: "À venir" },
  { id: "nouvelle", label: "Nouvelles" },
  { id: "devis_envoye", label: "Devis envoyés" },
  { id: "confirmee", label: "Confirmées" },
  { id: "toutes", label: "Toutes" },
];

export function ListeCommandes() {
  const [filtre, setFiltre] = useState("a-venir");
  const [lignes, setLignes] = useState<Ligne[] | null>(null);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    const p = new URLSearchParams();
    if (filtre === "a-venir") {
      const d = new Date();
      d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
      p.set("du", d.toISOString().slice(0, 10));
    } else if (filtre !== "toutes") p.set("statut", filtre);
    apiAdmin<{ commandes: Ligne[] }>(`/api/admin/commandes?${p}`)
      .then((j) => {
        setLignes(j.commandes);
        setErreur("");
      })
      .catch((e) => setErreur(e.message));
  }, [filtre]);

  const visibles = (lignes ?? []).filter((l) => filtre !== "a-venir" || !["annulee", "terminee"].includes(l.statut));

  return (
    <>
      <h1 className="font-serif text-4xl text-encre">Commandes</h1>
      <div className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label="Filtrer">
        {FILTRES.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={filtre === f.id}
            onClick={() => {
              setLignes(null);
              setFiltre(f.id);
            }}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm ${filtre === f.id ? "border-taupe bg-taupe text-ivoire" : "border-sable bg-white text-taupe"}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {erreur && <p className="mt-6 rounded-2xl bg-poudre/50 p-4 text-sm text-encre" role="alert">{erreur}</p>}
      {!lignes && !erreur && <div className="mt-6 h-40 animate-pulse rounded-2xl bg-creme" />}
      {lignes && visibles.length === 0 && (
        <p className="mt-6 rounded-2xl bg-creme p-8 text-center text-doux">Aucune commande ici pour le moment.</p>
      )}

      <ul className="mt-6 space-y-3">
        {visibles.map((c) => {
          const devis = Array.isArray(c.devis) ? c.devis[0] : c.devis;
          const j = joursAvant(c.date_evenement);
          return (
            <li key={c.id}>
              <Link href={`/admin/commande?id=${c.id}`} className="flex items-center gap-4 rounded-2xl border border-sable bg-white p-4 transition-colors hover:border-or">
                <div className="w-16 shrink-0 text-center">
                  <p className="font-serif text-2xl leading-none text-encre">{new Date(c.date_evenement + "T12:00:00").getDate()}</p>
                  <p className="text-xs uppercase text-doux">{new Date(c.date_evenement + "T12:00:00").toLocaleDateString("fr-FR", { month: "short" })}</p>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-encre">
                    <span className="mr-2">{c.type === "sucre" ? "🎂" : "🥐"}</span>
                    {c.nom}
                  </p>
                  <p className="text-sm text-doux">
                    {c.type === "sucre" ? `Gâteau${c.parts ? ` · ${c.parts} parts` : ""}` : "Salé"}
                    {c.total_estime != null && ` · ${formatPrix(Number(c.total_estime))}`}
                    {devis && ` · devis ${formatPrix(Number(devis.total))}`}
                  </p>
                  <p className={`text-xs ${j <= 3 && j >= 0 ? "text-rose" : "text-doux"}`}>
                    {dateCourte(c.date_evenement)} · {j === 0 ? "aujourd'hui" : j > 0 ? `dans ${j} j` : `il y a ${-j} j`}
                  </p>
                </div>
                <span className={`shrink-0 rounded-full px-3 py-1 text-xs ${STATUTS[c.statut]?.classe}`}>{STATUTS[c.statut]?.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
