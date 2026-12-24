"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { usePanier } from "@/components/panier/PanierContext";

const LIENS = [
  { href: "/reserver", label: "Réserver" },
  { href: "/sucre", label: "Sucré" },
  { href: "/sale", label: "Salé" },
  { href: "/galerie", label: "Galerie" },
  { href: "/a-propos", label: "À propos" },
  { href: "/contact", label: "Contact" },
];

export function Header() {
  const pathname = usePathname();
  const [ouvert, setOuvert] = useState(false);
  const { nombrePieces, pret } = usePanier();

  useEffect(() => {
    document.body.style.overflow = ouvert ? "hidden" : "";
    const fermer = (e: KeyboardEvent) => e.key === "Escape" && setOuvert(false);
    window.addEventListener("keydown", fermer);
    return () => window.removeEventListener("keydown", fermer);
  }, [ouvert]);

  const actif = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <header className="sticky top-0 z-40 border-b border-sable/80 bg-ivoire/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:h-20 sm:px-6">
        <Link href="/" className="flex items-center gap-3" onClick={() => setOuvert(false)} aria-label="Sisterscook, accueil">
          <Image src="/logo.jpg" alt="" width={56} height={56} priority className="size-11 rounded-full sm:size-14" />
          <span className="hidden font-serif text-xl font-medium tracking-[0.08em] text-taupe min-[400px]:inline sm:text-2xl">
            Sisterscook
          </span>
        </Link>

        <nav aria-label="Navigation principale" className="hidden lg:block">
          <ul className="flex items-center gap-6 xl:gap-9">
            {LIENS.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={actif(l.href) ? "page" : undefined}
                  className={`relative py-2 text-[13px] uppercase tracking-[0.2em] transition-colors hover:text-encre ${
                    actif(l.href) ? "text-encre after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:bg-or" : "text-doux"
                  }`}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1">
          <Link
            href="/compte"
            className="flex size-11 items-center justify-center rounded-full text-taupe transition-colors hover:bg-creme"
            aria-label="Mon compte"
            title="Mon compte"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
              <circle cx="12" cy="8.5" r="3.5" />
              <path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5" />
            </svg>
          </Link>
          <Link
            href="/sale/commande"
            className="relative flex size-11 items-center justify-center rounded-full text-taupe transition-colors hover:bg-creme"
            aria-label={`Panier salé${pret && nombrePieces ? `, ${nombrePieces} pièces` : ""}`}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
              <path d="M5 8h14l-1.2 11.1a1 1 0 0 1-1 .9H7.2a1 1 0 0 1-1-.9L5 8Z" />
              <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
            </svg>
            {pret && nombrePieces > 0 && (
              <span className="absolute right-0.5 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-or px-1 text-[11px] font-normal text-white">
                {nombrePieces}
              </span>
            )}
          </Link>
          <button
            type="button"
            className="flex size-11 items-center justify-center rounded-full text-taupe hover:bg-creme lg:hidden"
            aria-expanded={ouvert}
            aria-controls="menu-mobile"
            aria-label={ouvert ? "Fermer le menu" : "Ouvrir le menu"}
            onClick={() => setOuvert((o) => !o)}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
              {ouvert ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 8h16M4 16h16" />}
            </svg>
          </button>
        </div>
      </div>

      {ouvert && (
        <nav
          id="menu-mobile"
          aria-label="Navigation mobile"
          className="apparition fixed inset-x-0 top-16 z-40 flex h-[calc(100dvh-4rem)] flex-col gap-6 overflow-y-auto bg-ivoire px-6 pb-24 pt-2 sm:top-20 sm:h-[calc(100dvh-5rem)] lg:hidden"
        >
          <ul className="flex flex-col">
            <li>
              <Link href="/" onClick={() => setOuvert(false)} className="block border-b border-sable py-4 font-serif text-3xl text-encre">
                Accueil
              </Link>
            </li>
            {LIENS.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={() => setOuvert(false)}
                  aria-current={actif(l.href) ? "page" : undefined}
                  className={`block border-b border-sable py-4 font-serif text-3xl ${actif(l.href) ? "italic text-or-fonce" : "text-encre"}`}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href="/sucre/personnaliser"
            onClick={() => setOuvert(false)}
            className="mt-auto shrink-0 rounded-full bg-taupe py-4 text-center text-sm uppercase tracking-[0.16em] text-ivoire"
          >
            Personnaliser mon gâteau
          </Link>
        </nav>
      )}
    </header>
  );
}
