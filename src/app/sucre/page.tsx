import type { Metadata } from "next";
import Link from "next/link";
import { Photo } from "@/components/Photo";
import { Etiquette, boutonPlein } from "@/components/ui";
import { SUCRE } from "@/lib/contenu";

export const metadata: Metadata = {
  title: "Univers sucré",
  description: "Layer cakes, bento cakes, number cakes, cake design et créations sur mesure. Personnalisez votre gâteau en ligne.",
};

export default function PageSucre() {
  return (
    <>
      <section className="mx-auto max-w-3xl px-4 pb-4 pt-12 text-center sm:px-6 sm:pt-16">
        <Etiquette>Univers sucré</Etiquette>
        <h1 className="mt-5 font-serif text-5xl font-medium leading-tight text-encre sm:text-6xl">
          Des gâteaux <span className="italic text-or-fonce">à votre image</span>
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-doux">
          Chaque création est unique et imaginée selon vos envies : thème, couleurs, saveurs et décoration.
        </p>
        <div className="mx-auto mt-8 max-w-xl rounded-2xl border border-or/30 bg-creme px-5 py-4 text-sm text-taupe">
          <strong className="font-normal text-encre">Commandes sur confirmation.</strong> Vous nous envoyez une demande, nous
          l&apos;étudions et vous transmettons un devis personnalisé. La commande est validée après acceptation du devis et
          versement de l&apos;acompte.
        </div>
      </section>

      <section aria-label="Nos créations sucrées" className="mx-auto mt-12 grid max-w-6xl gap-x-6 gap-y-14 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-3">
        {SUCRE.categories.map((c, i) => {
          const type = SUCRE.typesGateau.some((t) => t.id === c.id) ? c.id : "autre";
          return (
            <article key={c.id} className="apparition flex flex-col" style={{ animationDelay: `${i * 70}ms` }}>
              <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem]">
                <Photo src={c.image} alt={c.nom} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />
              </div>
              <h2 className="mt-5 font-serif text-3xl font-medium leading-tight text-encre">{c.nom}</h2>
              <p className="mt-2 flex-1 text-doux">{c.description}</p>
              <Link href={`/sucre/personnaliser?type=${type}`} className={`${boutonPlein} mt-5 self-start`}>
                Personnaliser ma commande
              </Link>
            </article>
          );
        })}
      </section>

      <section className="mx-auto mt-24 max-w-4xl px-4 sm:px-6">
        <div className="rounded-[2rem] bg-creme px-6 py-12 text-center sm:px-12">
          <Etiquette>Goûts</Etiquette>
          <h2 className="mt-4 font-serif text-4xl font-medium text-encre">Nos saveurs</h2>
          <ul className="mx-auto mt-8 grid max-w-2xl gap-x-10 gap-y-3 text-left font-serif text-xl text-taupe sm:grid-cols-2">
            {SUCRE.saveurs.map((s) => (
              <li key={s} className="flex items-baseline gap-3 border-b border-sable pb-2">
                <span className="size-1.5 shrink-0 translate-y-[-3px] rounded-full bg-or" aria-hidden="true" />
                {s}
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-doux">Une autre envie ? Précisez-la dans votre demande.</p>
          <Link href="/sucre/personnaliser" className={`${boutonPlein} mt-8`}>
            Créer ma demande de gâteau
          </Link>
        </div>
      </section>
    </>
  );
}
