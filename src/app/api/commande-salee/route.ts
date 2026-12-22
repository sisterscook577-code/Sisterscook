import { SALE, SITE, formatPrix } from "@/lib/contenu";
import { INFOS_VIDES, dateFr, validerInfos, type InfosCommande } from "@/lib/commandeSale";
import { echapper, envoiConfigure, envoyerEmail, envoyerRemerciement, tableauHtml } from "@/lib/envoi";
import { notifierAdmins } from "@/lib/push";
import { receptionActive } from "@/lib/reception";
import { comptesActifs, utilisateurCourant } from "@/lib/session";
import { base, baseConfiguree, datesBloquees } from "@/lib/supabase";

export async function POST(req: Request) {
  if (!receptionActive()) {
    return Response.json({ message: "L'envoi en ligne n'est pas encore activé." }, { status: 503 });
  }
  const client = await utilisateurCourant();
  if (comptesActifs() && !client) {
    return Response.json({ message: "Connectez-vous ou créez un compte pour envoyer votre commande." }, { status: 401 });
  }
  let corps: { infos?: Partial<InfosCommande>; panier?: { id: string; quantite: number }[] };
  try {
    corps = await req.json();
  } catch {
    return Response.json({ message: "Commande illisible." }, { status: 400 });
  }

  const infos: InfosCommande = { ...INFOS_VIDES, ...corps.infos };
  const premiere = Object.values(validerInfos(infos)).find(Boolean);
  if (premiere) return Response.json({ message: premiere }, { status: 400 });
  if ((await datesBloquees()).includes(infos.date)) {
    return Response.json({ message: `Le ${dateFr(infos.date)} est complet. Choisissez une autre date.` }, { status: 409 });
  }

  // Les prix sont toujours recalculés ici à partir du menu, jamais repris du navigateur.
  const lignes = (corps.panier ?? [])
    .map((l) => ({ produit: SALE.produits.find((p) => p.id === l.id), quantite: Math.floor(Number(l.quantite)) }))
    .filter((l) => l.produit && l.quantite > 0) as { produit: (typeof SALE.produits)[number]; quantite: number }[];
  if (!lignes.length) return Response.json({ message: "Votre panier est vide." }, { status: 400 });
  const tropPeu = lignes.find((l) => l.quantite < SALE.minimumParReference);
  if (tropPeu) {
    return Response.json(
      { message: `${tropPeu.produit.nom} : minimum ${SALE.minimumParReference} pièces par référence.` },
      { status: 400 },
    );
  }

  const totalComplet = lignes.every((l) => typeof l.produit.prix === "number");
  const total = lignes.reduce((s, l) => s + (l.produit.prix ?? 0) * l.quantite, 0);
  const pieces = lignes.reduce((s, l) => s + l.quantite, 0);

  const lignesHtml = lignes
    .map(
      (l) =>
        `<tr><td style="padding:6px 12px 6px 0">${echapper(l.produit.nom)}</td><td style="padding:6px 12px;text-align:right">${l.quantite}</td><td style="padding:6px 0;text-align:right">${
          typeof l.produit.prix === "number" ? formatPrix(l.produit.prix * l.quantite) : "sur demande"
        }</td></tr>`,
    )
    .join("");

  const html =
    `<div style="max-width:640px;margin:auto;font-family:Arial,sans-serif;color:#3b302c">` +
    `<p style="font-family:Georgia,serif;font-size:22px;letter-spacing:3px;color:#5a4c47">Sisterscook</p>` +
    `<p>Nouvelle commande traiteur salé.</p>` +
    `<h2 style="font-family:Georgia,serif;font-weight:normal;border-bottom:1px solid #e5d8c3;padding-bottom:6px">Panier</h2>` +
    `<table style="border-collapse:collapse;font-size:14px;width:100%"><tr style="color:#8a7a72"><td>Produit</td><td style="text-align:right;padding:0 12px">Pièces</td><td style="text-align:right">Montant</td></tr>${lignesHtml}` +
    `<tr><td style="padding-top:10px;border-top:1px solid #e5d8c3"><strong>Total</strong></td><td style="padding:10px 12px 0;text-align:right;border-top:1px solid #e5d8c3">${pieces}</td><td style="padding-top:10px;text-align:right;border-top:1px solid #e5d8c3"><strong>${formatPrix(total)}${totalComplet ? "" : " + prix sur demande"}</strong></td></tr></table>` +
    tableauHtml("Client et événement", [
      ["Date de l'événement", dateFr(infos.date)],
      ["Nombre de personnes", infos.personnes],
      ["Type d'événement", infos.evenement],
      ["Nom et prénom", infos.nom],
      ["Téléphone", infos.telephone],
      ["E-mail", infos.email],
      ["Récupération", infos.mode === "livraison" ? `Livraison : ${infos.adresse}` : "Retrait"],
      ["Demandes particulières et précisions", infos.demandes],
    ]) +
    `</div>`;

  let enregistree = false;
  let codeErreur = "";
  let emailEnvoye = false;

  if (baseConfiguree()) {
    const { error } = await base().from("commandes").insert({
      type: "sale",
      client_id: client?.id ?? null,
      date_evenement: infos.date,
      nom: infos.nom.trim(),
      email: infos.email.trim(),
      telephone: infos.telephone.trim(),
      mode: infos.mode,
      adresse: infos.mode === "livraison" ? infos.adresse.trim() : null,
      details: {
        ...infos,
        panier: lignes.map((l) => ({ id: l.produit.id, nom: l.produit.nom, quantite: l.quantite, prix: l.produit.prix })),
        totalComplet,
      },
      total_estime: total,
    });
    if (error) {
      console.error("Enregistrement de la commande impossible", error);
      codeErreur = error.code ?? "";
    } else enregistree = true;
  }

  if (envoiConfigure()) {
    try {
      await envoyerEmail({
        sujet: `Commande salée · ${infos.nom} · ${dateFr(infos.date)} · ${pieces} pièces`,
        html,
        repondreA: infos.email,
      });
      emailEnvoye = true;
    } catch (err) {
      console.error(err);
    }
  }

  if (!enregistree && !emailEnvoye) {
    return Response.json({ message: `L'envoi n'a pas abouti${codeErreur ? ` (code ${codeErreur})` : ""}.` }, { status: 502 });
  }

  await notifierAdmins("Nouvelle commande salée", `${infos.nom} · ${dateFr(infos.date)} · ${pieces} pièces`).catch(console.error);

  const remerciement = await envoyerRemerciement({
    a: infos.email,
    prenom: infos.nom.trim().split(/\s+/)[0],
    sujet: SITE.emailClient.sujetSale,
    intro: SITE.emailClient.introSale,
    acompte: SITE.emailClient.acompte,
    signature: SITE.emailClient.signature,
    details: [
      ...lignes.map((l) => [l.produit.nom, `${l.quantite} pièces`] as [string, unknown]),
      ["Total", `${formatPrix(total)}${totalComplet ? "" : " + prix sur demande"}`],
      ["Date de l'événement", dateFr(infos.date)],
      ["Récupération", infos.mode === "livraison" ? `Livraison : ${infos.adresse}` : "Retrait"],
    ],
  });
  return Response.json({ ok: true, remerciement });
}
