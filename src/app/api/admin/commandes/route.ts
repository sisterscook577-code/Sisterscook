import { exigerAdmin } from "@/lib/auth";
import { base, baseConfiguree } from "@/lib/supabase";

export async function GET(req: Request) {
  const refus = await exigerAdmin();
  if (refus) return refus;
  if (!baseConfiguree()) return Response.json({ message: "Base de données non configurée." }, { status: 503 });

  const url = new URL(req.url);
  const statut = url.searchParams.get("statut");
  const du = url.searchParams.get("du");
  const au = url.searchParams.get("au");

  let q = base()
    .from("commandes")
    .select("id, cree_le, type, statut, date_evenement, nom, telephone, total_estime, details->parts, details->type, devis(total, statut)")
    .order("date_evenement", { ascending: true })
    .limit(500);
  if (statut) q = q.eq("statut", statut);
  if (du) q = q.gte("date_evenement", du);
  if (au) q = q.lte("date_evenement", au);
  const { data, error } = await q;
  if (error) return Response.json({ message: error.message }, { status: 500 });
  return Response.json({ commandes: data });
}
