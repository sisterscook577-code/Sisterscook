import { EMAIL_RE, TEL_RE } from "@/lib/demandeGateau";
import { clientAuth, comptesActifs, estEmailAdmin, ouvrirSession } from "@/lib/session";
import { base, causePanne } from "@/lib/supabase";

type NouveauCompte = { email: string; password: string; email_confirm: true; user_metadata: { nom: string; telephone: string } };

/** Crée le compte. Une ancienne invitation admin jamais acceptée (e-mail non confirmé) est simplement terminée. */
async function creerOuTerminer(compte: NouveauCompte) {
  const creation = await base().auth.admin.createUser(compte);
  if (!creation.error || !estEmailAdmin(compte.email)) return creation;
  const { data } = await base().auth.admin.listUsers({ perPage: 1000 });
  const invitee = data.users.find((u) => u.email?.toLowerCase() === compte.email && !u.email_confirmed_at);
  return invitee ? base().auth.admin.updateUserById(invitee.id, compte) : creation;
}

export async function POST(req: Request) {
  if (!comptesActifs()) return Response.json({ message: "La création de compte n'est pas encore activée." }, { status: 503 });
  const c = await req.json().catch(() => ({}));
  const nom = String(c.nom ?? "").trim().slice(0, 120);
  const email = String(c.email ?? "").trim().toLowerCase();
  const telephone = String(c.telephone ?? "").trim().slice(0, 30);
  const motDePasse = String(c.motDePasse ?? "");

  // L'adresse ADMIN_EMAIL devient administratrice en s'inscrivant (une seule fois : ensuite, le compte existe déjà).
  const admin = estEmailAdmin(email);
  if (c.admin && !admin) return Response.json({ message: "Cette adresse n'est pas celle de l'administratrice." }, { status: 403 });

  if (!admin && nom.length < 2) return Response.json({ message: "Indiquez votre nom et prénom." }, { status: 400 });
  if (!EMAIL_RE.test(email)) return Response.json({ message: "Cette adresse e-mail ne semble pas valide." }, { status: 400 });
  if (!admin && !TEL_RE.test(telephone)) return Response.json({ message: "Ce numéro de téléphone ne semble pas valide." }, { status: 400 });
  if (motDePasse.length < 8) return Response.json({ message: "Choisissez un mot de passe d'au moins 8 caractères." }, { status: 400 });

  const { error } = await creerOuTerminer({
    email,
    password: motDePasse,
    email_confirm: true,
    user_metadata: { nom, telephone },
  });
  if (error) {
    console.error("inscription", error.status, error.message);
    const deja = /already|exists|registered/i.test(error.message);
    return Response.json(
      { message: deja ? "Un compte existe déjà avec cette adresse. Connectez-vous." : `Le compte n'a pas pu être créé : ${causePanne(error)}.` },
      { status: deja ? 409 : 500 },
    );
  }
  const { data, error: e2 } = await clientAuth().auth.signInWithPassword({ email, password: motDePasse });
  if (e2 || !data.session) return Response.json({ message: "Compte créé : connectez-vous." }, { status: 200 });
  await ouvrirSession(data.session);
  return Response.json({ ok: true, admin });
}
