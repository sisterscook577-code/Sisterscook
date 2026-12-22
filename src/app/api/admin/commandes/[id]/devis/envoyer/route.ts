import { exigerAdmin } from "@/lib/auth";
import { dateFr } from "@/lib/dates";
import { devisComplet, htmlDevis, type LigneDevis } from "@/lib/devis";
import { emailClientConfigure, envoyerEmail } from "@/lib/envoi";
import { base } from "@/lib/supabase";

/**
 * Valide le devis enregistré : le client le voit alors dans « Mon compte ».
 * Il part aussi par e-mail si l'envoi aux clients est configuré.
 * Appelé uniquement par le bouton « Valider le devis ».
 */
export async function POST(_req: Request, ctx: RouteContext<"/api/admin/commandes/[id]/devis/envoyer">) {
  const refus = await exigerAdmin();
  if (refus) return refus;
  const { id } = await ctx.params;
  const db = base();
  const [{ data: commande }, { data: devis }] = await Promise.all([
    db.from("commandes").select("nom, email, date_evenement, statut, client_id").eq("id", id).maybeSingle(),
    db.from("devis").select("*").eq("commande_id", id).maybeSingle(),
  ]);
  if (!commande || !devis) return Response.json({ message: "Enregistrez d'abord le devis." }, { status: 404 });
  if (devis.statut === "envoye") return Response.json({ message: "Ce devis a déjà été validé." }, { status: 409 });
  const lignes = devis.lignes as LigneDevis[];
  if (!devisComplet(lignes)) {
    return Response.json({ message: "Chaque ligne doit avoir un libellé, une quantité et un prix." }, { status: 400 });
  }

  // La commande d'abord : si le client vient d'annuler, rien n'est validé.
  const { data: maj, error: e1 } = await db
    .from("commandes")
    .update({ statut: "devis_envoye" })
    .eq("id", id)
    .neq("statut", "annulee")
    .select("id");
  if (e1) return Response.json({ message: e1.message }, { status: 500 });
  if (!maj?.length) return Response.json({ message: "Cette demande a été annulée." }, { status: 409 });
  const maintenant = new Date().toISOString();
  const { error: e2 } = await db.from("devis").update({ statut: "envoye", envoye_le: maintenant }).eq("commande_id", id);
  if (e2) return Response.json({ message: e2.message }, { status: 500 });

  let emailEnvoye = false;
  if (emailClientConfigure()) {
    try {
      await envoyerEmail({
        a: commande.email,
        sujet: `Votre devis Sisterscook · gâteau du ${dateFr(commande.date_evenement)}`,
        html: htmlDevis({
          prenom: commande.nom.split(/\s+/)[0],
          dateEvenement: commande.date_evenement,
          lignes,
          total: Number(devis.total),
          acomptePourcent: devis.acompte_pourcent,
          message: devis.message,
        }),
        repondreA: process.env.COMMANDES_EMAIL?.split(",")[0]?.trim(),
      });
      emailEnvoye = true;
    } catch (err) {
      console.error("Devis validé, mais e-mail non parti", err);
    }
  }
  return Response.json({ ok: true, envoye_le: maintenant, emailEnvoye, compteClient: Boolean(commande.client_id) });
}
