import { base } from "@/lib/supabase";
import { utilisateurCourant } from "@/lib/session";

export async function POST(req: Request) {
  const u = await utilisateurCourant();
  if (!u) return Response.json({ message: "Ce lien a expiré. Demandez-en un nouveau." }, { status: 401 });
  const c = await req.json().catch(() => ({}));
  const motDePasse = String(c.motDePasse ?? "");
  if (motDePasse.length < 8) return Response.json({ message: "Choisissez un mot de passe d'au moins 8 caractères." }, { status: 400 });
  const { error } = await base().auth.admin.updateUserById(u.id, { password: motDePasse });
  if (error) return Response.json({ message: "Le mot de passe n'a pas pu être changé." }, { status: 500 });
  return Response.json({ ok: true, admin: u.admin });
}
