"use client";

import { FormulaireCompte } from "./FormulaireCompte";
import type { useCompte } from "./useCompte";

/** Sur le récapitulatif : demande de se connecter avant l'envoi, ou rappelle le compte utilisé. */
export function BlocCompte({ compte, className = "" }: { compte: ReturnType<typeof useCompte>; className?: string }) {
  if (!compte.pret || !compte.actifs) return null;
  if (compte.utilisateur) {
    return (
      <p className={`rounded-2xl bg-creme px-5 py-3 text-sm text-taupe ${className}`}>
        Envoyé depuis votre compte <strong className="font-normal text-encre">{compte.utilisateur.email}</strong>. Vous pourrez suivre la
        commande dans « Mon compte ».
      </p>
    );
  }
  return (
    <div className={className}>
      <p className="mb-3 text-center text-sm text-taupe">
        Dernière étape : connectez-vous ou créez votre compte pour envoyer la commande. Votre saisie est conservée.
      </p>
      <FormulaireCompte onConnecte={compte.recharger} titre="Votre compte" />
    </div>
  );
}

export const doitSeConnecter = (c: ReturnType<typeof useCompte>) => c.actifs && !c.utilisateur;
