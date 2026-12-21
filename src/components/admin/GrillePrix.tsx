"use client";

import { useEffect, useState } from "react";
import { SUCRE } from "@/lib/contenu";
import type { PrixGateau, PrixOption } from "@/lib/devis";
import { boutonPlein } from "@/components/ui";
import { apiAdmin } from "./api";

type Ligne<T> = { [K in keyof T]: T[K] | string };
const UNITES = ["par gâteau", "par part", "par km"];
const champ = "w-full rounded-lg border border-sable bg-white px-2.5 py-2 text-sm";

export function GrillePrix() {
  const [gateaux, setGateaux] = useState<Ligne<PrixGateau>[] | null>(null);
  const [options, setOptions] = useState<Ligne<PrixOption>[]>([]);
  const [message, setMessage] = useState("");
  const [modifie, setModifie] = useState(false);
  const [envoi, setEnvoi] = useState(false);

  useEffect(() => {
    apiAdmin<{ gateaux: PrixGateau[]; options: PrixOption[] }>("/api/admin/prix")
      .then((j) => {
        setGateaux(j.gateaux);
        setOptions(j.options);
      })
      .catch((e) => {
        setGateaux([]);
        setMessage(e.message);
      });
  }, []);

  async function enregistrer() {
    setEnvoi(true);
    setMessage("");
    try {
      const j = await apiAdmin<{ gateaux: number; options: number }>("/api/admin/prix", {
        method: "PUT",
        body: JSON.stringify({ gateaux, options }),
      });
      setModifie(false);
      setMessage(`Grille enregistrée : ${j.gateaux} tarif(s) de gâteaux, ${j.options} option(s). Les lignes incomplètes ont été ignorées.`);
    } catch (e) {
      setMessage((e as Error).message);
    }
    setEnvoi(false);
  }

  if (!gateaux) return <div className="h-60 animate-pulse rounded-2xl bg-creme" />;

  const majG = (i: number, v: Partial<Ligne<PrixGateau>>) => {
    setGateaux(gateaux.map((x, j) => (j === i ? { ...x, ...v } : x)));
    setModifie(true);
  };
  const majO = (i: number, v: Partial<Ligne<PrixOption>>) => {
    setOptions(options.map((x, j) => (j === i ? { ...x, ...v } : x)));
    setModifie(true);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl text-encre">Grille de prix</h1>
        <p className="mt-1 text-sm text-doux">
          Ces prix servent à pré-remplir les devis. Si aucun tarif ne correspond, la ligne du devis reste vide et vous la complétez vous-même.
        </p>
      </div>

      <section className="rounded-2xl border border-sable bg-white p-4 sm:p-5">
        <h2 className="font-serif text-2xl text-encre">Gâteaux</h2>
        <div className="mt-3 hidden grid-cols-[1.4fr_0.6fr_0.6fr_0.7fr_1.2fr_auto] gap-2 text-xs uppercase tracking-wider text-doux sm:grid">
          <span>Type</span><span>Parts min</span><span>Parts max</span><span>Prix €</span><span>Remarque</span><span />
        </div>
        <div className="mt-2 space-y-3 sm:space-y-2">
          {gateaux.map((g, i) => (
            <div key={i} className="grid grid-cols-3 gap-2 rounded-xl bg-creme p-2 sm:grid-cols-[1.4fr_0.6fr_0.6fr_0.7fr_1.2fr_auto] sm:bg-transparent sm:p-0">
              <select aria-label="Type" value={String(g.type)} onChange={(e) => majG(i, { type: e.target.value })} className={`${champ} col-span-3 sm:col-span-1`}>
                {SUCRE.typesGateau.map((t) => <option key={t.id} value={t.id}>{t.nom}</option>)}
              </select>
              <input aria-label="Parts minimum" inputMode="numeric" value={String(g.parts_min)} onChange={(e) => majG(i, { parts_min: e.target.value })} className={champ} />
              <input aria-label="Parts maximum" inputMode="numeric" value={String(g.parts_max)} onChange={(e) => majG(i, { parts_max: e.target.value })} className={champ} />
              <input aria-label="Prix en euros" inputMode="decimal" value={String(g.prix)} onChange={(e) => majG(i, { prix: e.target.value })} className={champ} />
              <input aria-label="Remarque" value={String(g.remarque ?? "")} onChange={(e) => majG(i, { remarque: e.target.value })} className={`${champ} col-span-2 sm:col-span-1`} />
              <button type="button" onClick={() => { setGateaux(gateaux.filter((_, j) => j !== i)); setModifie(true); }} className="text-sm text-doux hover:text-rose" aria-label="Supprimer ce tarif">Supprimer</button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => { setGateaux([...gateaux, { type: SUCRE.typesGateau[0].id, parts_min: "", parts_max: "", prix: "", remarque: "" }]); setModifie(true); }}
          className="mt-3 rounded-full border border-sable px-4 py-2 text-sm text-taupe"
        >
          + Ajouter un tarif
        </button>
      </section>

      <section className="rounded-2xl border border-sable bg-white p-4 sm:p-5">
        <h2 className="font-serif text-2xl text-encre">Options et suppléments</h2>
        <p className="text-xs text-doux">Ex. : livraison, topper personnalisé, fleurs fraîches, étage supplémentaire…</p>
        <div className="mt-3 space-y-3 sm:space-y-2">
          {options.map((o, i) => (
            <div key={i} className="grid grid-cols-2 gap-2 rounded-xl bg-creme p-2 sm:grid-cols-[1.6fr_0.6fr_0.8fr_1.2fr_auto] sm:bg-transparent sm:p-0">
              <input aria-label="Option" placeholder="Option" value={String(o.libelle)} onChange={(e) => majO(i, { libelle: e.target.value })} className={`${champ} col-span-2 sm:col-span-1`} />
              <input aria-label="Prix en euros" placeholder="Prix €" inputMode="decimal" value={String(o.prix)} onChange={(e) => majO(i, { prix: e.target.value })} className={champ} />
              <select aria-label="Unité" value={String(o.unite)} onChange={(e) => majO(i, { unite: e.target.value })} className={champ}>
                {UNITES.map((u) => <option key={u}>{u}</option>)}
              </select>
              <input aria-label="Remarque" placeholder="Remarque" value={String(o.remarque ?? "")} onChange={(e) => majO(i, { remarque: e.target.value })} className={champ} />
              <button type="button" onClick={() => { setOptions(options.filter((_, j) => j !== i)); setModifie(true); }} className="text-sm text-doux hover:text-rose" aria-label="Supprimer cette option">Supprimer</button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => { setOptions([...options, { libelle: "", prix: "", unite: "par gâteau", remarque: "" }]); setModifie(true); }}
          className="mt-3 rounded-full border border-sable px-4 py-2 text-sm text-taupe"
        >
          + Ajouter une option
        </button>
      </section>

      {message && <p className="text-sm text-taupe" role="status">{message}</p>}
      <div className="sticky bottom-20 flex justify-end sm:bottom-4">
        <button type="button" onClick={enregistrer} disabled={!modifie || envoi} className={`${boutonPlein} shadow-lg`}>
          {envoi ? "Enregistrement…" : modifie ? "Enregistrer la grille" : "Grille à jour"}
        </button>
      </div>
    </div>
  );
}
