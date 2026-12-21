import "server-only";
import { baseConfiguree } from "@/lib/supabase";
import { emailsAdmin, utilisateurCourant } from "@/lib/session";

/**
 * Espace admin : réservé au compte dont l'e-mail figure dans ADMIN_EMAIL
 * (une adresse, ou plusieurs séparées par des virgules).
 */
export function adminConfigure() {
  return baseConfiguree() && emailsAdmin().length > 0;
}

/** À appeler au début de chaque route /api/admin/*. Renvoie une réponse 401/403 si besoin. */
export async function exigerAdmin(): Promise<Response | null> {
  const u = await utilisateurCourant();
  if (!u) return Response.json({ message: "Connexion requise." }, { status: 401 });
  if (!u.admin) return Response.json({ message: "Ce compte n'a pas accès à l'espace admin." }, { status: 403 });
  return null;
}
