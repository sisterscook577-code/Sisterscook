import "server-only";
import { createClient, type Session } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { base, baseConfiguree } from "@/lib/supabase";

/**
 * Comptes (clients et administratrice) gérés par Supabase Auth.
 * La session est gardée dans deux cookies httpOnly ; rien n'est exposé au navigateur.
 */
const AT = "sc_session";
const RT = "sc_refresh";
const OPTIONS = { httpOnly: true, secure: true, sameSite: "lax" as const, path: "/", maxAge: 60 * 60 * 24 * 60 };

export type Utilisateur = { id: string; email: string; nom: string; telephone: string; admin: boolean };

export const comptesActifs = baseConfiguree;

/** Client neuf pour les appels d'authentification (ne partage jamais de session avec base()). */
export function clientAuth() {
  return createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

export function emailsAdmin() {
  return (process.env.ADMIN_EMAIL ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export const estEmailAdmin = (email: string) => emailsAdmin().includes(email.trim().toLowerCase());

export async function ouvrirSession(s: Pick<Session, "access_token" | "refresh_token">) {
  const c = await cookies();
  c.set(AT, s.access_token, OPTIONS);
  c.set(RT, s.refresh_token, OPTIONS);
}

export async function fermerSession() {
  const c = await cookies();
  c.delete(AT);
  c.delete(RT);
}

/** L'utilisateur connecté, ou null. Renouvelle la session si besoin (à appeler depuis une route API). */
export async function utilisateurCourant(): Promise<Utilisateur | null> {
  if (!baseConfiguree()) return null;
  const c = await cookies();
  const at = c.get(AT)?.value;
  const rt = c.get(RT)?.value;
  if (!at && !rt) return null;

  let user = at ? (await base().auth.getUser(at)).data.user : null;
  if (!user && rt) {
    const { data } = await clientAuth().auth.refreshSession({ refresh_token: rt });
    if (data.session) {
      try {
        await ouvrirSession(data.session);
      } catch {
        // rendu serveur : les cookies seront renouvelés au prochain appel d'API
      }
      user = data.user;
    }
  }
  if (!user?.email) return null;
  const m = (user.user_metadata ?? {}) as { nom?: string; telephone?: string };
  return { id: user.id, email: user.email, nom: m.nom ?? "", telephone: m.telephone ?? "", admin: estEmailAdmin(user.email) };
}

/** Adresse du site, pour les liens envoyés par e-mail. */
export function origine(req: Request) {
  return new URL(req.url).origin;
}
