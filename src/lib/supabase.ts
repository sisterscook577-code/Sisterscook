import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Base de données de la propriétaire (Supabase).
 *  - SUPABASE_URL              : Project URL (Settings → API)
 *  - SUPABASE_SERVICE_ROLE_KEY : clé « service_role » (secrète, jamais côté navigateur)
 */
let client: SupabaseClient | null = null;

const nettoyer = (v = "") => v.trim().replace(/^["']|["']$/g, "").trim();

/** Adresse du projet, tolérante aux copier-coller (guillemets, « /rest/v1/ » à la fin, https oublié). */
export function urlBase() {
  const v = nettoyer(process.env.SUPABASE_URL);
  if (!v) return "";
  try {
    return new URL(/^https?:\/\//.test(v) ? v : `https://${v}`).origin;
  } catch {
    return v;
  }
}

export const cleBase = () => nettoyer(process.env.SUPABASE_SERVICE_ROLE_KEY);

/** Explique une panne de connexion à Supabase, sans rien révéler de secret. */
export function causePanne(e: { status?: number; message?: string }) {
  if (/api key|jwt|apikey/i.test(e.message ?? "") || e.status === 401 || e.status === 403) return "clé Supabase refusée (SUPABASE_SERVICE_ROLE_KEY)";
  if (!e.status || e.status === 404 || /fetch|ENOTFOUND/i.test(e.message ?? "")) return "adresse Supabase introuvable (SUPABASE_URL)";
  return `erreur Supabase ${e.status}`;
}

export function baseConfiguree() {
  return Boolean(urlBase() && cleBase());
}

export function base(): SupabaseClient {
  if (!baseConfiguree()) throw new Error("BASE_NON_CONFIGUREE");
  if (!client) {
    client = createClient(urlBase(), cleBase(), {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return client;
}

export const BUCKET_PHOTOS = "inspirations";

export async function datesBloquees(): Promise<string[]> {
  if (!baseConfiguree()) return [];
  const { data, error } = await base().from("dates_bloquees").select("jour");
  if (error) {
    console.error(error);
    return [];
  }
  return (data ?? []).map((d) => d.jour as string);
}
