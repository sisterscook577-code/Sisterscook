import { utilisateurCourant } from "@/lib/session";
import { base } from "@/lib/supabase";

type Devis = { statut: string };

export async function GET() {
  const u = await utilisateurCourant();
  if (!u) return Response.json({ message: "Connexion requise." }, { status: 401 });
  const { data, error } = await base()
    .from("commandes")
    .select("id, cree_le, type, statut, date_evenement, total_estime, devis(total, statut, lignes, acompte_pourcent, message)")
    .eq("client_id", u.id)
    .order("date_evenement", { ascending: false })
    .limit(100);
  if (error) return Response.json({ message: "Impossible de charger vos commandes." }, { status: 500 });
  // Un brouillon de devis ne doit jamais sortir de l'espace admin.
  const commandes = data.map((c) => {
    const devis = [c.devis as unknown as Devis | Devis[] | null].flat()[0];
    return { ...c, devis: devis?.statut === "envoye" ? devis : null };
  });
  return Response.json({ commandes });
}
