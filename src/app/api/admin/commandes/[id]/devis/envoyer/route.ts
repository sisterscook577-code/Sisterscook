import { exigerAdmin } from "@/lib/auth";
import { dateFr } from "@/lib/dates";
import { devisComplet, htmlDevis, type LigneDevis } from "@/lib/devis";
import { emailClientConfigure, envoyerEmail } from "@/lib/envoi";
import { base } from "@/lib/supabase";

/** Envoie au client le devis enregistré. Appelé uniquement par le bouton « Valider et envoyer ». */
export async function POST(_req: Request, ctx: RouteContext<"/api/admin/commandes/[id]/devis/envoyer">) {
  const refus = await exigerAdmin();
  if (refus) return refus;
  if (!emailClientConfigure()) {
    return Response.json({ message: "L'envoi d'e-mails aux clients n'est pas configuré (voir le guide)." }, { status: 503 });
  }
  const { id } = await ctx.params;
  const db = base();
  const [{ data: commande }, { data: devis }] = await Promise.all([
    db.from("commandes").select("nom, email, date_evenement").eq("id", id).maybeSingle(),
    db.from("devis").select("*").eq("commande_id", id).maybeSingle(),
  ]);
  if (!commande || !devis) return Response.json({ message: "Enregistrez d'abord le devis." }, { status: 404 });
  if (devis.statut === "envoye") return Response.json({ message: "Ce devis a déjà été envoyé." }, { status: 409 });
  const lignes = devis.lignes as LigneDevis[];
  if (!devisComplet(lignes)) {
    return Response.json({ message: "Chaque ligne doit avoir un libellé, une quantité et un prix." }, { status: 400 });
  }

  try {
    await envoyerEmail({
      a: commande.email,
      sujet: `Votre devis SISTERCOOK · gâteau du ${dateFr(commande.date_evenement)}`,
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
  } catch (err) {
    console.error(err);
    return Response.json({ message: "L'e-mail n'a pas pu partir. Réessayez dans un instant." }, { status: 502 });
  }

  const maintenant = new Date().toISOString();
  await db.from("devis").update({ statut: "envoye", envoye_le: maintenant }).eq("commande_id", id);
  await db.from("commandes").update({ statut: "devis_envoye" }).eq("id", id);
  return Response.json({ ok: true, envoye_le: maintenant });
}
