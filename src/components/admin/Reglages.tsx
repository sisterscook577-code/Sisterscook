"use client";

import { useEffect, useState } from "react";
import { boutonContour, boutonPlein } from "@/components/ui";
import { apiAdmin } from "./api";

type Statut = { base: boolean; emailBoutique: boolean; emailClient: boolean; notifications: boolean; clePublique: string | null };

function versUint8(base64: string) {
  const pad = "=".repeat((4 - (base64.length % 4)) % 4);
  const brut = atob((base64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(brut, (c) => c.charCodeAt(0));
}

/** Garde l'abonnement existant s'il utilise la bonne clé, sinon en crée un nouveau. */
async function abonner(reg: ServiceWorkerRegistration, cle: string) {
  const attendue = versUint8(cle);
  const existant = await reg.pushManager.getSubscription();
  if (existant) {
    const actuelle = new Uint8Array(existant.options.applicationServerKey ?? new ArrayBuffer(0));
    if (actuelle.length === attendue.length && actuelle.every((o, i) => o === attendue[i])) return existant;
    await existant.unsubscribe();
  }
  return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: attendue });
}

const LIGNES: [keyof Statut, string, string][] = [
  ["base", "Enregistrement des commandes", "Les commandes et photos sont gardées dans votre espace."],
  ["emailBoutique", "Copie des commandes par e-mail", "Vous recevez aussi chaque commande dans votre boîte mail."],
  ["emailClient", "E-mails aux clients", "Remerciement automatique (acompte 50 %) et envoi des devis."],
  ["notifications", "Notifications sur le téléphone", "Une alerte à chaque nouvelle commande."],
];

export function Reglages() {
  const [statut, setStatut] = useState<Statut | null>(null);
  const [message, setMessage] = useState("");
  const [actives, setActives] = useState(false);

  useEffect(() => {
    apiAdmin<Statut>("/api/admin/statut").then(setStatut).catch((e) => setMessage(e.message));
    navigator.serviceWorker?.getRegistration().then((r) => r?.pushManager.getSubscription().then((s) => setActives(Boolean(s))));
  }, []);

  async function activerNotifications() {
    setMessage("");
    try {
      if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
        throw new Error("Sur iPhone, ajoutez d'abord l'espace admin à l'écran d'accueil (voir plus bas), puis ouvrez-le depuis l'icône.");
      }
      const permission = await Notification.requestPermission();
      if (permission !== "granted") throw new Error("Les notifications ont été refusées. Autorisez-les dans les réglages du téléphone.");
      await navigator.serviceWorker.register("/sw.js");
      const abonnement = await abonner(await navigator.serviceWorker.ready, statut!.clePublique!);
      await apiAdmin("/api/admin/push", { method: "POST", body: JSON.stringify(abonnement.toJSON()) });
      setActives(true);
      setMessage("Notifications activées. Une notification de test vient d'être envoyée.");
    } catch (e) {
      setMessage((e as Error).message);
    }
  }

  async function deconnexion() {
    await fetch("/api/admin/deconnexion", { method: "POST" });
    window.location.href = "/admin/connexion";
  }

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-4xl text-encre">Réglages</h1>

      <section className="rounded-2xl border border-sable bg-white p-5">
        <h2 className="font-serif text-2xl text-encre">État du site</h2>
        {!statut ? (
          <div className="mt-3 h-32 animate-pulse rounded-xl bg-creme" />
        ) : (
          <ul className="mt-3 divide-y divide-sable">
            {LIGNES.map(([cle, titre, texte]) => (
              <li key={cle} className="flex items-start justify-between gap-4 py-3">
                <div>
                  <p className="text-encre">{titre}</p>
                  <p className="text-sm text-doux">{texte}</p>
                </div>
                <span className={`shrink-0 rounded-full px-3 py-1 text-xs ${statut[cle] ? "bg-[#e3ecd9] text-[#3f5a2c]" : "bg-poudre text-encre"}`}>
                  {statut[cle] ? "Actif" : "À configurer"}
                </span>
              </li>
            ))}
          </ul>
        )}
        {statut && !(statut.base && statut.emailClient && statut.notifications) && (
          <p className="mt-2 text-xs text-doux">Ce qui est « À configurer » se règle une seule fois dans l&apos;hébergeur (voir le guide de mise en route).</p>
        )}
      </section>

      <section className="rounded-2xl border border-sable bg-white p-5">
        <h2 className="font-serif text-2xl text-encre">Notifications sur ce téléphone</h2>
        <p className="mt-1 text-sm text-doux">À faire une fois sur chaque appareil où vous voulez être prévenue.</p>
        <button
          type="button"
          onClick={activerNotifications}
          disabled={!statut?.notifications || !statut.clePublique}
          className={`${boutonPlein} mt-4`}
        >
          {actives ? "Renvoyer une notification de test" : "Activer les notifications"}
        </button>
        {message && <p className="mt-3 text-sm text-taupe" role="status">{message}</p>}
      </section>

      <section className="rounded-2xl border border-sable bg-white p-5">
        <h2 className="font-serif text-2xl text-encre">Installer l&apos;application</h2>
        <div className="mt-3 grid gap-4 text-sm text-taupe sm:grid-cols-2">
          <div>
            <p className="font-medium text-encre">iPhone (Safari)</p>
            <ol className="mt-1 list-decimal space-y-1 pl-5">
              <li>Ouvrez l&apos;adresse du site suivie de /admin dans Safari.</li>
              <li>Touchez le bouton Partager (carré avec une flèche).</li>
              <li>Choisissez « Sur l&apos;écran d&apos;accueil ».</li>
              <li>Ouvrez l&apos;app depuis l&apos;icône, puis activez les notifications ici.</li>
            </ol>
          </div>
          <div>
            <p className="font-medium text-encre">Android (Chrome)</p>
            <ol className="mt-1 list-decimal space-y-1 pl-5">
              <li>Ouvrez l&apos;adresse /admin dans Chrome.</li>
              <li>Menu ⋮ puis « Ajouter à l&apos;écran d&apos;accueil » ou « Installer l&apos;application ».</li>
              <li>Activez les notifications ici.</li>
            </ol>
          </div>
        </div>
      </section>

      <button type="button" onClick={deconnexion} className={boutonContour}>Se déconnecter</button>
    </div>
  );
}
