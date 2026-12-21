import "server-only";
import { envoiConfigure } from "@/lib/envoi";
import { baseConfiguree } from "@/lib/supabase";

/** Les demandes sont réellement reçues si elles sont enregistrées en base ou envoyées par e-mail. */
export function receptionActive() {
  return baseConfiguree() || envoiConfigure();
}
