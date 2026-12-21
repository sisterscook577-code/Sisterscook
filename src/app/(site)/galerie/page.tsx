import type { Metadata } from "next";
import { Galerie } from "@/components/Galerie";
import { Etiquette } from "@/components/ui";
import { GALERIE } from "@/lib/contenu";

export const metadata: Metadata = {
  title: "Galerie",
  description: "Gâteaux, cake design, bento cakes, number cakes, salé, buffets et événements : découvrez nos réalisations.",
};

export default function PageGalerie() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-12 sm:px-6 sm:pt-16">
      <div className="text-center">
        <Etiquette>Galerie</Etiquette>
        <h1 className="mt-5 font-serif text-5xl font-medium text-encre sm:text-6xl">
          Nos <span className="italic text-or-fonce">réalisations</span>
        </h1>
      </div>
      <Galerie categories={GALERIE.categories} photos={GALERIE.photos} />
    </div>
  );
}
