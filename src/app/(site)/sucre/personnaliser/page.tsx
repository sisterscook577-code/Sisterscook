import type { Metadata } from "next";
import { Suspense } from "react";
import { FormulaireGateau } from "@/components/formulaire/FormulaireGateau";
import { Etiquette } from "@/components/ui";
import { receptionActive } from "@/lib/reception";

export const metadata: Metadata = {
  title: "Personnaliser mon gâteau",
  description: "Décrivez votre gâteau, joignez vos photos d'inspiration et recevez un devis personnalisé.",
};

export default function PagePersonnaliser() {
  const envoiActif = receptionActive();
  return (
    <div className="px-4 pt-10 sm:px-6 sm:pt-14">
      <div className="mx-auto max-w-2xl text-center">
        <Etiquette>Demande de devis</Etiquette>
        <h1 className="mt-5 font-serif text-4xl font-medium leading-tight text-encre sm:text-6xl">
          Personnaliser <span className="italic text-or-fonce">mon gâteau</span>
        </h1>
        <p className="mt-4 text-doux">
          Quelques minutes suffisent. Les champs marqués d&apos;une <span className="text-rose">*</span> sont obligatoires.
        </p>
      </div>
      <div className="mt-10">
        <Suspense fallback={<div className="mx-auto h-96 max-w-2xl animate-pulse rounded-[2rem] bg-creme" />}>
          <FormulaireGateau envoiActif={envoiActif} />
        </Suspense>
      </div>
    </div>
  );
}
