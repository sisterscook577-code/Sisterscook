import type { Metadata } from "next";
import { Photo } from "@/components/Photo";
import { Etiquette } from "@/components/ui";
import { BarrePanier } from "@/components/panier/BarrePanier";
import { Quantite } from "@/components/panier/Quantite";
import { SALE, formatPrix } from "@/lib/contenu";

export const metadata: Metadata = {
  title: "Traiteur salé",
  description: `Mini burgers, mini pizzas, wraps, verrines… Composez votre plateau salé en ligne, à partir de ${SALE.minimumParReference} pièces par référence.`,
};

export default function PageSale() {
  return (
    <>
      <section className="mx-auto max-w-3xl px-4 pt-12 text-center sm:px-6 sm:pt-16">
        <Etiquette>Traiteur salé</Etiquette>
        <h1 className="mt-5 font-serif text-5xl font-medium leading-tight text-encre sm:text-6xl">
          Le menu <span className="italic text-or-fonce">salé</span>
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-doux">{SALE.introduction}</p>
        <p className="mt-3 text-sm text-taupe">
          Minimum <strong className="font-normal text-encre">{SALE.minimumParReference} pièces</strong> par référence · Prix à la pièce
        </p>
      </section>

      <section aria-label="Menu" className="mx-auto mt-12 grid max-w-6xl gap-x-6 gap-y-10 px-4 pb-16 sm:grid-cols-2 sm:px-6 lg:grid-cols-3">
        {SALE.produits.map((p, i) => (
          <article key={p.id} className="apparition flex flex-col" style={{ animationDelay: `${i * 50}ms` }}>
            <div className="relative aspect-[4/3] overflow-hidden rounded-[1.5rem]">
              <Photo src={p.image} alt={p.nom} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />
            </div>
            <div className="mt-4 flex items-baseline justify-between gap-4 border-b border-sable pb-2">
              <h2 className="font-serif text-2xl font-medium uppercase tracking-[0.06em] text-taupe">{p.nom}</h2>
              <p className="shrink-0 font-serif text-2xl italic text-taupe">
                {typeof p.prix === "number" ? formatPrix(p.prix) : <span className="text-base not-italic text-doux">Prix sur demande</span>}
              </p>
            </div>
            {p.description && <p className="mt-2 text-sm text-doux">{p.description}</p>}
            <div className="mt-4 flex items-center justify-between gap-3">
              <span className="text-xs uppercase tracking-[0.14em] text-doux">la pièce</span>
              <Quantite id={p.id} nom={p.nom} />
            </div>
          </article>
        ))}
      </section>
      <BarrePanier />
    </>
  );
}
