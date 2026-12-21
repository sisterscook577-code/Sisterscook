"use client";

import { useEffect, useState } from "react";
import { dateMinimum } from "@/lib/dates";

/** Date minimum calculée dans le navigateur (évite une date figée au moment du build). */
export function useDateMinimum() {
  const [min, setMin] = useState<string | undefined>(undefined);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- dépend de la date du jour côté client
  useEffect(() => setMin(dateMinimum()), []);
  return min;
}
