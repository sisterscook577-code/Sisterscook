import Image from "next/image";
import Link from "next/link";
import { Photo } from "@/components/Photo";
import { Etiquette, TitreSection, boutonContour, boutonPlein } from "@/components/ui";
import { GALERIE, SITE } from "@/lib/contenu";

const UNIVERS = [
  {
    href: "/sucre",
    titre: "Sucré",
    texte: "Gâteaux personnalisés, cake design et créations gourmandes.",
    action: "Découvrir & personnaliser",
    image: SITE.imagesUnivers.sucre,
    alt: "Gâteau personnalisé Sisterscook",
  },
  {
    href: "/sale",
    titre: "Salé",
    texte: "Mignardises salées, pièces apéritives et buffets.",
    action: "Voir le menu & commander",
    image: SITE.imagesUnivers.sale,
    alt: "Buffet salé Sisterscook",
  },
];

export default function Accueil() {
  const apercu = GALERIE.photos.slice(0, 4);

  return (
    <>
      <section className="mx-auto max-w-6xl px-4 pb-10 pt-8 text-center sm:px-6 sm:pt-14">
        <Image
          src="/logo.jpg"
          alt="Sisterscook, logo : deux sœurs de dos avec un fouet et une poche à douille"
          width={1254}
          height={1254}
          priority
          className="apparition mx-auto h-auto w-52 sm:w-64"
        />
        <h1 className="sr-only">Sisterscook, pâtisseries personnalisées et traiteur</h1>
        <p className="apparition mx-auto mt-6 max-w-xl font-serif text-2xl italic leading-snug text-taupe [animation-delay:120ms] sm:text-3xl">
          {SITE.accroche}
        </p>
        <Link href="/reserver" className={`${boutonPlein} apparition mt-7 [animation-delay:160ms]`}>
          Réserver une date
        </Link>
        <Etiquette className="apparition mt-10 [animation-delay:200ms]">Choisissez votre univers</Etiquette>
      </section>

      <section aria-label="Nos deux univers" className="mx-auto grid max-w-6xl gap-4 px-4 sm:grid-cols-2 sm:gap-6 sm:px-6">
        {UNIVERS.map((u, i) => (
          <Link
            key={u.href}
            href={u.href}
            className="apparition group relative block aspect-[4/5] overflow-hidden rounded-[2rem] sm:aspect-[3/4]"
            style={{ animationDelay: `${260 + i * 100}ms` }}
          >
            <Photo
              src={u.image}
              alt={u.alt}
              sizes="(min-width: 640px) 50vw, 100vw"
              priority
              className="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />
            <div className="absolute inset-x-4 bottom-4 flex min-h-44 flex-col items-center justify-center rounded-3xl bg-ivoire/88 px-6 py-6 text-center backdrop-blur-sm sm:inset-x-6 sm:bottom-6 sm:min-h-52 sm:py-8">
              <h2 className="font-serif text-4xl font-medium uppercase tracking-[0.2em] text-taupe sm:text-5xl">{u.titre}</h2>
              <p className="mx-auto mt-2 max-w-xs text-sm text-doux sm:min-h-[3em] sm:text-base">{u.texte}</p>
              <span className="mt-4 inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-or-fonce">
                {u.action}
                <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
              </span>
            </div>
          </Link>
        ))}
      </section>

      <section className="mx-auto mt-24 max-w-3xl px-4 text-center sm:px-6">
        <TitreSection etiquette="La maison" titre={SITE.aPropos.titre} intro={SITE.aPropos.intro} />
        <Link href="/a-propos" className={`${boutonContour} mt-8`}>
          Notre histoire
        </Link>
      </section>

      <section className="mt-24 bg-creme py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <TitreSection etiquette="Comment commander" titre="Simple comme un gâteau" />
          <ol className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              ["Choisissez", "Personnalisez votre gâteau étape par étape, ou composez votre plateau salé dans le panier."],
              ["Envoyez", "Votre demande nous parvient avec vos photos d'inspiration et toutes vos précisions."],
              ["Confirmez", "Nous revenons vers vous avec un devis. La commande est validée après acceptation et acompte."],
            ].map(([t, d], i) => (
              <li key={t} className="rounded-3xl bg-ivoire p-8 text-center">
                <span className="font-serif text-5xl italic text-or">{i + 1}</span>
                <h3 className="mt-2 font-serif text-2xl text-encre">{t}</h3>
                <p className="mt-2 text-sm text-doux">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto mt-24 max-w-6xl px-4 sm:px-6">
        <TitreSection etiquette="Galerie" titre="Nos réalisations" />
        {apercu.length > 0 ? (
          <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
            {apercu.map((p) => (
              <div key={p.image} className="relative aspect-square overflow-hidden rounded-2xl">
                <Photo src={p.image} alt={p.legende || p.categorie} sizes="(min-width: 768px) 25vw, 50vw" />
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-6 text-center text-doux">Retrouvez toutes nos créations sur la galerie et sur Instagram.</p>
        )}
        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/galerie" className={boutonContour}>Voir la galerie</Link>
          <a href={SITE.instagram} target="_blank" rel="noopener noreferrer" className={boutonContour}>
            Instagram {SITE.instagramPseudo}
          </a>
        </div>
      </section>
    </>
  );
}
