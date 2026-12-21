"use client";

import { useEffect, useState } from "react";
import { dateFr } from "@/lib/dates";

export function useDatesBloquees() {
  const [dates, setDates] = useState<string[]>([]);
  useEffect(() => {
    fetch("/api/disponibilites")
      .then((r) => (r.ok ? r.json() : { datesBloquees: [] }))
      .then((j) => setDates(j.datesBloquees ?? []))
      .catch(() => {});
  }, []);
  return dates;
}

export function messageDateComplete(iso: string) {
  return `Le ${dateFr(iso)} est complet, nous ne prenons plus de commande ce jour-là. Choisissez une autre date.`;
}
