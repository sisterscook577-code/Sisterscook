import type { Metadata } from "next";
import Link from "next/link";
import { FormulaireContact } from "@/components/FormulaireContact";
import { Etiquette, boutonContour } from "@/components/ui";
import { SITE } from "@/lib/contenu";
import { envoiConfigure } from "@/lib/envoi";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contactez Sisterscook pour une commande de gâteau personnalisé ou de traiteur salé.",
};

export default function PageContact() {
  const coordonnees = [
    SITE.email && { label: "E-mail", valeur: SITE.email, href: `mailto:${SITE.email}` },
    SITE.telephone && { label: "Téléphone", valeur: SITE.telephone, href: `tel:${SITE.telephone.replace(/\s/g, "")}` },
    SITE.zone && { label: "Zone", valeur: SITE.zone },
  ].filter(Boolean) as { label: string; valeur: string; href?: string }[];

  return (
    <div className="mx-auto max-w-6xl px-4 pt-12 sm:px-6 sm:pt-16">
      <div className="text-center">
        <Etiquette>Contact</Etiquette>
        <h1 className="mt-5 font-serif text-5xl font-medium text-encre sm:text-6xl">
          Parlons de <span className="italic text-or-fonce">votre événement</span>
        </h1>
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-8">
          <section className="rounded-[2rem] bg-creme p-6 sm:p-8">
            <h2 className="font-serif text-3xl text-encre">Nous suivre</h2>
            <a href={SITE.instagram} target="_blank" rel="noopener noreferrer" className={`${boutonContour} mt-5 w-full`}>
              Instagram {SITE.instagramPseudo}
            </a>
            {coordonnees.length > 0 && (
              <dl className="mt-6 space-y-3">
                {coordonnees.map((c) => (
                  <div key={c.label}>
                    <dt className="text-xs uppercase tracking-[0.2em] text-or-fonce">{c.label}</dt>
                    <dd className="text-encre">{c.href ? <a href={c.href} className="hover:underline">{c.valeur}</a> : c.valeur}</dd>
                  </div>
                ))}
              </dl>
            )}
          </section>

          <section className="rounded-[2rem] border border-sable p-6 sm:p-8">
            <h2 className="font-serif text-3xl text-encre">Informations commandes</h2>
            <ul className="mt-5 space-y-3 text-taupe">
              {SITE.infosCommande.map((i) => (
                <li key={i} className="flex gap-3">
                  <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-or" aria-hidden="true" />
                  {i}
                </li>
              ))}
              <li className="flex gap-3">
                <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-or" aria-hidden="true" />
                Les commandes se font au moins {SITE.delaiMinimumJours} jours avant l&apos;événement.
              </li>
            </ul>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link href="/sucre/personnaliser" className="text-sm uppercase tracking-[0.14em] text-or-fonce hover:text-encre">Personnaliser un gâteau →</Link>
              <Link href="/sale" className="text-sm uppercase tracking-[0.14em] text-or-fonce hover:text-encre">Menu salé →</Link>
            </div>
          </section>
        </div>

        <section aria-label="Formulaire de contact">
          <FormulaireContact envoiActif={envoiConfigure()} />
        </section>
      </div>
    </div>
  );
}
