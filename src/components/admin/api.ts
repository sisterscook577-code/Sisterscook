"use client";

export async function apiAdmin<T = Record<string, unknown>>(chemin: string, init?: RequestInit): Promise<T> {
  const res = await fetch(chemin, {
    ...init,
    headers: init?.body && !(init.body instanceof FormData) ? { "Content-Type": "application/json", ...init?.headers } : init?.headers,
  });
  if (res.status === 401) {
    window.location.href = `/admin/connexion?retour=${encodeURIComponent(window.location.pathname + window.location.search)}`;
    throw new Error("Connexion requise.");
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.message || "Une erreur est survenue.");
  return json as T;
}

export const STATUTS: Record<string, { label: string; classe: string }> = {
  nouvelle: { label: "Nouvelle", classe: "bg-poudre text-encre" },
  devis_envoye: { label: "Devis envoyé", classe: "bg-sable text-taupe" },
  confirmee: { label: "Confirmée", classe: "bg-[#e3ecd9] text-[#3f5a2c]" },
  terminee: { label: "Terminée", classe: "bg-creme text-doux" },
  annulee: { label: "Annulée", classe: "bg-white text-doux line-through" },
};

export function dateCourte(iso: string) {
  return new Date(iso + "T12:00:00").toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" });
}

export function joursAvant(iso: string) {
  const auj = new Date();
  auj.setHours(12, 0, 0, 0);
  return Math.round((new Date(iso + "T12:00:00").getTime() - auj.getTime()) / 86400000);
}
