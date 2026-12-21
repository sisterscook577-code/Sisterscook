import { base } from "@/lib/supabase";
import { comptesActifs, ouvrirSession } from "@/lib/session";

/** Reçoit les jetons du lien envoyé par e-mail (invitation ou mot de passe oublié) et ouvre la session. */
export async function POST(req: Request) {
  if (!comptesActifs()) return Response.json({ message: "Indisponible." }, { status: 503 });
  const c = await req.json().catch(() => ({}));
  const access_token = String(c.access_token ?? "");
  const refresh_token = String(c.refresh_token ?? "");
  const { data } = await base().auth.getUser(access_token);
  if (!data.user || !refresh_token) return Response.json({ message: "Ce lien a expiré. Demandez-en un nouveau." }, { status: 401 });
  await ouvrirSession({ access_token, refresh_token });
  return Response.json({ ok: true });
}
