"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { formatPrix } from "@/lib/contenu";
import { dateFr } from "@/lib/dates";
import { resume, VIDE, type DemandeGateau } from "@/lib/demandeGateau";
import { boutonContour, boutonPlein } from "@/components/ui";
import { STATUTS, apiAdmin } from "./api";
import { EditeurDevis } from "./EditeurDevis";

type Commande = {
  id: string;
  cree_le: string;
  type: "sucre" | "sale";
  statut: string;
  date_evenement: string;
  nom: string;
  email: string;
  telephone: string;
  mode: string;
  adresse: string | null;
  details: Record<string, unknown>;
  total_estime: number | null;
  note_interne: string | null;
};

export function FicheCommande() {
  const id = useSearchParams().get("id") ?? "";
  const [c, setC] = useState<Commande | null>(null);
  const [photos, setPhotos] = useState<{ url: string }[]>([]);
  const [erreur, setErreur] = useState("");
  const [note, setNote] = useState("");
  const [noteSauvee, setNoteSauvee] = useState(true);

  const charger = useCallback(() => {
    apiAdmin<{ commande: Commande; photos: { url: string }[] }>(`/api/admin/commandes/${id}`)
      .then((j) => {
        setC(j.commande);
        setPhotos(j.photos);
        setNote(j.commande.note_interne ?? "");
      })
      .catch((e) => setErreur(e.message));
  }, [id]);
  useEffect(charger, [charger]);

  async function changerStatut(statut: string) {
    await apiAdmin(`/api/admin/commandes/${id}`, { method: "PATCH", body: JSON.stringify({ statut }) });
    setC((x) => (x ? { ...x, statut } : x));
  }

  async function sauverNote() {
    await apiAdmin(`/api/admin/commandes/${id}`, { method: "PATCH", body: JSON.stringify({ note_interne: note }) });
    setNoteSauvee(true);
  }

  if (erreur) return <p className="rounded-2xl bg-poudre/50 p-4 text-encre" role="alert">{erreur}</p>;
  if (!c) return <div className="h-60 animate-pulse rounded-2xl bg-creme" />;

  const lignesDetail: [string, string][] =
    c.type === "sucre"
      ? resume({ ...VIDE, ...(c.details as Partial<DemandeGateau>) })
      : ([
          ["Date de l'événement", dateFr(c.date_evenement)],
          ["Nombre de personnes", String(c.details.personnes ?? "")],
          ["Type d'événement", String(c.details.evenement ?? "")],
          ["Nom et prénom", c.nom],
          ["Téléphone", c.telephone],
          ["E-mail", c.email],
          ["Récupération", c.mode === "livraison" ? `Livraison : ${c.adresse}` : "Retrait"],
          ["Demandes particulières", String(c.details.demandes ?? "")],
        ].filter(([, v]) => v) as [string, string][]);

  const panier = (c.details.panier ?? []) as { nom: string; quantite: number; prix: number | null }[];

  return (
    <div className="space-y-6">
      <Link href="/admin" className="text-sm text-doux hover:text-encre">← Commandes</Link>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-or-fonce">{c.type === "sucre" ? "Gâteau sur devis" : "Commande salée"}</p>
          <h1 className="font-serif text-4xl text-encre">{c.nom}</h1>
          <p className="text-doux">Pour le {dateFr(c.date_evenement)} · reçue le {new Date(c.cree_le).toLocaleDateString("fr-FR")}</p>
        </div>
        <label className="text-sm text-taupe">
          Statut
          <select value={c.statut} onChange={(e) => changerStatut(e.target.value)} className="ml-2 rounded-full border border-sable bg-white px-3 py-2">
            {Object.entries(STATUTS).map(([k, v]) => (
              <option key={k} value={k}>{v.label}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex flex-wrap gap-2">
        <a href={`tel:${c.telephone.replace(/\s/g, "")}`} className={boutonContour}>Appeler</a>
        <a href={`mailto:${c.email}`} className={boutonContour}>Écrire</a>
      </div>

      {c.type === "sale" && panier.length > 0 && (
        <section className="rounded-2xl border border-sable bg-white p-5">
          <h2 className="font-serif text-2xl text-encre">Panier</h2>
          <ul className="mt-3 divide-y divide-sable">
            {panier.map((l) => (
              <li key={l.nom} className="flex justify-between py-2">
                <span>{l.nom} × {l.quantite}</span>
                <span>{typeof l.prix === "number" ? formatPrix(l.prix * l.quantite) : "sur demande"}</span>
              </li>
            ))}
          </ul>
          {c.total_estime != null && <p className="mt-3 text-right font-serif text-2xl">{formatPrix(Number(c.total_estime))}</p>}
        </section>
      )}

      <section className="rounded-2xl border border-sable bg-white p-5">
        <h2 className="font-serif text-2xl text-encre">Détails</h2>
        <dl className="mt-3 divide-y divide-sable text-[15px]">
          {lignesDetail.map(([k, v]) => (
            <div key={k} className="grid gap-1 py-2 sm:grid-cols-[180px_1fr]">
              <dt className="text-doux">{k}</dt>
              <dd className="whitespace-pre-wrap text-encre">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      {photos.length > 0 && (
        <section className="rounded-2xl border border-sable bg-white p-5">
          <h2 className="font-serif text-2xl text-encre">Photos d&apos;inspiration</h2>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {photos.map((p, i) => (
              <a key={p.url} href={p.url} target="_blank" rel="noopener noreferrer" className="block aspect-square overflow-hidden rounded-xl">
                {/* eslint-disable-next-line @next/next/no-img-element -- lien signé temporaire */}
                <img src={p.url} alt={`Inspiration ${i + 1}`} className="size-full object-cover" />
              </a>
            ))}
          </div>
        </section>
      )}

      {c.type === "sucre" && <EditeurDevis commandeId={c.id} annulee={c.statut === "annulee"} onEnvoye={() => setC((x) => (x ? { ...x, statut: "devis_envoye" } : x))} />}

      <section className="rounded-2xl border border-sable bg-white p-5">
        <label htmlFor="note" className="font-serif text-2xl text-encre">Note interne</label>
        <p className="text-xs text-doux">Visible seulement dans l&apos;espace admin.</p>
        <textarea
          id="note"
          rows={3}
          value={note}
          onChange={(e) => {
            setNote(e.target.value);
            setNoteSauvee(false);
          }}
          className="mt-2 w-full rounded-xl border border-sable p-3"
        />
        <button type="button" onClick={sauverNote} disabled={noteSauvee} className={`${boutonPlein} mt-2`}>
          {noteSauvee ? "Note enregistrée" : "Enregistrer la note"}
        </button>
      </section>
    </div>
  );
}
