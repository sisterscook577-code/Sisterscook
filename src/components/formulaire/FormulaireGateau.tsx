"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { SITE, SUCRE } from "@/lib/contenu";
import { compresserPhoto } from "@/lib/photos";
import { boutonContour, boutonPlein } from "@/components/ui";
import { MESSAGE_DELAI, dateLongue, erreurDate } from "@/lib/dates";
import { messageDateComplete, useDatesBloquees } from "@/lib/useDatesBloquees";
import { CalendrierDates } from "@/components/CalendrierDates";
import { AvisEnvoiInactif, Champ, Choix, classeChamp } from "./champs";
import { BlocCompte, doitSeConnecter } from "@/components/compte/BlocCompte";
import { useCompte } from "@/components/compte/useCompte";
import { ETAPES, MAX_PHOTOS, VIDE, resume, valider, type DemandeGateau, type Erreurs } from "@/lib/demandeGateau";

const CLE_BROUILLON = "sistercook-brouillon-gateau";

export function FormulaireGateau({ envoiActif }: { envoiActif: boolean }) {
  const params = useSearchParams();
  const bloquees = useDatesBloquees();
  const validerEtape = (i: number, x: DemandeGateau): Erreurs => {
    const e = valider(i, x);
    if (i === 4 && !e.date && bloquees.includes(x.date)) e.date = messageDateComplete(x.date);
    return e;
  };
  // Date choisie sur la page « Réserver ».
  const dateUrl = params.get("date") ?? "";
  const dateReservee = erreurDate(dateUrl) ? "" : dateUrl;
  const [etape, setEtape] = useState(0);
  const [d, setD] = useState<DemandeGateau>(() => {
    const t = params.get("type");
    return { ...VIDE, type: SUCRE.typesGateau.some((x) => x.id === t) ? (t as string) : "", date: dateReservee };
  });
  const [photos, setPhotos] = useState<{ fichier: File; url: string }[]>([]);
  const [erreurs, setErreurs] = useState<Erreurs>({});
  const [statut, setStatut] = useState<"idle" | "envoi" | "ok" | "erreur">("idle");
  const [messageErreur, setMessageErreur] = useState("");
  const [copie, setCopie] = useState(false);
  const [mailEnvoye, setMailEnvoye] = useState(false);
  const [chargementPhotos, setChargementPhotos] = useState(false);
  const compte = useCompte((u) =>
    setD((x) => ({ ...x, nom: x.nom || u.nom, email: x.email || u.email, telephone: x.telephone || u.telephone })),
  );
  const bloqueParCompte = doitSeConnecter(compte);
  const titreRef = useRef<HTMLHeadingElement>(null);
  const premierRendu = useRef(true);

  // Brouillon : on garde la saisie si la page est rechargée (hors photos).
  useEffect(() => {
    try {
      const b = sessionStorage.getItem(CLE_BROUILLON);
      if (b) {
        const lu = JSON.parse(b) as Partial<DemandeGateau>;
        // eslint-disable-next-line react-hooks/set-state-in-effect -- restauration unique du brouillon
        setD((x) => ({ ...x, ...lu, type: x.type || lu.type || "", date: x.date || lu.date || "" }));
      }
    } catch {}
  }, []);
  // La page reste en mémoire entre deux visites : on suit la dernière date réservée.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- synchronisation avec l'adresse
    if (dateReservee) setD((x) => ({ ...x, date: dateReservee }));
  }, [dateReservee]);
  useEffect(() => {
    if (statut !== "ok") sessionStorage.setItem(CLE_BROUILLON, JSON.stringify(d));
  }, [d, statut]);

  useEffect(() => {
    if (premierRendu.current) {
      premierRendu.current = false;
      return;
    }
    titreRef.current?.focus();
    titreRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [etape]);

  useEffect(() => () => photos.forEach((p) => URL.revokeObjectURL(p.url)), []); // eslint-disable-line react-hooks/exhaustive-deps

  function maj<K extends keyof DemandeGateau>(cle: K, valeur: DemandeGateau[K]) {
    setD((x) => ({ ...x, [cle]: valeur }));
    if (erreurs[cle]) setErreurs((e) => ({ ...e, [cle]: undefined }));
  }

  function choisirDate(date: string) {
    maj("date", date);
    // L'adresse suit le choix, pour qu'un rechargement ne ramène pas l'ancienne date.
    if (dateUrl) window.history.replaceState(null, "", `?${new URLSearchParams({ ...Object.fromEntries(params), date })}`);
  }

  function verifierChamp(cle: keyof DemandeGateau) {
    const e = validerEtape(etape, d);
    setErreurs((x) => ({ ...x, [cle]: e[cle] }));
  }

  function suivant() {
    const e = validerEtape(etape, d);
    setErreurs(e);
    if (Object.values(e).some(Boolean)) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>("[role=alert]")?.scrollIntoView({ block: "center" }));
      return;
    }
    setEtape((x) => Math.min(x + 1, ETAPES.length - 1));
  }

  async function ajouterPhotos(liste: FileList | null) {
    if (!liste?.length) return;
    const place = MAX_PHOTOS - photos.length;
    const choisies = Array.from(liste).filter((f) => f.type.startsWith("image/")).slice(0, place);
    if (!choisies.length) {
      setErreurs((e) => ({ ...e, photos: `Vous pouvez joindre jusqu'à ${MAX_PHOTOS} photos.` }));
      return;
    }
    setChargementPhotos(true);
    const compressees = await Promise.all(choisies.map((f) => compresserPhoto(f)));
    setPhotos((p) => [...p, ...compressees.map((f) => ({ fichier: f, url: URL.createObjectURL(f) }))]);
    setChargementPhotos(false);
    setErreurs((e) => ({
      ...e,
      photos: liste.length > place ? `Seules les ${MAX_PHOTOS} premières photos ont été ajoutées.` : undefined,
    }));
  }

  function retirerPhoto(i: number) {
    setPhotos((p) => {
      URL.revokeObjectURL(p[i].url);
      return p.filter((_, j) => j !== i);
    });
  }

  async function envoyer(ev: FormEvent) {
    ev.preventDefault();
    for (let i = 0; i < ETAPES.length - 1; i++) {
      const e = validerEtape(i, d);
      if (Object.values(e).some(Boolean)) {
        setErreurs(e);
        setEtape(i);
        return;
      }
    }
    if (!envoiActif || bloqueParCompte) return;
    setStatut("envoi");
    try {
      const fd = new FormData();
      fd.append("donnees", JSON.stringify(d));
      photos.forEach((p) => fd.append("photos", p.fichier, p.fichier.name));
      const res = await fetch("/api/demande-gateau", { method: "POST", body: fd });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.message || "L'envoi n'a pas abouti.");
      setMailEnvoye(Boolean(json.remerciement));
      setStatut("ok");
      sessionStorage.removeItem(CLE_BROUILLON);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setStatut("erreur");
      setMessageErreur(err instanceof Error ? err.message : "L'envoi n'a pas abouti.");
    }
  }

  async function copierDemande() {
    const texte =
      "Demande de gâteau personnalisé Sisterscook\n\n" +
      resume(d)
        .map(([k, v]) => `${k} : ${v}`)
        .join("\n") +
      (photos.length ? `\n\n(${photos.length} photo(s) d'inspiration à vous envoyer)` : "");
    await navigator.clipboard.writeText(texte);
    setCopie(true);
    setTimeout(() => setCopie(false), 2500);
  }

  if (statut === "ok") {
    return (
      <div className="apparition mx-auto max-w-xl rounded-[2rem] bg-creme px-6 py-14 text-center">
        <p className="font-script text-5xl text-or-fonce">Merci !</p>
        <h2 className="mt-2 font-serif text-3xl text-encre">Votre demande a bien été envoyée</h2>
        <p className="mt-4 text-doux">
          Nous allons l&apos;étudier et revenir vers vous à l&apos;adresse <strong className="font-normal text-taupe">{d.email}</strong> avec
          un devis personnalisé. Votre commande sera confirmée après acceptation du devis et versement de l&apos;acompte.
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

  const progression = ((etape + 1) / ETAPES.length) * 100;

  return (
    <form onSubmit={envoyer} noValidate className="mx-auto max-w-2xl">
      {/* Progression */}
      <div className="mb-8">
        <div className="flex items-baseline justify-between text-sm text-doux">
          <span>
            Étape {etape + 1} sur {ETAPES.length}
          </span>
          <span className="hidden sm:inline">{ETAPES[etape]}</span>
        </div>
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-sable" aria-hidden="true">
          <div className="h-full rounded-full bg-or transition-[width] duration-500" style={{ width: `${progression}%` }} />
        </div>
        {d.date && etape < 4 && <p className="mt-3 text-sm text-taupe">Pour le {dateLongue(d.date)}</p>}
        <ol className="mt-4 hidden justify-between text-[11px] uppercase tracking-[0.14em] sm:flex">
          {ETAPES.map((nom, i) => (
            <li key={nom}>
              <button
                type="button"
                disabled={i > etape}
                onClick={() => setEtape(i)}
                className={`${i === etape ? "text-encre" : i < etape ? "text-or-fonce hover:text-encre" : "text-doux/60"} disabled:cursor-default`}
              >
                {nom}
              </button>
            </li>
          ))}
        </ol>
      </div>

      <div className="rounded-[2rem] border border-sable bg-ivoire p-5 shadow-[0_20px_60px_-40px_rgba(90,76,71,0.35)] sm:p-10">
        <h2 ref={titreRef} tabIndex={-1} className="scroll-mt-28 font-serif text-3xl font-medium text-encre outline-none sm:text-4xl">
          {ETAPES[etape]}
        </h2>

        <div key={etape} className="apparition mt-6 space-y-7">
          {etape === 0 && (
            <>
              <Choix
                legende="Type de gâteau"
                requis
                options={SUCRE.typesGateau.map((t) => ({ valeur: t.id, label: t.nom }))}
                valeur={d.type}
                onChange={(v) => maj("type", v)}
                erreur={erreurs.type}
                colonnes="grid-cols-1 sm:grid-cols-2"
              />
              <Choix
                legende="Nombre de parts"
                requis
                options={SUCRE.parts.map((p) => ({ valeur: p, label: `${p}` }))}
                valeur={d.parts}
                onChange={(v) => maj("parts", v)}
                erreur={erreurs.parts}
                colonnes="grid-cols-4 sm:grid-cols-6"
                rendu={(o) => <span className="block text-center">{o.label}</span>}
              />
              <Champ id="partsPrecision" label="Une précision sur le nombre de parts ?" aide="Par exemple : environ 35 personnes, ou parts généreuses.">
                <input id="partsPrecision" className={classeChamp()} value={d.partsPrecision} onChange={(e) => maj("partsPrecision", e.target.value)} />
              </Champ>
            </>
          )}

          {etape === 1 && (
            <>
              <Champ id="modele" label="Décrivez le modèle souhaité" requis erreur={erreurs.modele}>
                <textarea
                  id="modele"
                  rows={4}
                  className={classeChamp(erreurs.modele)}
                  value={d.modele}
                  onChange={(e) => maj("modele", e.target.value)}
                  onBlur={() => verifierChamp("modele")}
                  aria-invalid={!!erreurs.modele}
                  placeholder="Forme, nombre d'étages, ambiance…"
                />
              </Champ>
              <Champ id="theme" label="Thème de l'événement">
                <input id="theme" className={classeChamp()} value={d.theme} onChange={(e) => maj("theme", e.target.value)} placeholder="Ex. bohème, princesse, football…" />
              </Champ>
              <Champ id="texte" label="Texte à inscrire sur le gâteau">
                <input id="texte" className={classeChamp()} value={d.texte} onChange={(e) => maj("texte", e.target.value)} />
              </Champ>
              <Champ id="decorations" label="Décorations souhaitées">
                <textarea id="decorations" rows={3} className={classeChamp()} value={d.decorations} onChange={(e) => maj("decorations", e.target.value)} placeholder="Fleurs, nœuds, perles, topper…" />
              </Champ>

              <div>
                <p className="mb-2 text-sm font-normal text-taupe">
                  Photos d&apos;inspiration <span className="text-doux">(facultatif, jusqu&apos;à {MAX_PHOTOS})</span>
                </p>
                <p className="mb-3 text-xs text-doux">Captures Pinterest, Instagram ou photos de modèles que vous aimez.</p>
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                  {photos.map((p, i) => (
                    <div key={p.url} className="group relative aspect-square overflow-hidden rounded-2xl border border-sable">
                      {/* eslint-disable-next-line @next/next/no-img-element -- aperçu local */}
                      <img src={p.url} alt={`Inspiration ${i + 1}`} className="size-full object-cover" />
                      <button
                        type="button"
                        onClick={() => retirerPhoto(i)}
                        className="absolute right-1.5 top-1.5 flex size-8 items-center justify-center rounded-full bg-ivoire/95 text-taupe shadow"
                        aria-label={`Retirer la photo ${i + 1}`}
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                          <path d="M6 6l12 12M18 6 6 18" />
                        </svg>
                      </button>
                    </div>
                  ))}
                  {photos.length < MAX_PHOTOS && (
                    <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border border-dashed border-or/60 bg-creme text-center text-xs text-taupe transition-colors hover:bg-sable focus-within:outline-2 focus-within:outline-or">
                      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
                        <path d="M12 5v14M5 12h14" />
                      </svg>
                      {chargementPhotos ? "Ajout…" : "Ajouter"}
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        className="sr-only"
                        onChange={(e) => {
                          ajouterPhotos(e.target.files);
                          e.target.value = "";
                        }}
                      />
                    </label>
                  )}
                </div>
                {erreurs.photos && <p className="mt-2 text-sm text-rose" role="alert">{erreurs.photos}</p>}
              </div>
            </>
          )}

          {etape === 2 && (
            <>
              <Choix
                legende="Couleurs"
                multiple
                options={SUCRE.couleurs.map((c) => ({ valeur: c.nom, label: c.nom }))}
                valeur={d.couleurs}
                onChange={(v) => maj("couleurs", d.couleurs.includes(v) ? d.couleurs.filter((c) => c !== v) : [...d.couleurs, v])}
                colonnes="grid-cols-2 sm:grid-cols-3"
                rendu={(o) => {
                  const hex = SUCRE.couleurs.find((c) => c.nom === o.valeur)?.hex;
                  return (
                    <span className="flex items-center gap-2.5">
                      <span className="size-5 shrink-0 rounded-full border border-black/10" style={{ background: hex }} aria-hidden="true" />
                      {o.label}
                    </span>
                  );
                }}
              />
              <Champ id="couleursPerso" label="Couleurs personnalisées" aide="Une teinte précise, un code couleur, ou « comme sur la photo ».">
                <input id="couleursPerso" className={classeChamp()} value={d.couleursPerso} onChange={(e) => maj("couleursPerso", e.target.value)} />
              </Champ>
              <Choix
                legende="Style recherché"
                requis
                options={SUCRE.styles.map((s) => ({ valeur: s, label: s }))}
                valeur={d.style}
                onChange={(v) => maj("style", v)}
                erreur={erreurs.style}
              />
              {d.style === "Autre" && (
                <Champ id="styleAutre" label="Précisez le style" requis erreur={erreurs.styleAutre}>
                  <input id="styleAutre" className={classeChamp(erreurs.styleAutre)} value={d.styleAutre} onChange={(e) => maj("styleAutre", e.target.value)} onBlur={() => verifierChamp("styleAutre")} />
                </Champ>
              )}
            </>
          )}

          {etape === 3 && (
            <>
              <Choix
                legende="Saveur du gâteau"
                requis
                options={[...SUCRE.saveurs, "Autre"].map((s) => ({ valeur: s, label: s === "Autre" ? "Autre demande" : s }))}
                valeur={d.saveur}
                onChange={(v) => maj("saveur", v)}
                erreur={erreurs.saveur}
                colonnes="grid-cols-1 sm:grid-cols-2"
              />
              {d.saveur === "Autre" && (
                <Champ id="saveurAutre" label="Précisez la saveur souhaitée" requis erreur={erreurs.saveurAutre}>
                  <input id="saveurAutre" className={classeChamp(erreurs.saveurAutre)} value={d.saveurAutre} onChange={(e) => maj("saveurAutre", e.target.value)} onBlur={() => verifierChamp("saveurAutre")} />
                </Champ>
              )}
            </>
          )}

          {etape === 4 && (
            <>
              <Champ id="date" label="Date souhaitée" requis aide={MESSAGE_DELAI} erreur={erreurs.date}>
                <CalendrierDates id="date" valeur={d.date} onChange={choisirDate} bloquees={bloquees} erreur={erreurs.date} />
              </Champ>
              <Choix
                legende="Occasion"
                requis
                options={SUCRE.occasions.map((o) => ({ valeur: o, label: o }))}
                valeur={d.occasion}
                onChange={(v) => maj("occasion", v)}
                erreur={erreurs.occasion}
              />
              {d.occasion === "Autre" && (
                <Champ id="occasionAutre" label="Précisez l'occasion" requis erreur={erreurs.occasionAutre}>
                  <input id="occasionAutre" className={classeChamp(erreurs.occasionAutre)} value={d.occasionAutre} onChange={(e) => maj("occasionAutre", e.target.value)} onBlur={() => verifierChamp("occasionAutre")} />
                </Champ>
              )}
              <Champ id="prenomAge" label="Prénom ou âge à inscrire">
                <input id="prenomAge" className={classeChamp()} value={d.prenomAge} onChange={(e) => maj("prenomAge", e.target.value)} placeholder="Ex. Léa, 18 ans" />
              </Champ>
              <Champ id="infosEvenement" label="Informations complémentaires">
                <textarea id="infosEvenement" rows={3} className={classeChamp()} value={d.infosEvenement} onChange={(e) => maj("infosEvenement", e.target.value)} />
              </Champ>
            </>
          )}

          {etape === 5 && (
            <>
              <Champ id="nom" label="Nom et prénom" requis erreur={erreurs.nom}>
                <input id="nom" autoComplete="name" className={classeChamp(erreurs.nom)} value={d.nom} onChange={(e) => maj("nom", e.target.value)} onBlur={() => verifierChamp("nom")} aria-invalid={!!erreurs.nom} />
              </Champ>
              <div className="grid gap-7 sm:grid-cols-2">
                <Champ id="email" label="Adresse e-mail" requis erreur={erreurs.email}>
                  <input id="email" type="email" inputMode="email" autoComplete="email" className={classeChamp(erreurs.email)} value={d.email} onChange={(e) => maj("email", e.target.value)} onBlur={() => verifierChamp("email")} aria-invalid={!!erreurs.email} />
                </Champ>
                <Champ id="telephone" label="Téléphone" requis erreur={erreurs.telephone}>
                  <input id="telephone" type="tel" inputMode="tel" autoComplete="tel" className={classeChamp(erreurs.telephone)} value={d.telephone} onChange={(e) => maj("telephone", e.target.value)} onBlur={() => verifierChamp("telephone")} aria-invalid={!!erreurs.telephone} />
                </Champ>
              </div>
              <Choix
                legende="Mode de récupération"
                requis
                options={[
                  { valeur: "retrait" as const, label: "Retrait" },
                  { valeur: "livraison" as const, label: "Livraison" },
                ]}
                valeur={d.mode || null}
                onChange={(v) => maj("mode", v)}
                erreur={erreurs.mode}
                colonnes="grid-cols-2"
              />
              {d.mode === "livraison" && (
                <Champ id="adresse" label="Adresse de livraison" requis erreur={erreurs.adresse}>
                  <textarea id="adresse" rows={2} autoComplete="street-address" className={classeChamp(erreurs.adresse)} value={d.adresse} onChange={(e) => maj("adresse", e.target.value)} onBlur={() => verifierChamp("adresse")} />
                </Champ>
              )}
              <Champ id="precisions" label="Précisions supplémentaires" aide="Allergies, contraintes horaires, toute information utile.">
                <textarea id="precisions" rows={4} className={classeChamp()} value={d.precisions} onChange={(e) => maj("precisions", e.target.value)} />
              </Champ>
            </>
          )}

          {etape === 6 && (
            <>
              <dl className="divide-y divide-sable rounded-2xl border border-sable bg-white">
                {resume(d).map(([k, v]) => (
                  <div key={k} className="grid gap-1 px-5 py-3 sm:grid-cols-[180px_1fr] sm:gap-4">
                    <dt className="text-sm text-doux">{k}</dt>
                    <dd className="whitespace-pre-wrap text-encre">{v}</dd>
                  </div>
                ))}
                <div className="grid gap-1 px-5 py-3 sm:grid-cols-[180px_1fr] sm:gap-4">
                  <dt className="text-sm text-doux">Photos d&apos;inspiration</dt>
                  <dd>
                    {photos.length ? (
                      <div className="flex flex-wrap gap-2">
                        {photos.map((p, i) => (
                          // eslint-disable-next-line @next/next/no-img-element -- aperçu local
                          <img key={p.url} src={p.url} alt={`Inspiration ${i + 1}`} className="size-14 rounded-lg object-cover" />
                        ))}
                      </div>
                    ) : (
                      <span className="text-doux">Aucune photo</span>
                    )}
                  </dd>
                </div>
              </dl>
              <p className="rounded-2xl bg-creme px-5 py-4 text-sm text-taupe">
                Ceci est une <strong className="font-normal text-encre">demande de devis</strong>, pas un achat. Nous étudions votre
                demande puis vous envoyons un devis personnalisé. La commande est confirmée après acceptation du devis et versement de
                l&apos;acompte.
              </p>
              {!envoiActif && <AvisEnvoiInactif />}
              {envoiActif && <BlocCompte compte={compte} />}
              {statut === "erreur" && (
                <p className="rounded-2xl border border-rose/40 bg-poudre/40 px-5 py-4 text-sm text-encre" role="alert">
                  {messageErreur} Vos informations sont conservées : réessayez dans un instant, ou écrivez-nous sur{" "}
                  <a className="underline" href={SITE.instagram} target="_blank" rel="noopener noreferrer">
                    Instagram
                  </a>
                  .
                </p>
              )}
            </>
          )}
        </div>

        {/* Navigation */}
        <div className="mt-10 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
          {etape > 0 ? (
            <button type="button" className={boutonContour} onClick={() => setEtape((x) => x - 1)}>
              ← Retour
            </button>
          ) : (
            <span />
          )}
          {etape < ETAPES.length - 1 ? (
            <button type="button" className={boutonPlein} onClick={suivant}>
              {etape === ETAPES.length - 2 ? "Voir le récapitulatif" : "Continuer"}
            </button>
          ) : envoiActif ? (
            <button type="submit" className={boutonPlein} disabled={statut === "envoi" || bloqueParCompte || !compte.pret}>
              {statut === "envoi" ? "Envoi en cours…" : "Envoyer ma demande de devis"}
            </button>
          ) : (
            <div className="flex flex-col gap-3 sm:flex-row">
              <button type="button" className={boutonContour} onClick={copierDemande}>
                {copie ? "Demande copiée ✓" : "Copier ma demande"}
              </button>
              <a href={SITE.instagram} target="_blank" rel="noopener noreferrer" className={boutonPlein}>
                Envoyer sur Instagram
              </a>
            </div>
          )}
        </div>
      </div>
    </form>
  );
}
