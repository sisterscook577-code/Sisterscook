import { SUCRE } from "@/lib/contenu";
import { dateFr, erreurDate } from "@/lib/dates";

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const TEL_RE = /^[+\d][\d\s.\-()]{7,}$/;

export type DemandeGateau = {
  type: string;
  parts: number | null;
  partsPrecision: string;
  modele: string;
  theme: string;
  texte: string;
  decorations: string;
  couleurs: string[];
  couleursPerso: string;
  style: string;
  styleAutre: string;
  saveur: string;
  saveurAutre: string;
  date: string;
  occasion: string;
  occasionAutre: string;
  prenomAge: string;
  infosEvenement: string;
  nom: string;
  email: string;
  telephone: string;
  mode: "" | "retrait" | "livraison";
  adresse: string;
  precisions: string;
};

export const VIDE: DemandeGateau = {
  type: "",
  parts: null,
  partsPrecision: "",
  modele: "",
  theme: "",
  texte: "",
  decorations: "",
  couleurs: [],
  couleursPerso: "",
  style: "",
  styleAutre: "",
  saveur: "",
  saveurAutre: "",
  date: "",
  occasion: "",
  occasionAutre: "",
  prenomAge: "",
  infosEvenement: "",
  nom: "",
  email: "",
  telephone: "",
  mode: "",
  adresse: "",
  precisions: "",
};

export const ETAPES = ["Gâteau", "Inspiration", "Couleurs & style", "Saveur", "Événement", "Coordonnées", "Récapitulatif"];
export const MAX_PHOTOS = 8;

export type Erreurs = Partial<Record<keyof DemandeGateau | "photos", string>>;

export function valider(etape: number, d: DemandeGateau): Erreurs {
  const e: Erreurs = {};
  if (etape === 0) {
    if (!d.type) e.type = "Choisissez un type de gâteau.";
    if (!d.parts) e.parts = "Indiquez le nombre de parts.";
  }
  if (etape === 1 && d.modele.trim().length < 5) e.modele = "Décrivez en quelques mots le modèle souhaité.";
  if (etape === 2) {
    if (!d.style) e.style = "Choisissez un style.";
    if (d.style === "Autre" && !d.styleAutre.trim()) e.styleAutre = "Précisez le style recherché.";
  }
  if (etape === 3) {
    if (!d.saveur) e.saveur = "Choisissez une saveur.";
    if (d.saveur === "Autre" && !d.saveurAutre.trim()) e.saveurAutre = "Précisez la saveur souhaitée.";
  }
  if (etape === 4) {
    e.date = erreurDate(d.date);
    if (!d.occasion) e.occasion = "Choisissez l'occasion.";
    if (d.occasion === "Autre" && !d.occasionAutre.trim()) e.occasionAutre = "Précisez l'occasion.";
  }
  if (etape === 5) {
    if (d.nom.trim().length < 2) e.nom = "Indiquez votre nom et prénom.";
    if (!EMAIL_RE.test(d.email.trim())) e.email = "Indiquez une adresse e-mail valide, par exemple prenom@mail.fr.";
    if (!TEL_RE.test(d.telephone.trim())) e.telephone = "Indiquez un numéro de téléphone valide.";
    if (!d.mode) e.mode = "Choisissez retrait ou livraison.";
    if (d.mode === "livraison" && d.adresse.trim().length < 6) e.adresse = "Indiquez l'adresse de livraison.";
  }
  return e;
}

function nomType(id: string) {
  return SUCRE.typesGateau.find((t) => t.id === id)?.nom ?? id;
}

export function resume(d: DemandeGateau): [string, string][] {
  return [
    ["Type de gâteau", nomType(d.type)],
    ["Nombre de parts", d.parts ? `${d.parts} parts${d.partsPrecision ? ` (${d.partsPrecision})` : ""}` : ""],
    ["Modèle souhaité", d.modele],
    ["Thème", d.theme],
    ["Texte à inscrire", d.texte],
    ["Décorations", d.decorations],
    ["Couleurs", [...d.couleurs, d.couleursPerso].filter(Boolean).join(", ")],
    ["Style", d.style === "Autre" ? `Autre : ${d.styleAutre}` : d.style],
    ["Saveur", d.saveur === "Autre" ? `Autre : ${d.saveurAutre}` : d.saveur],
    ["Date souhaitée", dateFr(d.date)],
    ["Occasion", d.occasion === "Autre" ? `Autre : ${d.occasionAutre}` : d.occasion],
    ["Prénom ou âge à inscrire", d.prenomAge],
    ["Infos sur l'événement", d.infosEvenement],
    ["Nom et prénom", d.nom],
    ["E-mail", d.email],
    ["Téléphone", d.telephone],
    ["Récupération", d.mode === "livraison" ? `Livraison : ${d.adresse}` : d.mode === "retrait" ? "Retrait" : ""],
    ["Précisions supplémentaires", d.precisions],
  ].filter(([, v]) => v && String(v).trim()) as [string, string][];
}

