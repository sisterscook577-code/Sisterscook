import { EMAIL_RE } from "@/lib/demandeGateau";
import { envoiConfigure, envoyerEmail, tableauHtml } from "@/lib/envoi";

export async function POST(req: Request) {
  if (!envoiConfigure()) {
    return Response.json({ message: "L'envoi en ligne n'est pas encore activé." }, { status: 503 });
  }
  const c = (await req.json().catch(() => ({}))) as Record<string, string>;
  const nom = String(c.nom ?? "").trim();
  const email = String(c.email ?? "").trim();
  const message = String(c.message ?? "").trim();
  if (nom.length < 2 || !EMAIL_RE.test(email) || message.length < 5) {
    return Response.json({ message: "Merci de remplir votre nom, votre e-mail et votre message." }, { status: 400 });
  }
  try {
    await envoyerEmail({
      sujet: `Message de ${nom} · site Sisterscook`,
      repondreA: email,
      html: tableauHtml("Nouveau message", [
        ["Nom", nom],
        ["E-mail", email],
        ["Téléphone", c.telephone],
        ["Message", message],
      ]),
    });
  } catch (err) {
    console.error(err);
    return Response.json({ message: "L'envoi n'a pas abouti." }, { status: 502 });
  }
  return Response.json({ ok: true });
}
