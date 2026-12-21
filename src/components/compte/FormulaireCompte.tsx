"use client";

import { useState, type FormEvent } from "react";
import { boutonPlein } from "@/components/ui";
import { champBase } from "@/components/formulaire/champs";
import { SITE } from "@/lib/contenu";
import type { Utilisateur } from "./useCompte";

type Mode = "connexion" | "inscription";

async function poster(url: string, corps: unknown) {
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corps) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.message || "Une erreur est survenue. Réessayez.");
  return j;
}

/**
 * Connexion / création de compte, dans un seul bloc.
 * `onConnecte` reçoit l'utilisateur une fois connecté.
 */
export function FormulaireCompte({
  onConnecte,
  modeInitial = "connexion",
  titre,
}: {
  onConnecte: () => Promise<Utilisateur | null> | void;
  modeInitial?: Mode;
  titre?: string;
}) {
  const [mode, setMode] = useState<Mode>(modeInitial);
  const [v, setV] = useState({ nom: "", email: "", telephone: "", motDePasse: "" });
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const maj = (k: keyof typeof v) => (e: { target: { value: string } }) => {
    setV((x) => ({ ...x, [k]: e.target.value }));
    setErreur("");
  };

  async function valider(ev: FormEvent) {
    ev.preventDefault();
    setEnvoi(true);
    setErreur("");
    try {
      await poster(mode === "connexion" ? "/api/compte/connexion" : "/api/compte/inscription", v);
      await onConnecte();
    } catch (e) {
      setErreur((e as Error).message);
    }
    setEnvoi(false);
  }

  const onglet = (m: Mode, libelle: string) => (
    <button
      type="button"
      onClick={() => {
        setMode(m);
        setErreur("");
          }}
      aria-pressed={mode === m}
      className={`flex-1 rounded-full px-4 py-2.5 text-sm transition-colors ${mode === m ? "bg-taupe text-ivoire" : "text-taupe hover:bg-sable/60"}`}
    >
      {libelle}
    </button>
  );

  return (
    <div className="rounded-[1.75rem] border border-sable bg-white p-5 sm:p-7">
      {titre && <p className="mb-4 text-center font-serif text-2xl text-encre">{titre}</p>}
      <div className="mb-5 flex gap-1 rounded-full bg-creme p-1">
        {onglet("connexion", "Se connecter")}
        {onglet("inscription", "Créer un compte")}
      </div>
      <form onSubmit={valider} className="space-y-4" noValidate>
        {mode === "inscription" && (
          <label className="block text-sm text-taupe">
            Nom et prénom
            <input autoComplete="name" value={v.nom} onChange={maj("nom")} className={`${champBase} mt-1.5`} required />
          </label>
        )}
        <label className="block text-sm text-taupe">
          E-mail
          <input type="email" autoComplete="email" inputMode="email" value={v.email} onChange={maj("email")} className={`${champBase} mt-1.5`} required />
        </label>
        {mode === "inscription" && (
          <label className="block text-sm text-taupe">
            Téléphone
            <input type="tel" autoComplete="tel" inputMode="tel" value={v.telephone} onChange={maj("telephone")} className={`${champBase} mt-1.5`} required />
          </label>
        )}
        <label className="block text-sm text-taupe">
          Mot de passe
          <input
            type="password"
            autoComplete={mode === "inscription" ? "new-password" : "current-password"}
            value={v.motDePasse}
            onChange={maj("motDePasse")}
            className={`${champBase} mt-1.5`}
            required
          />
          {mode === "inscription" && <span className="mt-1 block text-xs text-doux">8 caractères minimum.</span>}
        </label>
        {erreur && (
          <p className="rounded-xl bg-poudre/50 px-4 py-3 text-sm text-encre" role="alert">
            {erreur}
          </p>
        )}
        <button type="submit" disabled={envoi} className={`${boutonPlein} w-full`}>
          {envoi ? "Un instant…" : mode === "connexion" ? "Se connecter" : "Créer mon compte"}
        </button>
      </form>
      {mode === "connexion" && (
        <p className="mt-4 text-center text-sm text-doux">
          Mot de passe oublié ? Écrivez-nous sur{" "}
          <a href={SITE.instagram} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
            Instagram
          </a>
          .
        </p>
      )}
    </div>
  );
}
