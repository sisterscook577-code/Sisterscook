"use client";

import Link from "next/link";
import { useState } from "react";
import { CalendrierDates } from "@/components/CalendrierDates";
import { boutonPlein } from "@/components/ui";
import { MESSAGE_DELAI, dateLongue } from "@/lib/dates";
import { useDatesBloquees } from "@/lib/useDatesBloquees";

export function Reservation() {
  const [choisie, setChoisie] = useState("");
  const bloquees = useDatesBloquees();
  // La liste des dates complètes peut arriver après le premier clic.
  const date = bloquees.includes(choisie) ? "" : choisie;

  return (
    <div className="mx-auto max-w-lg">
      <CalendrierDates id="date-reservation" valeur={date} onChange={setChoisie} bloquees={bloquees} />
      <p className="mt-3 text-center text-xs text-doux">{MESSAGE_DELAI}</p>
      {date ? (
        <div className="apparition mt-6 flex flex-col items-center gap-4 text-center">
          <Link href={`/sucre/personnaliser?date=${date}`} className={`${boutonPlein} w-full`}>
            Choisir mon gâteau
          </Link>
          <p className="text-sm text-doux">
            Votre demande pour le {dateLongue(date)} est confirmée après devis et acompte.
          </p>
        </div>
      ) : (
        <p className="mt-6 text-center text-taupe">Touchez une date disponible pour continuer.</p>
      )}
    </div>
  );
}
