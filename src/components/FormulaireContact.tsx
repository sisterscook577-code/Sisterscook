"use client";

import { useState, type FormEvent } from "react";
import { EMAIL_RE } from "@/lib/demandeGateau";
import { boutonPlein } from "@/components/ui";
import { AvisEnvoiInactif, Champ, classeChamp } from "@/components/formulaire/champs";

type C = { nom: string; email: string; telephone: string; message: string };

function valider(c: C) {
  const e: Partial<Record<keyof C, string>> = {};
  if (c.nom.trim().length < 2) e.nom = "Indiquez votre nom.";
  if (!EMAIL_RE.test(c.email.trim())) e.email = "Indiquez une adresse e-mail valide, par exemple prenom@mail.fr.";
  if (c.message.trim().length < 5) e.message = "Écrivez votre message.";
  return e;
}

export function FormulaireContact({ envoiActif }: { envoiActif: boolean }) {
  const [c, setC] = useState<C>({ nom: "", email: "", telephone: "", message: "" });
  const [erreurs, setErreurs] = useState<Partial<Record<keyof C, string>>>({});
  const [statut, setStatut] = useState<"idle" | "envoi" | "ok" | "erreur">("idle");
  const [msg, setMsg] = useState("");

  const maj = (k: keyof C, v: string) => {
    setC((x) => ({ ...x, [k]: v }));
    if (erreurs[k]) setErreurs((e) => ({ ...e, [k]: undefined }));
  };
  const verifier = (k: keyof C) => setErreurs((e) => ({ ...e, [k]: valider(c)[k] }));

  async function envoyer(ev: FormEvent) {
    ev.preventDefault();
    const e = valider(c);
    setErreurs(e);
    if (Object.values(e).some(Boolean) || !envoiActif) return;
    setStatut("envoi");
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(c) });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.message || "L'envoi n'a pas abouti.");
      setStatut("ok");
    } catch (err) {
      setStatut("erreur");
      setMsg(err instanceof Error ? err.message : "L'envoi n'a pas abouti.");
    }
  }

  if (statut === "ok") {
    return (
      <div className="rounded-[2rem] bg-creme px-6 py-12 text-center">
        <p className="font-script text-5xl text-or-fonce">Merci !</p>
        <p className="mt-2 font-serif text-2xl text-encre">Votre message a bien été envoyé.</p>
        <p className="mt-2 text-doux">Nous vous répondons très vite.</p>
      </div>
    );
  }

  return (
    <form onSubmit={envoyer} noValidate className="space-y-6 rounded-[2rem] border border-sable bg-ivoire p-5 sm:p-8">
      {!envoiActif && <AvisEnvoiInactif />}
      <Champ id="c-nom" label="Nom" requis erreur={erreurs.nom}>
        <input id="c-nom" autoComplete="name" className={classeChamp(erreurs.nom)} value={c.nom} onChange={(e) => maj("nom", e.target.value)} onBlur={() => verifier("nom")} />
      </Champ>
      <div className="grid gap-6 sm:grid-cols-2">
        <Champ id="c-email" label="E-mail" requis erreur={erreurs.email}>
          <input id="c-email" type="email" inputMode="email" autoComplete="email" className={classeChamp(erreurs.email)} value={c.email} onChange={(e) => maj("email", e.target.value)} onBlur={() => verifier("email")} />
        </Champ>
        <Champ id="c-tel" label="Téléphone">
          <input id="c-tel" type="tel" inputMode="tel" autoComplete="tel" className={classeChamp()} value={c.telephone} onChange={(e) => maj("telephone", e.target.value)} />
        </Champ>
      </div>
      <Champ id="c-message" label="Message" requis erreur={erreurs.message}>
        <textarea id="c-message" rows={5} className={classeChamp(erreurs.message)} value={c.message} onChange={(e) => maj("message", e.target.value)} onBlur={() => verifier("message")} />
      </Champ>
      {statut === "erreur" && (
        <p className="text-sm text-rose" role="alert">
          {msg} Réessayez dans un instant ou écrivez-nous sur Instagram.
        </p>
      )}
      <button type="submit" className={`${boutonPlein} w-full`} disabled={statut === "envoi" || !envoiActif}>
        {statut === "envoi" ? "Envoi en cours…" : "Envoyer mon message"}
      </button>
    </form>
  );
}
