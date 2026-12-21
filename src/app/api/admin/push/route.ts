import { exigerAdmin } from "@/lib/auth";
import { notifierAdmins, pushConfigure } from "@/lib/push";
import { base } from "@/lib/supabase";

export async function POST(req: Request) {
  const refus = await exigerAdmin();
  if (refus) return refus;
  if (!pushConfigure()) return Response.json({ message: "Notifications non configurées (voir le guide)." }, { status: 503 });
  const abonnement = await req.json().catch(() => null);
  if (!abonnement?.endpoint) return Response.json({ message: "Abonnement invalide." }, { status: 400 });
  const { error } = await base().from("abonnements_push").upsert({ endpoint: abonnement.endpoint, abonnement });
  if (error) return Response.json({ message: error.message }, { status: 500 });
  await notifierAdmins("Notifications activées", "Vous serez prévenue à chaque nouvelle commande.");
  return Response.json({ ok: true });
}
