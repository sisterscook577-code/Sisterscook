import site from "@/content/site.json";
import sucre from "@/content/sucre.json";
import sale from "@/content/sale.json";
import galerie from "@/content/galerie.json";

export type ProduitSale = {
  id: string;
  nom: string;
  description: string;
  prix: number | null;
  image: string;
};

export type PhotoGalerie = { image: string; categorie: string; legende?: string };

export const SITE = site;
export const SUCRE = sucre;
export const SALE = sale as { minimumParReference: number; introduction: string; produits: ProduitSale[] };
export const GALERIE = galerie as { categories: string[]; photos: PhotoGalerie[] };

export function formatPrix(montant: number) {
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(montant);
}
