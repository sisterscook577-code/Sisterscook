import { SITE } from "@/lib/contenu";

/** Nombre de jours minimum entre la commande et l'événement (modifiable dans content/site.json). */
export const DELAI_MINIMUM = SITE.delaiMinimumJours;

function iso(d: Date) {
  const x = new Date(d);
  x.setMinutes(x.getMinutes() - x.getTimezoneOffset());
  return x.toISOString().slice(0, 10);
}

/** Première date d'événement possible (format AAAA-MM-JJ). */
export function dateMinimum(depuis = new Date()) {
  const d = new Date(depuis);
  d.setDate(d.getDate() + DELAI_MINIMUM);
  return iso(d);
}

export function dateFr(isoDate: string) {
  if (!isoDate) return "";
  const [a, m, j] = isoDate.split("-");
  return `${j}/${m}/${a}`;
}

/** « samedi 9 janvier 2027 » */
export function dateLongue(isoDate: string) {
  const [a, m, j] = isoDate.split("-").map(Number);
  return new Date(a, m - 1, j).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

export const MESSAGE_DELAI = `Les commandes se font au moins ${DELAI_MINIMUM} jours avant l'événement.`;

export function erreurDate(valeur: string): string | undefined {
  if (!valeur) return "Indiquez la date de l'événement.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valeur)) return "Indiquez une date valide.";
  if (valeur < dateMinimum()) return `${MESSAGE_DELAI} Choisissez le ${dateFr(dateMinimum())} ou une date plus tardive.`;
  return undefined;
}
