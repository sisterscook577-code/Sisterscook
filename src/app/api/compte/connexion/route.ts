import { causePanne } from "@/lib/supabase";
import { clientAuth, comptesActifs, estEmailAdmin, ouvrirSession } from "@/lib/session";

export async function POST(req: Request) {
  if (!comptesActifs()) return Response.json({ message: "La connexion n'est pas encore activée." }, { status: 503 });
  const c = await req.json().catch(() => ({}));
  const email = String(c.email ?? "").trim().toLowerCase();
  const { data, error } = await clientAuth().auth.signInWithPassword({ email, password: String(c.motDePasse ?? "") });
  if (error && error.status !== 400) {
    console.error("connexion", error.status, error.message);
    return Response.json({ message: `La connexion est momentanément indisponible : ${causePanne(error)}.` }, { status: 502 });
  }
  if (error || !data.session) return Response.json({ message: "E-mail ou mot de passe incorrect." }, { status: 401 });
  await ouvrirSession(data.session);
  return Response.json({ ok: true, admin: estEmailAdmin(email) });
}
