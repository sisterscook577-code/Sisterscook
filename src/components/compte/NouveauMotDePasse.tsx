"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { boutonPlein } from "@/components/ui";
import { champBase } from "@/components/formulaire/champs";

/** Page ouverte depuis le lien reçu par e-mail (création du compte admin ou mot de passe oublié). */
export function NouveauMotDePasse() {
  const [etat, setEtat] = useState<"verif" | "pret" | "expire" | "ok">("verif");
  const [mdp, setMdp] = useState("");
  const [erreur, setErreur] = useState("");
  const [admin, setAdmin] = useState(false);

  useEffect(() => {
    const p = new URLSearchParams(window.location.hash.slice(1));
    const access_token = p.get("access_token");
    const refresh_token = p.get("refresh_token");
    history.replaceState(null, "", window.location.pathname);
    const ouvrir = access_token
      ? fetch("/api/compte/session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ access_token, refresh_token }),
        }).then((r) => r.ok)
      : fetch("/api/compte/moi").then((r) => r.json()).then((j) => Boolean(j.utilisateur));
    ouvrir.then((ok) => setEtat(ok ? "pret" : "expire")).catch(() => setEtat("expire"));
  }, []);

  async function valider(e: FormEvent) {
    e.preventDefault();
    setErreur("");
    const r = await fetch("/api/compte/mot-de-passe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ motDePasse: mdp }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return setErreur(j.message || "Une erreur est survenue.");
    setAdmin(Boolean(j.admin));
    setEtat("ok");
  }

  if (etat === "verif") return <div className="h-48 animate-pulse rounded-[1.75rem] bg-creme" />;
  if (etat === "expire") {
    return (
      <p className="rounded-2xl bg-poudre/50 p-6 text-center text-encre" role="alert">
        Ce lien a expiré ou a déjà servi. Demandez-en un nouveau depuis <Link href="/compte" className="underline">Mon compte</Link> (mot de passe oublié).
      </p>
    );
  }
  if (etat === "ok") {
    return (
      <div className="rounded-[1.75rem] bg-creme p-8 text-center">
        <p className="font-serif text-2xl text-encre">Mot de passe enregistré ✓</p>
        <Link href={admin ? "/admin" : "/compte"} className={`${boutonPlein} mt-6`}>
          {admin ? "Ouvrir l'espace admin" : "Aller à mon compte"}
        </Link>
      </div>
    );
  }
  return (
    <form onSubmit={valider} className="space-y-4 rounded-[1.75rem] border border-sable bg-white p-6">
      <label className="block text-sm text-taupe">
        Nouveau mot de passe
        <input type="password" autoComplete="new-password" value={mdp} onChange={(e) => setMdp(e.target.value)} className={`${champBase} mt-1.5`} />
        <span className="mt-1 block text-xs text-doux">8 caractères minimum.</span>
      </label>
      {erreur && <p className="text-sm text-rose" role="alert">{erreur}</p>}
      <button type="submit" className={`${boutonPlein} w-full`}>Enregistrer</button>
    </form>
  );
}
