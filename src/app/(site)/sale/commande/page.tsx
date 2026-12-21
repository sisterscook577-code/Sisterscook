import type { Metadata } from "next";
import { CommandeSale } from "@/components/panier/CommandeSale";
import { Etiquette } from "@/components/ui";
import { receptionActive } from "@/lib/reception";

export const metadata: Metadata = {
  title: "Ma commande salée",
};

export default function PageCommande() {
  return (
    <div className="px-4 pt-10 sm:px-6 sm:pt-14">
      <div className="mx-auto max-w-2xl text-center">
        <Etiquette>Traiteur salé</Etiquette>
        <h1 className="mt-5 font-serif text-4xl font-medium text-encre sm:text-6xl">
          Ma <span className="italic text-or-fonce">commande</span>
        </h1>
      </div>
      <div className="mt-10">
        <CommandeSale envoiActif={receptionActive()} />
      </div>
    </div>
  );
}
