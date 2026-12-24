"use client";

import { useMemo, useState } from "react";
import { dateLongue } from "@/lib/dates";
import { useDateMinimum } from "@/lib/useDateMinimum";

const JOURS = ["lun", "mar", "mer", "jeu", "ven", "sam", "dim"];
/** Nombre de mois consultables à partir de la première date possible. */
const MOIS_VISIBLES = 12;

const deuxChiffres = (n: number) => String(n).padStart(2, "0");
/** « 2026-12 » → 24324, pour comparer et décaler des mois sans fuseau horaire. */
const numeroMois = (isoDate: string) => {
  const [a, m] = isoDate.split("-").map(Number);
  return a * 12 + m - 1;
};

/** Calendrier des dates libres : les jours trop proches ou bloqués par l'admin ne sont pas cliquables. */
export function CalendrierDates({
  id,
  valeur,
  onChange,
  bloquees,
  erreur,
}: {
  id: string;
  valeur: string;
  onChange: (isoDate: string) => void;
  bloquees: string[];
  erreur?: string;
}) {
  const min = useDateMinimum();
  const [moisChoisi, setMoisChoisi] = useState<number | null>(null);

  const premier = min ? numeroMois(min) : 0;
  const dernier = premier + MOIS_VISIBLES - 1;
  const initial = valeur && min && valeur >= min ? Math.min(numeroMois(valeur), dernier) : premier;
  const mois = moisChoisi ?? initial;

  const { titre, cases } = useMemo(() => {
    const annee = Math.floor(mois / 12);
    const m = mois % 12;
    const decalage = (new Date(annee, m, 1).getDay() + 6) % 7;
    const nbJours = new Date(annee, m + 1, 0).getDate();
    return {
      titre: new Date(annee, m, 1).toLocaleDateString("fr-FR", { month: "long", year: "numeric" }),
      cases: [
        ...Array.from({ length: decalage }, () => null),
        ...Array.from({ length: nbJours }, (_, i) => `${annee}-${deuxChiffres(m + 1)}-${deuxChiffres(i + 1)}`),
      ],
    };
  }, [mois]);

  if (!min) return <div className="h-96 animate-pulse rounded-2xl bg-creme" />;

  const fleche =
    "flex size-11 items-center justify-center rounded-full border border-sable text-xl text-taupe transition-colors hover:border-or focus-visible:outline-2 focus-visible:outline-or disabled:opacity-30 disabled:hover:border-sable";

  return (
    <div
      id={id}
      role="group"
      aria-label="Calendrier des dates disponibles"
      aria-describedby={erreur ? `${id}-erreur` : undefined}
      className={`rounded-2xl border bg-white p-3 sm:p-5 ${erreur ? "border-rose" : "border-sable"}`}
    >
      <div className="flex items-center justify-between">
        <button type="button" className={fleche} aria-label="Mois précédent" disabled={mois <= premier} onClick={() => setMoisChoisi(mois - 1)}>
          ‹
        </button>
        <p className="font-serif text-2xl text-encre first-letter:uppercase" aria-live="polite">
          {titre}
        </p>
        <button type="button" className={fleche} aria-label="Mois suivant" disabled={mois >= dernier} onClick={() => setMoisChoisi(mois + 1)}>
          ›
        </button>
      </div>
      <div className="mt-3 grid grid-cols-7 text-center text-[11px] uppercase tracking-wider text-doux" aria-hidden="true">
        {JOURS.map((j) => (
          <span key={j}>{j}</span>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {cases.map((j, i) => {
          if (!j) return <span key={`vide-${i}`} />;
          const complet = j >= min && bloquees.includes(j);
          const libre = j >= min && !complet;
          const actif = libre && j === valeur;
          return (
            <button
              key={j}
              type="button"
              disabled={!libre}
              aria-pressed={actif}
              aria-label={`${dateLongue(j)}${complet ? ", complet" : libre ? "" : ", indisponible"}`}
              onClick={() => onChange(j)}
              className={`flex h-11 items-center justify-center rounded-xl text-base transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-or sm:h-12 ${
                actif
                  ? "bg-taupe text-ivoire"
                  : libre
                    ? "bg-creme text-encre hover:bg-sable"
                    : complet
                      ? "bg-sable/50 text-doux/70 line-through"
                      : "text-doux/40"
              }`}
            >
              {Number(j.slice(8))}
            </button>
          );
        })}
      </div>
      <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-xs text-doux">
        <span>
          <span className="mr-1.5 inline-block size-3 rounded border border-sable bg-creme align-[-1px]" />
          Disponible
        </span>
        <span>
          <span className="mr-1.5 inline-block size-3 rounded bg-sable align-[-1px]" />
          Complet
        </span>
      </p>
      {valeur && (
        <p className="mt-3 border-t border-sable pt-3 text-sm text-taupe" aria-live="polite">
          Date choisie : <strong className="font-normal text-encre">{dateLongue(valeur)}</strong>
        </p>
      )}
    </div>
  );
}
