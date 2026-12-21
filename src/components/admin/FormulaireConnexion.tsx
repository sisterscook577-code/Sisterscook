"use client";

import Image from "next/image";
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

  async function connecter(e: FormEvent) {
    e.preventDefault();
    setEnvoi(true);
    setErreur("");
    const res = await fetch("/api/admin/connexion", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, motDePasse }),
    });
    const j = await res.json().catch(() => ({}));
    setEnvoi(false);
    if (!res.ok) return setErreur(j.message || "Connexion impossible.");
    const retour = params.get("retour");
    window.location.href = retour && retour.startsWith("/admin") ? retour : "/admin";
  }

  return (
    <form onSubmit={connecter} className="space-y-5 rounded-[2rem] border border-sable bg-white p-6 text-center">
      <Image src="/logo.jpg" alt="SISTERCOOK" width={96} height={96} className="mx-auto size-24 rounded-full" priority />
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
        {envoi ? "Connexion…" : "Se connecter"}
      </button>
    </form>
  );
}
