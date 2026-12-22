"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { boutonPlein } from "@/components/ui";
import { champBase } from "@/components/formulaire/champs";

export function FormulaireConnexion() {
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);

  async function valider(e: FormEvent) {
    e.preventDefault();
    setEnvoi(true);
    setErreur("");
    try {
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
    } catch (err) {
      setErreur((err as Error).message);
    }
    setEnvoi(false);
  }

  return (
    <form onSubmit={valider} className="space-y-5 rounded-[2rem] border border-sable bg-white p-6 text-center">
      <Image src="/logo.jpg" alt="Sisterscook" width={96} height={96} className="mx-auto size-24 rounded-full" priority />
      <h1 className="font-serif text-3xl text-encre">Espace admin</h1>
      <div className="text-left">
        <label htmlFor="email" className="mb-1.5 block text-sm text-taupe">E-mail</label>
        <input id="email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className={`${champBase} border-sable`} />
      </div>
      <div className="text-left">
        <label htmlFor="mdp" className="mb-1.5 block text-sm text-taupe">Mot de passe</label>
        <input id="mdp" type="password" autoComplete="current-password" required value={motDePasse} onChange={(e) => setMotDePasse(e.target.value)} className={`${champBase} border-sable`} />
      </div>
      {erreur && <p role="alert" className="text-sm text-rose">{erreur}</p>}
      <button type="submit" disabled={envoi} className={`${boutonPlein} w-full`}>
        {envoi ? "Un instant…" : "Se connecter"}
      </button>
      <p className="text-sm text-doux">
        Pas encore de compte ?{" "}
        <Link href="/compte" className="underline underline-offset-4">Créer un compte</Link>
      </p>
    </form>
  );
}
