import { connection } from "next/server";
import { BUCKET_PHOTOS, base, baseConfiguree, cleBase, urlBase } from "@/lib/supabase";

/** Colonnes attendues (voir supabase/schema.sql) : une colonne absente apparaît comme une erreur. */
const TABLES = {
  commandes:
    "id,cree_le,type,statut,date_evenement,nom,email,telephone,mode,adresse,details,photos,total_estime,note_interne,client_id",
  devis: "id,commande_id,cree_le,modifie_le,lignes,total,acompte_pourcent,message,statut,envoye_le",
  dates_bloquees: "jour,motif",
  prix_gateaux: "id,type,parts_min,parts_max,prix,remarque",
  prix_options: "id,libelle,prix,unite,remarque",
  abonnements_push: "endpoint,abonnement,cree_le",
};

/** Type de clé, sans jamais la révéler. */
function typeCle() {
  const cle = cleBase();
  if (cle.startsWith("sb_secret_")) return "secrete";
  if (cle.startsWith("sb_publishable_")) return "publique, format sb_publishable_ (mauvaise clé)";
  try {
    const { role } = JSON.parse(Buffer.from(cle.split(".")[1], "base64url").toString());
    return role === "service_role" ? "secrete" : "publique, ancien format anon (mauvaise clé)";
  } catch {
    return "inconnue";
  }
}

/** Date de construction du site : montre si un nouveau déploiement a bien eu lieu. */
const CONSTRUIT_LE = process.env.DATE_CONSTRUCTION;

/** Contrôle en lecture seule de la liaison avec Supabase : n'affiche ni clé ni donnée. */
export async function GET() {
  await connection();
  if (!baseConfiguree()) return Response.json({ configure: false });
  const tables = await Promise.all(
    Object.entries(TABLES).map(async ([t, colonnes]) => {
      const { error } = await base().from(t).select(colonnes).limit(1);
      return [t, error ? `${error.code} ${error.message}` : "ok"];
    }),
  );
  const { error } = await base().storage.getBucket(BUCKET_PHOTOS);
  return Response.json(
    {
      configure: true,
      construitLe: CONSTRUIT_LE,
      projet: new URL(urlBase()).hostname.split(".")[0],
      cle: typeCle(),
      tables: Object.fromEntries(tables),
      photos: error ? error.message : "ok",
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
