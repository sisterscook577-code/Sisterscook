import { SITE, SUCRE } from "@/lib/contenu";
import { dateFr } from "@/lib/dates";
import { MAX_PHOTOS, resume, valider, VIDE, type DemandeGateau } from "@/lib/demandeGateau";
import { envoiConfigure, envoyerEmail, envoyerRemerciement, tableauHtml, type PieceJointe } from "@/lib/envoi";
import { notifierAdmins } from "@/lib/push";
import { receptionActive } from "@/lib/reception";
import { comptesActifs, utilisateurCourant } from "@/lib/session";
import { BUCKET_PHOTOS, base, baseConfiguree, datesBloquees } from "@/lib/supabase";

const TAILLE_MAX_TOTALE = 4 * 1024 * 1024; // limite d'une requête sur l'hébergeur ≈ 4,5 Mo

export async function POST(req: Request) {
  if (!receptionActive()) {
    return Response.json({ message: "L'envoi en ligne n'est pas encore activé." }, { status: 503 });
  }
  const client = await utilisateurCourant();
  if (comptesActifs() && !client) {
    return Response.json({ message: "Connectez-vous ou créez un compte pour envoyer votre commande." }, { status: 401 });
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return Response.json({ message: "Les photos sont trop lourdes ou la demande est incomplète." }, { status: 400 });
  }

  let d: DemandeGateau;
  try {
    d = { ...VIDE, ...JSON.parse(String(form.get("donnees") ?? "{}")) };
  } catch {
    return Response.json({ message: "Demande illisible." }, { status: 400 });
  }

  if (!SUCRE.typesGateau.some((t) => t.id === d.type)) d.type = "";
  for (let i = 0; i < 6; i++) {
    const premiere = Object.values(valider(i, d)).find(Boolean);
    if (premiere) return Response.json({ message: premiere }, { status: 400 });
  }
  if ((await datesBloquees()).includes(d.date)) {
    return Response.json({ message: `Le ${dateFr(d.date)} est complet. Choisissez une autre date.` }, { status: 409 });
  }

  const fichiers = form
    .getAll("photos")
    .filter((f): f is File => f instanceof File && f.type.startsWith("image/"))
    .slice(0, MAX_PHOTOS);
  if (fichiers.reduce((s, f) => s + f.size, 0) > TAILLE_MAX_TOTALE) {
    return Response.json({ message: "Les photos sont trop lourdes. Retirez-en une ou deux puis réessayez." }, { status: 413 });
  }
  const contenus = await Promise.all(
    fichiers.map(async (f, i) => ({
      nom: `inspiration-${i + 1}${f.name.match(/\.[a-z0-9]+$/i)?.[0]?.toLowerCase() ?? ".jpg"}`,
      type: f.type,
      octets: Buffer.from(await f.arrayBuffer()),
    })),
  );

  let enregistree = false;
  let codeErreur = "";
  let emailEnvoye = false;

  // 1. Enregistrement dans l'espace admin
  if (baseConfiguree()) {
    try {
      const id = crypto.randomUUID();
      const chemins: string[] = [];
      for (const c of contenus) {
        const chemin = `${id}/${c.nom}`;
        const { error } = await base().storage.from(BUCKET_PHOTOS).upload(chemin, c.octets, { contentType: c.type });
        if (error) throw error;
        chemins.push(chemin);
      }
      const { error } = await base().from("commandes").insert({
        id,
        type: "sucre",
        client_id: client?.id ?? null,
        date_evenement: d.date,
        nom: d.nom.trim(),
        email: d.email.trim(),
        telephone: d.telephone.trim(),
        mode: d.mode,
        adresse: d.mode === "livraison" ? d.adresse.trim() : null,
        details: d,
        photos: chemins,
      });
      if (error) throw error;
      enregistree = true;
    } catch (err) {
      console.error("Enregistrement de la demande impossible", err);
      codeErreur = String((err as { code?: string }).code ?? "");
    }
  }

  // 2. E-mail à la boutique avec les photos
  if (envoiConfigure()) {
    const piecesJointes: PieceJointe[] = contenus.map((c) => ({ filename: c.nom, content: c.octets.toString("base64") }));
    const html =
      `<div style="max-width:640px;margin:auto;font-family:Arial,sans-serif;color:#3b302c">` +
      `<p style="font-family:Georgia,serif;font-size:22px;letter-spacing:3px;color:#5a4c47">Sisterscook</p>` +
      `<p>Nouvelle demande de gâteau personnalisé (devis à établir).</p>` +
      tableauHtml("Demande", resume(d)) +
      `<p style="margin-top:20px;color:#8a7a72">${piecesJointes.length} photo(s) d'inspiration en pièce jointe.</p></div>`;
    try {
      await envoyerEmail({ sujet: `Demande de gâteau · ${d.nom} · ${dateFr(d.date)}`, html, repondreA: d.email, piecesJointes });
      emailEnvoye = true;
    } catch (err) {
      console.error(err);
    }
  }

  if (!enregistree && !emailEnvoye) {
    return Response.json({ message: `L'envoi n'a pas abouti${codeErreur ? ` (code ${codeErreur})` : ""}.` }, { status: 502 });
  }

  await notifierAdmins("Nouvelle demande de gâteau", `${d.nom} · ${dateFr(d.date)} · ${d.parts ?? "?"} parts`).catch(console.error);

  const remerciement = await envoyerRemerciement({
    a: d.email,
    prenom: d.nom.trim().split(/\s+/)[0],
    sujet: SITE.emailClient.sujetGateau,
    intro: SITE.emailClient.introGateau,
    acompte: SITE.emailClient.acompte,
    signature: SITE.emailClient.signature,
    details: resume(d),
  });
  return Response.json({ ok: true, remerciement });
}
