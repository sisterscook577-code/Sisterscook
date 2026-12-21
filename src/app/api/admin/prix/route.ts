import { exigerAdmin } from "@/lib/auth";
import type { PrixGateau, PrixOption } from "@/lib/devis";
import { base, baseConfiguree } from "@/lib/supabase";

export async function GET() {
  const refus = await exigerAdmin();
  if (refus) return refus;
  if (!baseConfiguree()) return Response.json({ message: "Base de données non configurée." }, { status: 503 });
  const [g, o] = await Promise.all([
    base().from("prix_gateaux").select("*").order("type").order("parts_min"),
    base().from("prix_options").select("*").order("libelle"),
  ]);
  if (g.error || o.error) return Response.json({ message: (g.error ?? o.error)!.message }, { status: 500 });
  return Response.json({ gateaux: g.data, options: o.data });
}

/** Remplace toute la grille de prix par celle envoyée. */
export async function PUT(req: Request) {
  const refus = await exigerAdmin();
  if (refus) return refus;
  const corps = await req.json().catch(() => ({}));
  const num = (v: unknown) => (v === "" || v === null || v === undefined ? NaN : Number(String(v).replace(",", ".")));
  const gateaux = (Array.isArray(corps.gateaux) ? corps.gateaux : [])
    .map((p: PrixGateau) => ({
      type: String(p.type ?? "").trim(),
      parts_min: Math.floor(num(p.parts_min)),
      parts_max: Math.floor(num(p.parts_max)),
      prix: num(p.prix),
      remarque: p.remarque ? String(p.remarque).slice(0, 200) : null,
    }))
    .filter((p: PrixGateau) => p.type && Number.isFinite(p.parts_min) && Number.isFinite(p.parts_max) && Number.isFinite(p.prix));
  const options = (Array.isArray(corps.options) ? corps.options : [])
    .map((o: PrixOption) => ({
      libelle: String(o.libelle ?? "").trim().slice(0, 200),
      prix: num(o.prix),
      unite: ["par gâteau", "par part", "par km"].includes(o.unite) ? o.unite : "par gâteau",
      remarque: o.remarque ? String(o.remarque).slice(0, 200) : null,
    }))
    .filter((o: PrixOption) => o.libelle && Number.isFinite(o.prix));

  const db = base();
  const e1 = await db.from("prix_gateaux").delete().gte("id", 0);
  const e2 = await db.from("prix_options").delete().gte("id", 0);
  if (e1.error || e2.error) return Response.json({ message: (e1.error ?? e2.error)!.message }, { status: 500 });
  if (gateaux.length) {
    const { error } = await db.from("prix_gateaux").insert(gateaux);
    if (error) return Response.json({ message: error.message }, { status: 500 });
  }
  if (options.length) {
    const { error } = await db.from("prix_options").insert(options);
    if (error) return Response.json({ message: error.message }, { status: 500 });
  }
  return Response.json({ ok: true, gateaux: gateaux.length, options: options.length });
}
