import { exigerAdmin } from "@/lib/auth";
import { SITE } from "@/lib/contenu";
import { preremplir, totalDevis, type LigneDevis } from "@/lib/devis";
import { base, baseConfiguree } from "@/lib/supabase";

/** Récupère le devis de la commande, ou en prépare un brouillon à partir de la grille de prix. */
export async function GET(_req: Request, ctx: RouteContext<"/api/admin/commandes/[id]/devis">) {
  const refus = await exigerAdmin();
  if (refus) return refus;
  if (!baseConfiguree()) return Response.json({ message: "Base de données non configurée." }, { status: 503 });
  const { id } = await ctx.params;
  const db = base();
  const { data: existant } = await db.from("devis").select("*").eq("commande_id", id).maybeSingle();
  const [{ data: grille }, { data: options }] = await Promise.all([
    db.from("prix_gateaux").select("*").order("type").order("parts_min"),
    db.from("prix_options").select("*").order("libelle"),
  ]);
  if (existant) return Response.json({ devis: existant, options: options ?? [] });

  const { data: commande } = await db.from("commandes").select("type, mode, details").eq("id", id).maybeSingle();
  if (!commande) return Response.json({ message: "Commande introuvable." }, { status: 404 });
  const lignes = preremplir(commande.details ?? {}, commande.mode, grille ?? [], options ?? []);
  return Response.json({
    devis: {
      commande_id: id,
      lignes,
      total: totalDevis(lignes),
      acompte_pourcent: SITE.acomptePourcentage,
      message: "",
      statut: "brouillon",
      nouveau: true,
    },
    options: options ?? [],
  });
}

/** Enregistre le brouillon (sans rien envoyer). */
export async function PUT(req: Request, ctx: RouteContext<"/api/admin/commandes/[id]/devis">) {
  const refus = await exigerAdmin();
  if (refus) return refus;
  const { id } = await ctx.params;
  const corps = await req.json().catch(() => ({}));
  const lignes: LigneDevis[] = Array.isArray(corps.lignes)
    ? corps.lignes.slice(0, 50).map((l: LigneDevis) => ({
        libelle: String(l.libelle ?? "").slice(0, 300),
        quantite: Math.max(0, Number(l.quantite) || 0),
        prix_unitaire: l.prix_unitaire === null || l.prix_unitaire === undefined || (l.prix_unitaire as unknown) === "" ? null : Number(l.prix_unitaire),
      }))
    : [];
  const acompte = Math.min(100, Math.max(0, Number(corps.acompte_pourcent ?? SITE.acomptePourcentage)));
  const { data: existant } = await base().from("devis").select("statut").eq("commande_id", id).maybeSingle();
  if (existant?.statut === "envoye") return Response.json({ message: "Ce devis a déjà été envoyé." }, { status: 409 });
  const { data, error } = await base()
    .from("devis")
    .upsert(
      {
        commande_id: id,
        lignes,
        total: totalDevis(lignes),
        acompte_pourcent: acompte,
        message: String(corps.message ?? "").slice(0, 3000),
        modifie_le: new Date().toISOString(),
      },
      { onConflict: "commande_id" },
    )
    .select()
    .single();
  if (error) return Response.json({ message: error.message }, { status: 500 });
  return Response.json({ devis: data });
}
