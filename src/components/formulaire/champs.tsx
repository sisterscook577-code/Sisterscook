"use client";

export { EMAIL_RE, TEL_RE } from "@/lib/demandeGateau";

import type { ReactNode } from "react";

export const champBase =
  "w-full rounded-2xl border bg-white px-4 py-3.5 text-base font-light text-encre outline-none transition-colors placeholder:text-doux/60 focus:border-or focus:ring-2 focus:ring-or/20";

export function Champ({
  id,
  label,
  requis = false,
  aide,
  erreur,
  children,
}: {
  id: string;
  label: string;
  requis?: boolean;
  aide?: string;
  erreur?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-normal text-taupe">
        {label}
        {requis ? <span className="text-rose"> *</span> : <span className="text-doux"> (facultatif)</span>}
      </label>
      {children}
      {aide && !erreur && <p className="mt-1.5 text-xs text-doux">{aide}</p>}
      {erreur && (
        <p id={`${id}-erreur`} className="mt-1.5 text-sm text-rose" role="alert">
          {erreur}
        </p>
      )}
    </div>
  );
}

export function classeChamp(erreur?: string) {
  return `${champBase} ${erreur ? "border-rose" : "border-sable"}`;
}

/** Groupe de choix présenté sous forme de pastilles (radio ou cases). */
export function Choix<T extends string | number>({
  legende,
  requis = false,
  options,
  valeur,
  onChange,
  multiple = false,
  erreur,
  colonnes = "grid-cols-2 sm:grid-cols-3",
  rendu,
}: {
  legende: string;
  requis?: boolean;
  options: { valeur: T; label: string }[];
  valeur: T | T[] | null;
  onChange: (v: T) => void;
  multiple?: boolean;
  erreur?: string;
  colonnes?: string;
  rendu?: (o: { valeur: T; label: string }, actif: boolean) => ReactNode;
}) {
  const estActif = (v: T) => (Array.isArray(valeur) ? valeur.includes(v) : valeur === v);
  return (
    <fieldset>
      <legend className="mb-3 text-sm font-normal text-taupe">
        {legende}
        {requis && <span className="text-rose"> *</span>}
        {multiple && <span className="text-doux"> (plusieurs choix possibles)</span>}
      </legend>
      <div className={`grid gap-2.5 ${colonnes}`}>
        {options.map((o) => {
          const actif = estActif(o.valeur);
          return (
            <button
              key={String(o.valeur)}
              type="button"
              role={multiple ? "checkbox" : "radio"}
              aria-checked={actif}
              onClick={() => onChange(o.valeur)}
              className={`min-h-12 rounded-2xl border px-4 py-3 text-left text-[15px] transition-colors focus-visible:outline-2 focus-visible:outline-or ${
                actif ? "border-taupe bg-taupe text-ivoire" : "border-sable bg-white text-encre hover:border-or"
              }`}
            >
              {rendu ? rendu(o, actif) : o.label}
            </button>
          );
        })}
      </div>
      {erreur && (
        <p className="mt-2 text-sm text-rose" role="alert">
          {erreur}
        </p>
      )}
    </fieldset>
  );
}

export function AvisEnvoiInactif({ className = "" }: { className?: string }) {
  return (
    <div className={`rounded-2xl border border-or/40 bg-creme px-5 py-4 text-sm text-taupe ${className}`} role="note">
      <strong className="font-normal text-encre">L&apos;envoi en ligne n&apos;est pas encore activé.</strong> Vous pouvez
      préparer votre demande ici, puis la copier et nous l&apos;envoyer sur Instagram ou par message.
    </div>
  );
}



