import { EMAIL_RE, TEL_RE } from "@/lib/demandeGateau";
import { clientAuth, comptesActifs, estEmailAdmin, ouvrirSession } from "@/lib/session";
import { base } from "@/lib/supabase";

export async function POST(req: Request) {
  if (!comptesActifs()) return Response.json({ message: "La création de compte n'est pas encore activée." }, { status: 503 });
  const c = await req.json().catch(() => ({}));
  const nom = String(c.nom ?? "").trim().slice(0, 120);
  const email = String(c.email ?? "").trim().toLowerCase();
  const telephone = String(c.telephone ?? "").trim().slice(0, 30);
  const motDePasse = String(c.motDePasse ?? "");

  if (nom.length < 2) return Response.json({ message: "Indiquez votre nom et prénom." }, { status: 400 });
  if (!EMAIL_RE.test(email)) return Response.json({ message: "Cette adresse e-mail ne semble pas valide." }, { status: 400 });
  if (!TEL_RE.test(telephone)) return Response.json({ message: "Ce numéro de téléphone ne semble pas valide." }, { status: 400 });
  if (motDePasse.length < 8) return Response.json({ message: "Choisissez un mot de passe d'au moins 8 caractères." }, { status: 400 });
  if (estEmailAdmin(email)) {
    return Response.json({ message: "Cette adresse est celle de l'administratrice : utilisez « Créer le compte administrateur » sur /admin." }, { status: 400 });
  }

  const { error } = await base().auth.admin.createUser({
    email,
    password: motDePasse,
    email_confirm: true,
    user_metadata: { nom, telephone },
  });
  if (error) {
    const deja = /already|exists|registered/i.test(error.message);
    return Response.json(
      { message: deja ? "Un compte existe déjà avec cette adresse. Connectez-vous." : "Le compte n'a pas pu être créé. Réessayez." },
      { status: deja ? 409 : 500 },
    );
  }
  const { data, error: e2 } = await clientAuth().auth.signInWithPassword({ email, password: motDePasse });
  if (e2 || !data.session) return Response.json({ message: "Compte créé : connectez-vous." }, { status: 200 });
  await ouvrirSession(data.session);
  return Response.json({ ok: true });
}
