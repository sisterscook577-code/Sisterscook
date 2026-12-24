import type { Metadata } from "next";
import { Reservation } from "@/components/Reservation";
import { Etiquette } from "@/components/ui";

export const metadata: Metadata = {
  title: "Réserver une date",
  description: "Choisissez la date de votre événement parmi les dates disponibles, puis décrivez le gâteau souhaité.",
};

export default function PageReserver() {
  return (
    <div className="px-4 pt-10 sm:px-6 sm:pt-14">
      <div className="mx-auto max-w-2xl text-center">
        <Etiquette>Réservation</Etiquette>
        <h1 className="mt-5 font-serif text-4xl font-medium leading-tight text-encre sm:text-6xl">
          Un gâteau <span className="italic text-or-fonce">pour quelle date ?</span>
        </h1>
        <p className="mt-4 text-doux">Choisissez votre date, puis décrivez-nous le gâteau de vos envies.</p>
      </div>
      <div className="mt-10">
        <Reservation />
      </div>
    </div>
  );
}
