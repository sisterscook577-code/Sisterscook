"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { STATUTS, apiAdmin } from "./api";

type Cmd = { id: string; nom: string; type: "sucre" | "sale"; statut: string; date_evenement: string };
type Bloquee = { jour: string; motif: string | null };

const rien = () => () => {};
const JOURS = ["lun", "mar", "mer", "jeu", "ven", "sam", "dim"];
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function Calendrier() {
  // Date du jour lue seulement dans le navigateur (jamais figée au rendu serveur).
  const aujourdhui = useSyncExternalStore(rien, () => iso(new Date()), () => "");
  const [decalage, setDecalage] = useState(0);
  const mois = useMemo(() => {
    if (!aujourdhui) return null;
    const [a, m] = aujourdhui.split("-").map(Number);
    return new Date(a, m - 1 + decalage, 1);
  }, [aujourdhui, decalage]);
  const [commandes, setCommandes] = useState<Cmd[]>([]);
  const [bloquees, setBloquees] = useState<Bloquee[]>([]);
  const [choisi, setChoisi] = useState<string | null>(null);
  const [motif, setMotif] = useState("");
  const [erreur, setErreur] = useState("");

  const cases = useMemo(() => {
    if (!mois) return [];
    const debut = new Date(mois);
    debut.setDate(1 - ((mois.getDay() + 6) % 7));
    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(debut);
      d.setDate(debut.getDate() + i);
      return d;
    });
  }, [mois]);

  const charger = useCallback(() => {
    if (!cases.length) return;
    const du = iso(cases[0]);
    const au = iso(cases[41]);
    Promise.all([
      apiAdmin<{ commandes: Cmd[] }>(`/api/admin/commandes?du=${du}&au=${au}`),
      apiAdmin<{ dates: Bloquee[] }>("/api/admin/dates-bloquees"),
    ])
      .then(([c, b]) => {
        setCommandes(c.commandes.filter((x) => x.statut !== "annulee"));
        setBloquees(b.dates);
      })
      .catch((e) => setErreur(e.message));
  }, [cases]);
  useEffect(charger, [charger]);

  const bloqueeDu = (j: string) => bloquees.find((b) => b.jour === j);
  const commandesDu = (j: string) => commandes.filter((c) => c.date_evenement === j);

  async function basculer(j: string) {
    setErreur("");
    try {
      if (bloqueeDu(j)) await apiAdmin(`/api/admin/dates-bloquees?jour=${j}`, { method: "DELETE" });
      else await apiAdmin("/api/admin/dates-bloquees", { method: "POST", body: JSON.stringify({ jour: j, motif }) });
      setMotif("");
      charger();
    } catch (e) {
      setErreur((e as Error).message);
    }
  }

  if (!mois) return <div className="h-96 animate-pulse rounded-2xl bg-creme" />;
  const titreMois = mois.toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
  const changerMois = (n: number) => {
    setDecalage((x) => x + n);
    setChoisi(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-serif text-4xl capitalize text-encre">{titreMois}</h1>
        <div className="flex gap-2">
          <button type="button" onClick={() => changerMois(-1)} aria-label="Mois précédent" className="size-11 rounded-full border border-sable bg-white">‹</button>
          <button type="button" onClick={() => changerMois(1)} aria-label="Mois suivant" className="size-11 rounded-full border border-sable bg-white">›</button>
        </div>
      </div>
      <p className="text-sm text-doux">Touchez un jour pour voir ses commandes ou le bloquer. Un jour bloqué ne peut plus être choisi sur le site.</p>
      {erreur && <p className="rounded-xl bg-poudre/50 p-3 text-sm" role="alert">{erreur}</p>}

      <div className="grid grid-cols-7 gap-1 text-center text-xs uppercase tracking-wider text-doux">
        {JOURS.map((j) => <div key={j}>{j}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cases.map((d) => {
          const j = iso(d);
          const dansMois = d.getMonth() === mois.getMonth();
          const b = bloqueeDu(j);
          const cs = commandesDu(j);
          return (
            <button
              key={j}
              type="button"
              onClick={() => setChoisi(j)}
              className={`flex min-h-16 flex-col items-start rounded-lg border p-1.5 text-left text-sm sm:min-h-24 ${
                choisi === j ? "border-taupe ring-1 ring-taupe" : "border-sable"
              } ${b ? "bg-[repeating-linear-gradient(135deg,#ece2d6_0_6px,#f7f1ea_6px_12px)]" : "bg-white"} ${dansMois ? "" : "opacity-40"}`}
            >
              <span className={j === aujourdhui ? "rounded-full bg-taupe px-1.5 text-ivoire" : "text-encre"}>{d.getDate()}</span>
              <span className="mt-auto flex flex-wrap gap-0.5">
                {cs.slice(0, 4).map((c) => (
                  <span key={c.id} className={`size-2 rounded-full ${c.type === "sucre" ? "bg-rose" : "bg-or"}`} />
                ))}
              </span>
              {cs.length > 0 && <span className="hidden truncate text-[11px] text-taupe sm:block">{cs.length} commande{cs.length > 1 ? "s" : ""}</span>}
            </button>
          );
        })}
      </div>
      <p className="flex flex-wrap gap-4 text-xs text-doux">
        <span><span className="mr-1 inline-block size-2 rounded-full bg-rose" />Gâteau</span>
        <span><span className="mr-1 inline-block size-2 rounded-full bg-or" />Salé</span>
        <span><span className="mr-1 inline-block size-3 rounded bg-[repeating-linear-gradient(135deg,#ece2d6_0_3px,#f7f1ea_3px_6px)] align-middle" />Jour bloqué</span>
      </p>

      {choisi && (
        <section className="rounded-2xl border border-sable bg-white p-5">
          <h2 className="font-serif text-2xl capitalize text-encre">
            {new Date(choisi + "T12:00:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}
          </h2>
          {commandesDu(choisi).length === 0 ? (
            <p className="mt-2 text-sm text-doux">Aucune commande ce jour-là.</p>
          ) : (
            <ul className="mt-3 divide-y divide-sable">
              {commandesDu(choisi).map((c) => (
                <li key={c.id}>
                  <Link href={`/admin/commande?id=${c.id}`} className="flex items-center justify-between gap-3 py-2 hover:text-or-fonce">
                    <span>{c.nom} · {c.type === "sucre" ? "Gâteau" : "Salé"}</span>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs ${STATUTS[c.statut]?.classe ?? ""}`}>{STATUTS[c.statut]?.label ?? c.statut}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4 border-t border-sable pt-4">
            {bloqueeDu(choisi) ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-taupe">Jour bloqué{bloqueeDu(choisi)?.motif ? ` : ${bloqueeDu(choisi)?.motif}` : ""}</p>
                <button type="button" onClick={() => basculer(choisi)} className="rounded-full border border-taupe px-4 py-2 text-sm">Débloquer ce jour</button>
              </div>
            ) : (
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  value={motif}
                  onChange={(e) => setMotif(e.target.value)}
                  placeholder="Motif (facultatif), ex. complet, congés"
                  aria-label="Motif du blocage"
                  className="flex-1 rounded-full border border-sable px-4 py-2"
                />
                <button type="button" onClick={() => basculer(choisi)} className="rounded-full bg-taupe px-5 py-2 text-sm text-ivoire">Bloquer ce jour</button>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
