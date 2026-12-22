"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { SITE, formatPrix } from "@/lib/contenu";
import { INFOS_VIDES, TYPES_EVENEMENT, dateFr, validerInfos, type InfosCommande } from "@/lib/commandeSale";
import { boutonContour, boutonPlein } from "@/components/ui";
import { MESSAGE_DELAI } from "@/lib/dates";
import { useDateMinimum } from "@/lib/useDateMinimum";
import { messageDateComplete, useDatesBloquees } from "@/lib/useDatesBloquees";
import { AvisEnvoiInactif, Champ, Choix, classeChamp } from "@/components/formulaire/champs";
import { BlocCompte, doitSeConnecter } from "@/components/compte/BlocCompte";
import { useCompte } from "@/components/compte/useCompte";
import { Photo } from "@/components/Photo";
import { MINIMUM, usePanier } from "./PanierContext";
import { Quantite } from "./Quantite";

const CLE_INFOS = "sistercook-infos-commande";

export function CommandeSale({ envoiActif }: { envoiActif: boolean }) {
  const { lignes, total, totalComplet, nombrePieces, vider, pret } = usePanier();
  const [infos, setInfos] = useState<InfosCommande>(INFOS_VIDES);
  const [erreurs, setErreurs] = useState<Partial<Record<keyof InfosCommande, string>>>({});
  const [vue, setVue] = useState<"saisie" | "recap" | "ok">("saisie");
  const [statut, setStatut] = useState<"idle" | "envoi" | "erreur">("idle");
  const [messageErreur, setMessageErreur] = useState("");
  const [copie, setCopie] = useState(false);
  const [mailEnvoye, setMailEnvoye] = useState(false);
  const compte = useCompte((u) =>
    setInfos((x) => ({ ...x, nom: x.nom || u.nom, email: x.email || u.email, telephone: x.telephone || u.telephone })),
  );
  const bloqueParCompte = doitSeConnecter(compte);
  const haut = useRef<HTMLDivElement>(null);
  const dateMin = useDateMinimum();
  const bloquees = useDatesBloquees();
  const validerTout = (x: InfosCommande) => {
    const e = validerInfos(x);
    if (!e.date && bloquees.includes(x.date)) e.date = messageDateComplete(x.date);
    return e;
  };

  useEffect(() => {
    try {
      const b = sessionStorage.getItem(CLE_INFOS);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- restauration unique du brouillon
      if (b) setInfos({ ...INFOS_VIDES, ...JSON.parse(b) });
    } catch {}
  }, []);
  useEffect(() => {
    sessionStorage.setItem(CLE_INFOS, JSON.stringify(infos));
  }, [infos]);

  function maj<K extends keyof InfosCommande>(k: K, v: InfosCommande[K]) {
    setInfos((x) => ({ ...x, [k]: v }));
    if (erreurs[k]) setErreurs((e) => ({ ...e, [k]: undefined }));
  }
  const verifier = (k: keyof InfosCommande) => setErreurs((e) => ({ ...e, [k]: validerTout(infos)[k] }));

  function allerAuRecap(ev: FormEvent) {
    ev.preventDefault();
    const e = validerTout(infos);
    setErreurs(e);
    if (Object.values(e).some(Boolean)) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>("[role=alert]")?.scrollIntoView({ block: "center" }));
      return;
    }
    setVue("recap");
    haut.current?.scrollIntoView({ behavior: "smooth" });
  }

  async function envoyer() {
    setStatut("envoi");
    try {
      const res = await fetch("/api/commande-salee", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          infos,
          panier: lignes.map((l) => ({ id: l.produit.id, quantite: l.quantite })),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.message || "L'envoi n'a pas abouti.");
      setMailEnvoye(Boolean(json.remerciement));
      setVue("ok");
      setStatut("idle");
      vider();
      sessionStorage.removeItem(CLE_INFOS);
      haut.current?.scrollIntoView({ behavior: "smooth" });
    } catch (err) {
      setStatut("erreur");
      setMessageErreur(err instanceof Error ? err.message : "L'envoi n'a pas abouti.");
    }
  }

  async function copier() {
    const texte = [
      "Commande traiteur salé Sisterscook",
      "",
      ...lignes.map((l) => `- ${l.produit.nom} × ${l.quantite}`),
      totalComplet ? `Total estimé : ${formatPrix(total)}` : "",
      "",
      `Date : ${dateFr(infos.date)}`,
      `Personnes : ${infos.personnes}`,
      `Événement : ${infos.evenement}`,
      `Nom : ${infos.nom}`,
      `Téléphone : ${infos.telephone}`,
      `E-mail : ${infos.email}`,
      `Récupération : ${infos.mode === "livraison" ? `Livraison, ${infos.adresse}` : "Retrait"}`,
      infos.demandes ? `Demandes particulières : ${infos.demandes}` : "",
    ]
      .filter((l, i, a) => l !== "" || a[i - 1] !== "")
      .join("\n");
    await navigator.clipboard.writeText(texte);
    setCopie(true);
    setTimeout(() => setCopie(false), 2500);
  }

  if (vue === "ok") {
    return (
      <div ref={haut} className="apparition mx-auto max-w-xl scroll-mt-28 rounded-[2rem] bg-creme px-6 py-14 text-center">
        <p className="font-script text-5xl text-or-fonce">Merci !</p>
        <h2 className="mt-2 font-serif text-3xl text-encre">Votre commande a bien été transmise</h2>
        <p className="mt-4 text-doux">
          Nous revenons vers vous très vite à l&apos;adresse <strong className="font-normal text-taupe">{infos.email}</strong> ou par téléphone
          pour confirmer votre commande.
        </p>
        <p className="mt-3 text-sm text-taupe">
          Un acompte de {SITE.acomptePourcentage} % sera demandé pour valider la commande.
          {mailEnvoye && " Un e-mail de confirmation vient de vous être envoyé."}
        </p>
        <Link href="/" className={`${boutonContour} mt-8`}>
          Retour à l&apos;accueil
        </Link>
      </div>
    );
  }

  if (!pret) return <div className="mx-auto h-80 max-w-5xl animate-pulse rounded-[2rem] bg-creme" />;

  if (!lignes.length) {
    return (
      <div className="mx-auto max-w-xl rounded-[2rem] bg-creme px-6 py-14 text-center">
        <h2 className="font-serif text-3xl text-encre">Votre panier est vide</h2>
        <p className="mt-3 text-doux">Parcourez le menu salé et ajoutez les pièces de votre choix, à partir de {MINIMUM} pièces par référence.</p>
        <Link href="/sale" className={`${boutonPlein} mt-8`}>
          Voir le menu salé
        </Link>
      </div>
    );
  }

  const recapPanier = (
    <section aria-labelledby="titre-panier" className="rounded-[2rem] border border-sable bg-ivoire p-5 sm:p-8">
      <div className="flex items-baseline justify-between">
        <h2 id="titre-panier" className="font-serif text-3xl font-medium text-encre">
          Mon panier
        </h2>
        {vue === "saisie" && (
          <Link href="/sale" className="text-sm text-or-fonce underline-offset-4 hover:underline">
            + Ajouter des pièces
          </Link>
        )}
      </div>
      <ul className="mt-5 divide-y divide-sable">
        {lignes.map((l) => (
          <li key={l.produit.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4">
            <div className="relative size-16 shrink-0 overflow-hidden rounded-xl">
              <Photo src={l.produit.image} alt={l.produit.nom} sizes="64px" className="[&_img]:size-8 [&_span]:hidden" />
            </div>
            <div className="min-w-0 flex-1 basis-40">
              <p className="font-serif text-xl leading-tight text-encre">{l.produit.nom}</p>
              <p className="text-sm text-doux">
                {typeof l.produit.prix === "number" ? `${formatPrix(l.produit.prix)} / pièce` : "Prix sur demande"}
                {vue === "recap" && ` · ${l.quantite} pièces`}
              </p>
            </div>
            <div className="ml-auto flex items-center gap-4">
            {vue === "saisie" ? (
              <Quantite id={l.produit.id} nom={l.produit.nom} />
            ) : null}
            <p className="w-20 shrink-0 text-right text-encre">
              {typeof l.produit.prix === "number" ? formatPrix(l.produit.prix * l.quantite) : "—"}
              </p>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-2 flex items-baseline justify-between border-t border-taupe/30 pt-4">
        <span className="text-sm uppercase tracking-[0.14em] text-doux">{nombrePieces} pièces</span>
        <span className="font-serif text-3xl text-encre">
          {totalComplet ? formatPrix(total) : `${formatPrix(total)} + prix sur demande`}
        </span>
      </div>
      <p className="mt-2 text-xs text-doux">Minimum {MINIMUM} pièces par référence. Le montant est confirmé avec votre commande.</p>
    </section>
  );

  return (
    <div ref={haut} className="mx-auto grid max-w-5xl scroll-mt-28 gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-start">
      <div className="lg:sticky lg:top-28">{recapPanier}</div>

      {vue === "saisie" ? (
        <form onSubmit={allerAuRecap} noValidate className="rounded-[2rem] border border-sable bg-ivoire p-5 sm:p-8">
          <h2 className="font-serif text-3xl font-medium text-encre">Mes informations</h2>
          <div className="mt-6 space-y-6">
            <div className="grid gap-6 sm:grid-cols-2">
              <Champ id="date" label="Date de l'événement" requis aide={MESSAGE_DELAI} erreur={erreurs.date}>
                <input id="date" type="date" min={dateMin} className={classeChamp(erreurs.date)} value={infos.date} onChange={(e) => maj("date", e.target.value)} onBlur={() => verifier("date")} aria-invalid={!!erreurs.date} />
              </Champ>
              <Champ id="personnes" label="Nombre de personnes" requis erreur={erreurs.personnes}>
                <input id="personnes" type="text" inputMode="numeric" className={classeChamp(erreurs.personnes)} value={infos.personnes} onChange={(e) => maj("personnes", e.target.value.replace(/\D/g, ""))} onBlur={() => verifier("personnes")} aria-invalid={!!erreurs.personnes} />
              </Champ>
            </div>
            <Champ id="evenement" label="Type d'événement" requis erreur={erreurs.evenement}>
              <select id="evenement" className={classeChamp(erreurs.evenement)} value={infos.evenement} onChange={(e) => maj("evenement", e.target.value)} onBlur={() => verifier("evenement")} aria-invalid={!!erreurs.evenement}>
                <option value="">Choisir…</option>
                {TYPES_EVENEMENT.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </Champ>
            <Champ id="nom" label="Nom et prénom" requis erreur={erreurs.nom}>
              <input id="nom" autoComplete="name" className={classeChamp(erreurs.nom)} value={infos.nom} onChange={(e) => maj("nom", e.target.value)} onBlur={() => verifier("nom")} aria-invalid={!!erreurs.nom} />
            </Champ>
            <div className="grid gap-6 sm:grid-cols-2">
              <Champ id="telephone" label="Téléphone" requis erreur={erreurs.telephone}>
                <input id="telephone" type="tel" inputMode="tel" autoComplete="tel" className={classeChamp(erreurs.telephone)} value={infos.telephone} onChange={(e) => maj("telephone", e.target.value)} onBlur={() => verifier("telephone")} aria-invalid={!!erreurs.telephone} />
              </Champ>
              <Champ id="email" label="E-mail" requis erreur={erreurs.email}>
                <input id="email" type="email" inputMode="email" autoComplete="email" className={classeChamp(erreurs.email)} value={infos.email} onChange={(e) => maj("email", e.target.value)} onBlur={() => verifier("email")} aria-invalid={!!erreurs.email} />
              </Champ>
            </div>
            <Choix
              legende="Retrait ou livraison"
              requis
              options={[
                { valeur: "retrait" as const, label: "Retrait" },
                { valeur: "livraison" as const, label: "Livraison" },
              ]}
              valeur={infos.mode || null}
              onChange={(v) => maj("mode", v)}
              erreur={erreurs.mode}
              colonnes="grid-cols-2"
            />
            {infos.mode === "livraison" && (
              <Champ id="adresse" label="Adresse de livraison" requis erreur={erreurs.adresse}>
                <textarea id="adresse" rows={2} autoComplete="street-address" className={classeChamp(erreurs.adresse)} value={infos.adresse} onChange={(e) => maj("adresse", e.target.value)} onBlur={() => verifier("adresse")} />
              </Champ>
            )}
            <Champ id="demandes" label="Demandes particulières et précisions" aide="Allergies, restrictions alimentaires, horaires, toute information importante.">
              <textarea id="demandes" rows={4} className={classeChamp()} value={infos.demandes} onChange={(e) => maj("demandes", e.target.value)} />
            </Champ>
          </div>
          <button type="submit" className={`${boutonPlein} mt-8 w-full`}>
            Vérifier ma commande
          </button>
        </form>
      ) : (
        <section aria-labelledby="titre-recap" className="apparition rounded-[2rem] border border-sable bg-ivoire p-5 sm:p-8">
          <h2 id="titre-recap" className="font-serif text-3xl font-medium text-encre">
            Récapitulatif
          </h2>
          <dl className="mt-5 divide-y divide-sable text-[15px]">
            {(
              [
                ["Date", dateFr(infos.date)],
                ["Personnes", infos.personnes],
                ["Événement", infos.evenement],
                ["Nom", infos.nom],
                ["Téléphone", infos.telephone],
                ["E-mail", infos.email],
                ["Récupération", infos.mode === "livraison" ? `Livraison : ${infos.adresse}` : "Retrait"],
                ["Demandes particulières", infos.demandes],
              ] as [string, string][]
            )
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <div key={k} className="grid gap-1 py-3 sm:grid-cols-[170px_1fr]">
                  <dt className="text-doux">{k}</dt>
                  <dd className="whitespace-pre-wrap text-encre">{v}</dd>
                </div>
              ))}
          </dl>
          {!envoiActif && <AvisEnvoiInactif className="mt-6" />}
          {envoiActif && <BlocCompte compte={compte} className="mt-6" />}
          {statut === "erreur" && (
            <p className="mt-6 rounded-2xl border border-rose/40 bg-poudre/40 px-5 py-4 text-sm text-encre" role="alert">
              {messageErreur} Votre panier est conservé : réessayez dans un instant, ou écrivez-nous sur{" "}
              <a className="underline" href={SITE.instagram} target="_blank" rel="noopener noreferrer">
                Instagram
              </a>
              .
            </p>
          )}
          <div className="mt-8 flex flex-col gap-3">
            {envoiActif ? (
              <button type="button" onClick={envoyer} disabled={statut === "envoi" || bloqueParCompte || !compte.pret} className={boutonPlein}>
                {statut === "envoi" ? "Envoi en cours…" : "Envoyer ma commande"}
              </button>
            ) : (
              <>
                <button type="button" onClick={copier} className={boutonPlein}>
                  {copie ? "Commande copiée ✓" : "Copier ma commande"}
                </button>
                <a href={SITE.instagram} target="_blank" rel="noopener noreferrer" className={boutonContour}>
                  Envoyer sur Instagram
                </a>
              </>
            )}
            <button type="button" onClick={() => setVue("saisie")} className={boutonContour}>
              ← Modifier
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
