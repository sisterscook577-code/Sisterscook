import { connection } from "next/server";
import { BUCKET_PHOTOS, base, baseConfiguree, cleBase, urlBase } from "@/lib/supabase";

const TABLES = ["commandes", "devis", "dates_bloquees", "prix_gateaux", "prix_options", "abonnements_push"];

/** Type de clé, sans jamais la révéler. */
function typeCle() {
  const cle = cleBase();
  if (cle.startsWith("sb_secret_")) return "secrete";
  if (cle.startsWith("sb_publishable_")) return "publique (mauvaise clé)";
  try {
    const { role } = JSON.parse(Buffer.from(cle.split(".")[1], "base64url").toString());
    return role === "service_role" ? "secrete" : "publique (mauvaise clé)";
  } catch {
    return "inconnue";
  }
}

/** Contrôle en lecture seule de la liaison avec Supabase : n'affiche ni clé ni donnée. */
export async function GET() {
  await connection();
  if (!baseConfiguree()) return Response.json({ configure: false });
  const tables = await Promise.all(
    TABLES.map(async (t) => {
      const { error } = await base().from(t).select("*").limit(1);
      return [t, error ? `${error.code} ${error.message}` : "ok"];
    }),
  );
  const { error } = await base().storage.getBucket(BUCKET_PHOTOS);
  return Response.json(
    {
      configure: true,
      projet: new URL(urlBase()).hostname.split(".")[0],
      cle: typeCle(),
      tables: Object.fromEntries(tables),
      photos: error ? error.message : "ok",
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
