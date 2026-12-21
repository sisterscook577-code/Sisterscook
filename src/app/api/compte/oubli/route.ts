import { clientAuth, comptesActifs, origine } from "@/lib/session";

/** Envoie un lien pour choisir un nouveau mot de passe. Répond toujours pareil (ne révèle pas si le compte existe). */
export async function POST(req: Request) {
  if (!comptesActifs()) return Response.json({ message: "Indisponible pour le moment." }, { status: 503 });
  const c = await req.json().catch(() => ({}));
  const email = String(c.email ?? "").trim().toLowerCase();
  if (email) {
    const { error } = await clientAuth().auth.resetPasswordForEmail(email, { redirectTo: `${origine(req)}/compte/mot-de-passe` });
    if (error) console.error("oubli", error.message);
  }
  return Response.json({ ok: true });
}
