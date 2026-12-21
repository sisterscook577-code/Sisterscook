import Image from "next/image";
import Link from "next/link";
import { SITE } from "@/lib/contenu";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-sable bg-creme">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.2fr_1fr_1fr]">
        <div className="flex items-start gap-4">
          <Image src="/logo.jpg" alt="" width={72} height={72} className="size-16 rounded-full" />
          <div>
            <p className="font-serif text-2xl uppercase tracking-[0.2em] text-taupe">Sistercook</p>
            <p className="mt-1 text-sm text-doux">{SITE.accroche}</p>
          </div>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-or-fonce">Commander</p>
          <ul className="mt-4 space-y-2 text-sm text-taupe">
            <li><Link className="hover:text-encre" href="/sucre/personnaliser">Personnaliser un gâteau</Link></li>
            <li><Link className="hover:text-encre" href="/sale">Menu traiteur salé</Link></li>
            <li><Link className="hover:text-encre" href="/contact">Informations commandes</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-or-fonce">Suivre</p>
          <ul className="mt-4 space-y-2 text-sm text-taupe">
            <li>
              <a className="hover:text-encre" href={SITE.instagram} target="_blank" rel="noopener noreferrer">
                Instagram {SITE.instagramPseudo}
              </a>
            </li>
            <li><Link className="hover:text-encre" href="/galerie">Galerie</Link></li>
            <li><Link className="hover:text-encre" href="/a-propos">À propos</Link></li>
          </ul>
        </div>
      </div>
      <p className="border-t border-sable pb-20 pt-5 text-center text-xs tracking-wide text-doux">
        © SISTERCOOK · Fait main avec amour
      </p>
    </footer>
  );
}
