import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Base de données de la propriétaire (Supabase).
 *  - SUPABASE_URL              : Project URL (Settings → API)
 *  - SUPABASE_SERVICE_ROLE_KEY : clé « service_role » (secrète, jamais côté navigateur)
 */
let client: SupabaseClient | null = null;

export function baseConfiguree() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export function base(): SupabaseClient {
  if (!baseConfiguree()) throw new Error("BASE_NON_CONFIGUREE");
  if (!client) {
    client = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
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
