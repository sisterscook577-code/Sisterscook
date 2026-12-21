import { exigerAdmin } from "@/lib/auth";
import { notifierAdmins, pushConfigure } from "@/lib/push";
import { base } from "@/lib/supabase";

export async function POST(req: Request) {
  const refus = await exigerAdmin();
  if (refus) return refus;
  if (!pushConfigure()) return Response.json({ message: "Notifications indisponibles : la base Supabase n'est pas reliée." }, { status: 503 });
  const abonnement = await req.json().catch(() => null);
  if (!abonnement?.endpoint) return Response.json({ message: "Abonnement invalide." }, { status: 400 });
  const { error } = await base().from("abonnements_push").upsert({ endpoint: abonnement.endpoint, abonnement });
  if (error) return Response.json({ message: error.message }, { status: 500 });
  const envoyees = await notifierAdmins("Notifications activées", "Vous serez prévenue à chaque nouvelle commande.").catch(() => 0);
  if (!envoyees) return Response.json({ message: "La notification de test n'a pas pu partir. Réessayez dans un instant." }, { status: 502 });
  return Response.json({ ok: true });
}
