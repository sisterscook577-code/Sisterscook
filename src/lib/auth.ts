import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/**
 * Connexion à l'espace admin :
 *  - ADMIN_EMAIL        : l'adresse autorisée (une seule, ou plusieurs séparées par des virgules)
 *  - ADMIN_MOT_DE_PASSE : le mot de passe
 *  - ADMIN_SECRET       : (facultatif) longue phrase aléatoire qui signe la session.
 *                         Sans elle, on dérive une clé de la clé secrète Supabase.
 */
export const COOKIE = "sistercook_admin";
const DUREE = 60 * 60 * 24 * 30; // 30 jours

function secret() {
  if (process.env.ADMIN_SECRET) return process.env.ADMIN_SECRET;
  const cle = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return cle ? createHmac("sha256", cle).update("sistercook-session-admin").digest("base64url") : "";
}

export function adminConfigure() {
  return Boolean(process.env.ADMIN_EMAIL && process.env.ADMIN_MOT_DE_PASSE && secret());
}

function signer(valeur: string) {
  return createHmac("sha256", secret()).update(valeur).digest("base64url");
}

function egal(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function identifiantsValides(email: string, motDePasse: string) {
  if (!adminConfigure()) return false;
  const emails = process.env.ADMIN_EMAIL!.split(",").map((e) => e.trim().toLowerCase());
  const okEmail = emails.includes(email.trim().toLowerCase());
  const okMdp = egal(signer(motDePasse), signer(process.env.ADMIN_MOT_DE_PASSE!));
  return okEmail && okMdp;
}

export function creerJeton(email: string) {
  const charge = Buffer.from(JSON.stringify({ e: email.toLowerCase(), x: Math.floor(Date.now() / 1000) + DUREE })).toString("base64url");
  return `${charge}.${signer(charge)}`;
}

export function jetonValide(jeton: string | undefined) {
  if (!jeton || !adminConfigure()) return false;
  const [charge, sig] = jeton.split(".");
  if (!charge || !sig || !egal(sig, signer(charge))) return false;
  try {
    const { e, x } = JSON.parse(Buffer.from(charge, "base64url").toString());
    const emails = process.env.ADMIN_EMAIL!.split(",").map((m) => m.trim().toLowerCase());
    return emails.includes(e) && x > Date.now() / 1000;
  } catch {
    return false;
  }
}

export const OPTIONS_COOKIE = {
  httpOnly: true,
  secure: true,
  sameSite: "lax" as const,
  path: "/",
  maxAge: DUREE,
};

/** À appeler au début de chaque route /api/admin/*. Renvoie une réponse 401 si non connecté. */
export async function exigerAdmin(): Promise<Response | null> {
  const jeton = (await cookies()).get(COOKIE)?.value;
  if (jetonValide(jeton)) return null;
  return Response.json({ message: "Connexion requise." }, { status: 401 });
}
