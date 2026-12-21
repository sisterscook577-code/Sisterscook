import { adminConfigure } from "@/lib/auth";
import { clientAuth, estEmailAdmin, origine } from "@/lib/session";
import { base } from "@/lib/supabase";

/**
 * Création du compte administrateur : seulement pour l'adresse prévue (ADMIN_EMAIL).
 * Un e-mail est envoyé à cette adresse avec un lien pour choisir le mot de passe :
 * seule la personne qui lit cette boîte mail peut donc créer le compte.
 */
export async function POST(req: Request) {
  if (!adminConfigure()) {
    return Response.json({ message: "L'espace admin n'est pas encore configuré (voir le guide de mise en route)." }, { status: 503 });
  }
  const c = await req.json().catch(() => ({}));
  const email = String(c.email ?? "").trim().toLowerCase();
  const reponse = Response.json({
    ok: true,
    message: "Si cette adresse est celle de l'administratrice, un e-mail vient de partir avec un lien pour choisir le mot de passe.",
  });
  if (!estEmailAdmin(email)) return reponse;

  const lien = `${origine(req)}/compte/mot-de-passe`;
  const { error } = await base().auth.admin.inviteUserByEmail(email, { redirectTo: lien });
  if (error) {
    // Le compte existe déjà : on envoie un lien de nouveau mot de passe à la place.
    const { error: e2 } = await clientAuth().auth.resetPasswordForEmail(email, { redirectTo: lien });
    if (e2) {
      console.error("creer-compte", error.message, e2.message);
      return Response.json({ message: "L'e-mail n'a pas pu partir. Réessayez dans quelques minutes." }, { status: 502 });
    }
  }
  return reponse;
}
