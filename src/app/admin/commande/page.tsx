import type { Metadata } from "next";
import { Suspense } from "react";
import { FicheCommande } from "@/components/admin/FicheCommande";

export const metadata: Metadata = { title: "Commande" };

export default function PageCommande() {
  return (
    <Suspense fallback={<div className="h-60 animate-pulse rounded-2xl bg-creme" />}>
      <FicheCommande />
    </Suspense>
  );
}
