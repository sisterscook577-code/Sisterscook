import type { Metadata } from "next";
import { Suspense } from "react";
import { EspaceClient } from "@/components/compte/EspaceClient";
import { Etiquette } from "@/components/ui";

export const metadata: Metadata = { title: "Mon compte", robots: { index: false } };

export default function PageCompte() {
  return (
    <div className="mx-auto max-w-3xl px-4 pb-20 pt-12 sm:px-6 sm:pt-16">
      <div className="text-center">
        <Etiquette>Mon compte</Etiquette>
        <h1 className="mt-5 font-serif text-5xl font-medium text-encre">Votre espace</h1>
      </div>
      <div className="mt-10">
        <Suspense fallback={<div className="h-72 animate-pulse rounded-[1.75rem] bg-creme" />}>
          <EspaceClient />
        </Suspense>
      </div>
    </div>
  );
}
