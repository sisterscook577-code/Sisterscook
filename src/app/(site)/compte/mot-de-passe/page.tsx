import type { Metadata } from "next";
import { NouveauMotDePasse } from "@/components/compte/NouveauMotDePasse";

export const metadata: Metadata = { title: "Choisir un mot de passe", robots: { index: false } };

export default function PageMotDePasse() {
  return (
    <div className="mx-auto max-w-md px-4 pb-20 pt-12 sm:pt-16">
      <h1 className="text-center font-serif text-4xl font-medium text-encre">Choisir un mot de passe</h1>
      <div className="mt-8">
        <NouveauMotDePasse />
      </div>
    </div>
  );
}
