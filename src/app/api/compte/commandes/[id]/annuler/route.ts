import { utilisateurCourant } from "@/lib/session";
import { base } from "@/lib/supabase";

/** Le client annule sa propre demande de devis, tant qu'elle n'est pas confirmée par la boutique. */
export async function POST(_req: Request, ctx: RouteContext<"/api/compte/commandes/[id]/annuler">) {
  const u = await utilisateurCourant();
  if (!u) return Response.json({ message: "Connexion requise." }, { status: 401 });
  const { id } = await ctx.params;
  const { data, error } = await base()
    .from("commandes")
    .update({ statut: "annulee" })
    .eq("id", id)
    .eq("client_id", u.id)
    .eq("type", "sucre")
    .in("statut", ["nouvelle", "devis_envoye"])
    .select("id");
  if (error) return Response.json({ message: "L'annulation n'a pas abouti. Réessayez dans un instant." }, { status: 500 });
  if (!data.length) return Response.json({ message: "Cette demande ne peut plus être annulée ici. Contactez-nous." }, { status: 409 });
  return Response.json({ ok: true });
}
