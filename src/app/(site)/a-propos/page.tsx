import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Etiquette, boutonContour, boutonPlein } from "@/components/ui";
import { SITE } from "@/lib/contenu";

export const metadata: Metadata = {
  title: "À propos",
  description: "Sisterscook : deux sœurs passionnées de pâtisseries personnalisées et de traiteur fait maison.",
};

export default function PageAPropos() {
  const a = SITE.aPropos;
  return (
    <>
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pt-12 sm:px-6 sm:pt-16 md:grid-cols-[0.9fr_1.1fr] md:gap-16">
        <Image src="/logo.jpg" alt="Logo Sisterscook" width={1254} height={1254} className="mx-auto h-auto w-64 sm:w-80 md:w-full" />
        <div>
          <Etiquette className="md:justify-start">À propos</Etiquette>
          <h1 className="mt-5 font-serif text-5xl font-medium leading-tight text-encre sm:text-6xl">{a.titre}</h1>
          <p className="mt-6 font-serif text-2xl italic leading-snug text-taupe">{a.intro}</p>
          <div className="mt-6 space-y-4 text-doux">
            {a.paragraphes.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto mt-20 max-w-6xl px-4 sm:px-6">
        <ul className="grid gap-4 md:grid-cols-3">
          {a.valeurs.map((v) => (
            <li key={v.titre} className="rounded-[2rem] bg-creme px-8 py-10 text-center">
              <h2 className="font-serif text-3xl text-encre">{v.titre}</h2>
              <p className="mt-3 text-doux">{v.texte}</p>
            </li>
          ))}
        </ul>
        <div className="mt-12 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/sucre/personnaliser" className={boutonPlein}>Personnaliser mon gâteau</Link>
          <Link href="/sale" className={boutonContour}>Voir le menu salé</Link>
        </div>
      </section>
    </>
  );
}
