"use client";

import { useEffect, useState } from "react";
import { formatPrix } from "@/lib/contenu";
import { devisComplet, totalDevis, type LigneDevis, type PrixOption } from "@/lib/devis";
import { boutonContour, boutonPlein } from "@/components/ui";
import { apiAdmin } from "./api";

type Devis = {
  lignes: LigneDevis[];
  acompte_pourcent: number;
  message: string | null;
  statut: "brouillon" | "envoye";
  envoye_le?: string | null;
  nouveau?: boolean;
};

export function EditeurDevis({ commandeId, annulee, onEnvoye }: { commandeId: string; annulee: boolean; onEnvoye: () => void }) {
  const [devis, setDevis] = useState<Devis | null>(null);
  const [options, setOptions] = useState<PrixOption[]>([]);
  const [modifie, setModifie] = useState(false);
  const [etat, setEtat] = useState<"" | "sauvegarde" | "envoi">("");
  const [message, setMessage] = useState("");
  const [confirmer, setConfirmer] = useState(false);

  useEffect(() => {
    apiAdmin<{ devis: Devis; options: PrixOption[] }>(`/api/admin/commandes/${commandeId}/devis`).then((j) => {
      setDevis(j.devis);
      setOptions(j.options);
      setModifie(Boolean(j.devis.nouveau));
    });
  }, [commandeId]);

  if (!devis) return <div className="h-40 animate-pulse rounded-2xl bg-creme" />;
  const envoye = devis.statut === "envoye";
  const total = totalDevis(devis.lignes);
  const acompte = Math.round(total * devis.acompte_pourcent) / 100;

  const majLigne = (i: number, l: Partial<LigneDevis>) => {
    setDevis({ ...devis, lignes: devis.lignes.map((x, j) => (j === i ? { ...x, ...l } : x)) });
    setModifie(true);
  };

  async function sauvegarder(): Promise<boolean> {
    setEtat("sauvegarde");
    setMessage("");
    try {
      const j = await apiAdmin<{ devis: Devis }>(`/api/admin/commandes/${commandeId}/devis`, {
        method: "PUT",
        body: JSON.stringify(devis),
      });
      setDevis(j.devis);
      setModifie(false);
      setMessage("Brouillon enregistré. Le client ne le voit pas encore.");
      setEtat("");
      return true;
    } catch (e) {
      setMessage((e as Error).message);
      setEtat("");
      return false;
    }
  }

  async function envoyer() {
    if (modifie && !(await sauvegarder())) return;
    setEtat("envoi");
    setMessage("");
    try {
      const j = await apiAdmin<{ envoye_le: string; emailEnvoye: boolean; compteClient: boolean }>(`/api/admin/commandes/${commandeId}/devis/envoyer`, { method: "POST" });
      setDevis((d) => (d ? { ...d, statut: "envoye", envoye_le: j.envoye_le } : d));
      setConfirmer(false);
      onEnvoye();
      const vu = [j.compteClient && "visible dans son compte", j.emailEnvoye && "envoyé par e-mail"].filter(Boolean).join(" et ");
      setMessage(vu ? `Devis validé ✓ Pour le client : ${vu}.` : "Devis validé ✓ Ce client n'a pas de compte : prévenez-le vous-même.");
    } catch (e) {
      setMessage((e as Error).message);
    }
    setEtat("");
  }

  const prixManquant = devis.lignes.some((l) => l.prix_unitaire === null);

  return (
    <section className="rounded-2xl border border-or/40 bg-creme p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-serif text-2xl text-encre">Devis</h2>
        <span className="text-xs uppercase tracking-[0.14em] text-doux">
          {envoye ? `Validé le ${new Date(devis.envoye_le!).toLocaleDateString("fr-FR")}` : "Brouillon, non validé"}
        </span>
      </div>
      {prixManquant && !envoye && (
        <p className="mt-2 text-sm text-rose">Certaines lignes n&apos;ont pas de prix dans votre grille : complétez-les avant de valider.</p>
      )}

      <div className="mt-4 space-y-3">
        {devis.lignes.map((l, i) => (
          <div key={i} className="grid grid-cols-[1fr_auto] gap-2 rounded-xl bg-white p-3 sm:grid-cols-[1fr_70px_110px_auto] sm:items-center">
            <input
              aria-label="Désignation"
              value={l.libelle}
              disabled={envoye}
              onChange={(e) => majLigne(i, { libelle: e.target.value })}
              className="col-span-2 rounded-lg border border-sable px-3 py-2 sm:col-span-1"
            />
            <input
              aria-label="Quantité"
              inputMode="numeric"
              value={l.quantite}
              disabled={envoye}
              onChange={(e) => majLigne(i, { quantite: Number(e.target.value.replace(/\D/g, "")) || 0 })}
              className="w-full rounded-lg border border-sable px-3 py-2 text-center"
            />
            <div className="relative">
              <input
                aria-label="Prix unitaire en euros"
                inputMode="decimal"
                placeholder="Prix"
                value={l.prix_unitaire ?? ""}
                disabled={envoye}
                onChange={(e) => {
                  const v = e.target.value.replace(",", ".");
                  majLigne(i, { prix_unitaire: v === "" ? null : Number.isFinite(Number(v)) ? Number(v) : l.prix_unitaire });
                }}
                className={`w-full rounded-lg border px-3 py-2 pr-7 text-right ${l.prix_unitaire === null ? "border-rose" : "border-sable"}`}
              />
              <span className="pointer-events-none absolute right-3 top-2 text-doux">€</span>
            </div>
            {!envoye && (
              <button
                type="button"
                onClick={() => {
                  setDevis({ ...devis, lignes: devis.lignes.filter((_, j) => j !== i) });
                  setModifie(true);
                }}
                className="justify-self-end rounded-full px-3 py-2 text-sm text-doux hover:text-rose"
                aria-label={`Supprimer la ligne ${l.libelle}`}
              >
                Supprimer
              </button>
            )}
          </div>
        ))}
      </div>

      {!envoye && (
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            className="rounded-full border border-sable bg-white px-4 py-2 text-sm text-taupe"
            onClick={() => {
              setDevis({ ...devis, lignes: [...devis.lignes, { libelle: "", quantite: 1, prix_unitaire: null }] });
              setModifie(true);
            }}
          >
            + Ligne libre
          </button>
          {options.length > 0 && (
            <select
              aria-label="Ajouter une option"
              value=""
              onChange={(e) => {
                const o = options.find((x) => String(x.id) === e.target.value);
                if (!o) return;
                setDevis({ ...devis, lignes: [...devis.lignes, { libelle: o.libelle, quantite: 1, prix_unitaire: Number(o.prix) }] });
                setModifie(true);
              }}
              className="rounded-full border border-sable bg-white px-4 py-2 text-sm text-taupe"
            >
              <option value="">+ Option de la grille…</option>
              {options.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.libelle} ({formatPrix(Number(o.prix))} {o.unite})
                </option>
              ))}
            </select>
          )}
        </div>
      )}

      <label className="mt-4 block text-sm text-taupe">
        Message au client
        <textarea
          rows={3}
          value={devis.message ?? ""}
          disabled={envoye}
          onChange={(e) => {
            setDevis({ ...devis, message: e.target.value });
            setModifie(true);
          }}
          placeholder="Ex. : Merci pour votre demande, voici notre proposition…"
          className="mt-1 w-full rounded-xl border border-sable bg-white p-3"
        />
      </label>

      <div className="mt-4 rounded-xl bg-white p-4 text-right">
        <p className="font-serif text-3xl text-encre">{formatPrix(total)}</p>
        <p className="text-sm text-or-fonce">
          Acompte {devis.acompte_pourcent} % : {formatPrix(acompte)}
        </p>
      </div>

      {message && <p className="mt-3 text-sm text-taupe" role="status">{message}</p>}

      {!envoye && (
        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={() => sauvegarder()} disabled={!modifie || etat !== ""} className={boutonContour}>
            {etat === "sauvegarde" ? "Enregistrement…" : "Enregistrer le brouillon"}
          </button>
          {!confirmer ? (
            <button
              type="button"
              onClick={() => setConfirmer(true)}
              disabled={!devisComplet(devis.lignes) || annulee || etat !== ""}
              className={boutonPlein}
            >
              Valider le devis
            </button>
          ) : (
            <div className="rounded-2xl border border-taupe bg-white p-3 text-sm">
              <p>Valider ce devis de {formatPrix(total)} ? Le client le verra dans son compte et il ne pourra plus être modifié.</p>
              <div className="mt-2 flex gap-2">
                <button type="button" onClick={() => setConfirmer(false)} className="rounded-full border border-sable px-4 py-2">
                  Retour
                </button>
                <button type="button" onClick={envoyer} disabled={etat !== ""} className="rounded-full bg-taupe px-4 py-2 text-ivoire">
                  {etat === "envoi" ? "Validation…" : "Oui, valider"}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
      {!envoye && annulee && <p className="mt-2 text-right text-xs text-doux">Cette demande est annulée.</p>}
    </section>
  );
}
