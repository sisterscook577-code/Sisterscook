import { EMAIL_RE, TEL_RE } from "@/lib/demandeGateau";
import { erreurDate } from "@/lib/dates";

export { dateFr } from "@/lib/dates";

export type InfosCommande = {
  date: string;
  personnes: string;
  evenement: string;
  nom: string;
  telephone: string;
  email: string;
  mode: "" | "retrait" | "livraison";
  adresse: string;
  demandes: string;
};

export const INFOS_VIDES: InfosCommande = {
  date: "",
  personnes: "",
  evenement: "",
  nom: "",
  telephone: "",
  email: "",
  mode: "",
  adresse: "",
  demandes: "",
};

export const TYPES_EVENEMENT = ["Anniversaire", "Baptême", "Mariage", "Baby shower", "Fête de famille", "Professionnel", "Autre"];

export function validerInfos(i: InfosCommande): Partial<Record<keyof InfosCommande, string>> {
  const e: Partial<Record<keyof InfosCommande, string>> = {};
  e.date = erreurDate(i.date);
  const n = parseInt(i.personnes, 10);
  if (!Number.isFinite(n) || n < 1) e.personnes = "Indiquez le nombre de personnes.";
  if (!i.evenement.trim()) e.evenement = "Indiquez le type d'événement.";
  if (i.nom.trim().length < 2) e.nom = "Indiquez votre nom et prénom.";
  if (!TEL_RE.test(i.telephone.trim())) e.telephone = "Indiquez un numéro de téléphone valide.";
  if (!EMAIL_RE.test(i.email.trim())) e.email = "Indiquez une adresse e-mail valide, par exemple prenom@mail.fr.";
  if (!i.mode) e.mode = "Choisissez retrait ou livraison.";
  if (i.mode === "livraison" && i.adresse.trim().length < 6) e.adresse = "Indiquez l'adresse de livraison.";
  return e;
}

