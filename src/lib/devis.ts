import { SITE, SUCRE, formatPrix } from "@/lib/contenu";
import { dateFr } from "@/lib/dates";

export type LigneDevis = { libelle: string; quantite: number; prix_unitaire: number | null };
export type PrixGateau = { id?: number; type: string; parts_min: number; parts_max: number; prix: number; remarque?: string | null };
export type PrixOption = { id?: number; libelle: string; prix: number; unite: string; remarque?: string | null };

export function totalDevis(lignes: LigneDevis[]) {
  return Math.round(lignes.reduce((s, l) => s + (l.prix_unitaire ?? 0) * (l.quantite || 0), 0) * 100) / 100;
}

export function devisComplet(lignes: LigneDevis[]) {
  return lignes.length > 0 && lignes.every((l) => l.libelle.trim() && typeof l.prix_unitaire === "number" && l.quantite > 0);
}

/** Pré-remplit un devis à partir de la demande et de la grille de prix. Aucun prix n'est inventé. */
export function preremplir(
  details: { type?: string; parts?: number | null; saveur?: string; saveurAutre?: string },
  mode: string,
  grille: PrixGateau[],
  options: PrixOption[],
): LigneDevis[] {
  const nomType = SUCRE.typesGateau.find((t) => t.id === details.type)?.nom ?? "Gâteau personnalisé";
  const parts = details.parts ?? null;
  const tarif = parts ? grille.find((p) => p.type === details.type && parts >= p.parts_min && parts <= p.parts_max) : undefined;
  const saveur = details.saveur === "Autre" ? details.saveurAutre : details.saveur;
  const lignes: LigneDevis[] = [
    {
      libelle: `${nomType}${parts ? ` · ${parts} parts` : ""}${saveur ? ` · ${saveur}` : ""}`,
      quantite: 1,
      prix_unitaire: tarif ? Number(tarif.prix) : null,
    },
  ];
  if (mode === "livraison") {
    const livraison = options.find((o) => o.libelle.toLowerCase().includes("livraison"));
    lignes.push({ libelle: "Livraison", quantite: 1, prix_unitaire: livraison ? Number(livraison.prix) : null });
  }
  return lignes;
}

export function htmlDevis(opts: {
  prenom: string;
  dateEvenement: string;
  lignes: LigneDevis[];
  total: number;
  acomptePourcent: number;
  message?: string | null;
}) {
  const esc = (v: unknown) =>
    String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
  const acompte = Math.round(opts.total * opts.acomptePourcent) / 100;
  const lignes = opts.lignes
    .map(
      (l) =>
        `<tr><td style="padding:8px 8px 8px 0;border-bottom:1px solid #eee4d8">${esc(l.libelle)}</td><td style="padding:8px;text-align:center;border-bottom:1px solid #eee4d8">${l.quantite}</td><td style="padding:8px 0;text-align:right;border-bottom:1px solid #eee4d8">${formatPrix((l.prix_unitaire ?? 0) * l.quantite)}</td></tr>`,
    )
    .join("");
  return (
    `<div style="max-width:600px;margin:auto;font-family:Arial,sans-serif;color:#3b302c;padding:24px">` +
    `<p style="font-family:Georgia,serif;font-size:22px;letter-spacing:4px;color:#5a4c47;text-align:center">Sisterscook</p>` +
    `<p>Bonjour ${esc(opts.prenom)},</p>` +
    `<p>Voici votre devis pour votre gâteau du <strong>${esc(dateFr(opts.dateEvenement))}</strong>.</p>` +
    (opts.message ? `<p style="white-space:pre-line">${esc(opts.message)}</p>` : "") +
    `<table style="width:100%;border-collapse:collapse;font-size:14px;margin:16px 0"><tr style="color:#8a7a72;font-size:12px;text-transform:uppercase"><td>Désignation</td><td style="text-align:center">Qté</td><td style="text-align:right">Montant</td></tr>${lignes}` +
    `<tr><td colspan="2" style="padding-top:12px"><strong>Total</strong></td><td style="padding-top:12px;text-align:right"><strong>${formatPrix(opts.total)}</strong></td></tr>` +
    `<tr><td colspan="2" style="color:#957646">Acompte à verser (${opts.acomptePourcent} %)</td><td style="text-align:right;color:#957646">${formatPrix(acompte)}</td></tr></table>` +
    `<p style="background:#f7f1ea;border-left:3px solid #b4955e;padding:12px 16px">Pour confirmer votre commande, répondez simplement à cet e-mail pour accepter le devis. Votre commande sera validée à réception de l'acompte de ${opts.acomptePourcent} %. Aucun paiement ne se fait en ligne.</p>` +
    `<p style="white-space:pre-line">${esc(SITE.emailClient.signature)}</p></div>`
  );
}
