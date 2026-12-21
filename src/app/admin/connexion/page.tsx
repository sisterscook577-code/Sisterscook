import type { Metadata } from "next";
import { Suspense } from "react";
import { FormulaireConnexion } from "@/components/admin/FormulaireConnexion";

export const metadata: Metadata = { title: "Connexion" };

export default function PageConnexion() {
  return (
    <div className="mx-auto mt-10 max-w-sm">
      <Suspense>
        <FormulaireConnexion />
      </Suspense>
    </div>
  );
}
