import { exigerAdmin } from "@/lib/auth";
import { BUCKET_PHOTOS, base, baseConfiguree } from "@/lib/supabase";

const STATUTS = ["nouvelle", "devis_envoye", "confirmee", "terminee", "annulee"];

export async function GET(_req: Request, ctx: RouteContext<"/api/admin/commandes/[id]">) {
  const refus = await exigerAdmin();
  if (refus) return refus;
  if (!baseConfiguree()) return Response.json({ message: "Base de données non configurée." }, { status: 503 });
  const { id } = await ctx.params;
  const { data, error } = await base().from("commandes").select("*, devis(*)").eq("id", id).maybeSingle();
  if (error) return Response.json({ message: error.message }, { status: 500 });
  if (!data) return Response.json({ message: "Commande introuvable." }, { status: 404 });

  let photos: { chemin: string; url: string }[] = [];
  if (data.photos?.length) {
    const { data: signes } = await base().storage.from(BUCKET_PHOTOS).createSignedUrls(data.photos, 60 * 60);
    photos = (signes ?? []).filter((s) => s.signedUrl).map((s) => ({ chemin: s.path ?? "", url: s.signedUrl as string }));
  }
  return Response.json({ commande: data, photos });
}

export async function PATCH(req: Request, ctx: RouteContext<"/api/admin/commandes/[id]">) {
  const refus = await exigerAdmin();
  if (refus) return refus;
  const { id } = await ctx.params;
  const corps = await req.json().catch(() => ({}));
  const maj: Record<string, unknown> = {};
  if (typeof corps.statut === "string" && STATUTS.includes(corps.statut)) maj.statut = corps.statut;
  if (typeof corps.note_interne === "string") maj.note_interne = corps.note_interne.slice(0, 5000);
  if (!Object.keys(maj).length) return Response.json({ message: "Rien à modifier." }, { status: 400 });
  const { error } = await base().from("commandes").update(maj).eq("id", id);
  if (error) return Response.json({ message: error.message }, { status: 500 });
  return Response.json({ ok: true });
}
