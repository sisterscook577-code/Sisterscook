import { exigerAdmin } from "@/lib/auth";
import { base, baseConfiguree } from "@/lib/supabase";

const ISO = /^\d{4}-\d{2}-\d{2}$/;

export async function GET() {
  const refus = await exigerAdmin();
  if (refus) return refus;
  if (!baseConfiguree()) return Response.json({ dates: [] });
  const { data, error } = await base().from("dates_bloquees").select("*").order("jour");
  if (error) return Response.json({ message: error.message }, { status: 500 });
  return Response.json({ dates: data });
}

export async function POST(req: Request) {
  const refus = await exigerAdmin();
  if (refus) return refus;
  const { jour, motif } = await req.json().catch(() => ({}));
  if (!ISO.test(String(jour))) return Response.json({ message: "Date invalide." }, { status: 400 });
  const { error } = await base().from("dates_bloquees").upsert({ jour, motif: motif ? String(motif).slice(0, 200) : null });
  if (error) return Response.json({ message: error.message }, { status: 500 });
  return Response.json({ ok: true });
}

export async function DELETE(req: Request) {
  const refus = await exigerAdmin();
  if (refus) return refus;
  const jour = new URL(req.url).searchParams.get("jour");
  if (!ISO.test(String(jour))) return Response.json({ message: "Date invalide." }, { status: 400 });
  const { error } = await base().from("dates_bloquees").delete().eq("jour", jour);
  if (error) return Response.json({ message: error.message }, { status: 500 });
  return Response.json({ ok: true });
}
