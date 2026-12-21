import { SITE, SUCRE } from "@/lib/contenu";
import { MAX_PHOTOS, resume, valider, VIDE, type DemandeGateau } from "@/lib/demandeGateau";
import { envoiConfigure, envoyerEmail, envoyerRemerciement, tableauHtml, type PieceJointe } from "@/lib/envoi";

const TAILLE_MAX_TOTALE = 4 * 1024 * 1024; // limite Vercel ≈ 4,5 Mo par requête

export async function POST(req: Request) {
  if (!envoiConfigure()) {
    return Response.json({ message: "L'envoi en ligne n'est pas encore activé." }, { status: 503 });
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
    const e = valider(i, d);
    const premiere = Object.values(e).find(Boolean);
    if (premiere) return Response.json({ message: premiere }, { status: 400 });
  }

  const fichiers = form.getAll("photos").filter((f): f is File => f instanceof File && f.type.startsWith("image/")).slice(0, MAX_PHOTOS);
  const total = fichiers.reduce((s, f) => s + f.size, 0);
  if (total > TAILLE_MAX_TOTALE) {
    return Response.json({ message: "Les photos sont trop lourdes. Retirez-en une ou deux puis réessayez." }, { status: 413 });
  }
  const piecesJointes: PieceJointe[] = await Promise.all(
    fichiers.map(async (f, i) => ({
      filename: `inspiration-${i + 1}${f.name.match(/\.[a-z0-9]+$/i)?.[0] ?? ".jpg"}`,
      content: Buffer.from(await f.arrayBuffer()).toString("base64"),
    })),
  );

  const html =
    `<div style="max-width:640px;margin:auto;font-family:Arial,sans-serif;color:#3b302c">` +
    `<p style="font-family:Georgia,serif;font-size:22px;letter-spacing:3px;color:#5a4c47">SISTERCOOK</p>` +
    `<p>Nouvelle demande de gâteau personnalisé (devis à établir).</p>` +
    tableauHtml("Demande", resume(d)) +
    `<p style="margin-top:20px;color:#8a7a72">${piecesJointes.length} photo(s) d'inspiration en pièce jointe.</p></div>`;

  try {
    await envoyerEmail({
      sujet: `Demande de gâteau · ${d.nom} · ${d.date.split("-").reverse().join("/")}`,
      html,
      repondreA: d.email,
      piecesJointes,
    });
  } catch (err) {
    console.error(err);
    return Response.json({ message: "L'envoi n'a pas abouti." }, { status: 502 });
  }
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
