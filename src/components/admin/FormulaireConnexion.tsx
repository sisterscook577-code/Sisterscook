"use client";

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { boutonContour, boutonPlein } from "@/components/ui";
import { champBase } from "@/components/formulaire/champs";

type Mode = "connexion" | "creation";

export function FormulaireConnexion() {
  const params = useSearchParams();
  const [mode, setMode] = useState<Mode>("connexion");
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [erreur, setErreur] = useState("");
  const [info, setInfo] = useState("");
  const [envoi, setEnvoi] = useState(false);

  async function valider(e: FormEvent) {
    e.preventDefault();
    setEnvoi(true);
    setErreur("");
    setInfo("");
    try {
      if (mode === "creation") {
        const res = await fetch("/api/admin/creer-compte", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });
        const j = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(j.message || "Une erreur est survenue.");
        setInfo(j.message);
      } else {
        const res = await fetch("/api/compte/connexion", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, motDePasse }),
        });
        const j = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(j.message || "Connexion impossible.");
        if (!j.admin) throw new Error("Ce compte n'a pas accès à l'espace admin.");
        const retour = params.get("retour");
        window.location.assign(retour && retour.startsWith("/admin") ? retour : "/admin");
        return;
      }
    } catch (err) {
      setErreur((err as Error).message);
    }
    setEnvoi(false);
  }

  return (
    <form onSubmit={valider} className="space-y-5 rounded-[2rem] border border-sable bg-white p-6 text-center">
      <Image src="/logo.jpg" alt="SISTERCOOK" width={96} height={96} className="mx-auto size-24 rounded-full" priority />
      <h1 className="font-serif text-3xl text-encre">{mode === "connexion" ? "Espace admin" : "Créer le compte admin"}</h1>
      {mode === "creation" && (
        <p className="text-sm text-doux">
          Entrez l&apos;adresse e-mail de l&apos;administratrice. Un e-mail lui est envoyé avec un lien pour choisir son mot de passe.
        </p>
      )}
      <div className="text-left">
        <label htmlFor="email" className="mb-1.5 block text-sm text-taupe">E-mail</label>
        <input id="email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className={`${champBase} border-sable`} />
      </div>
      {mode === "connexion" && (
        <div className="text-left">
          <label htmlFor="mdp" className="mb-1.5 block text-sm text-taupe">Mot de passe</label>
          <input id="mdp" type="password" autoComplete="current-password" required value={motDePasse} onChange={(e) => setMotDePasse(e.target.value)} className={`${champBase} border-sable`} />
        </div>
      )}
      {erreur && <p role="alert" className="text-sm text-rose">{erreur}</p>}
      {info && <p role="status" className="rounded-xl bg-creme px-4 py-3 text-sm text-taupe">{info}</p>}
      <button type="submit" disabled={envoi} className={`${boutonPlein} w-full`}>
        {envoi ? "Un instant…" : mode === "connexion" ? "Se connecter" : "Recevoir le lien"}
      </button>
      <button
        type="button"
        onClick={() => {
          setMode(mode === "connexion" ? "creation" : "connexion");
          setErreur("");
          setInfo("");
        }}
        className={`${boutonContour} w-full`}
      >
        {mode === "connexion" ? "Première fois ? Créer le compte admin" : "← J'ai déjà un compte"}
      </button>
      {mode === "connexion" && (
        <p className="text-xs text-doux">Mot de passe oublié ? Utilisez « Créer le compte admin » : vous recevrez un lien pour en choisir un nouveau.</p>
      )}
    </form>
  );
}
