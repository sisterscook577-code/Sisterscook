import { connection } from "next/server";
import { comptesActifs, utilisateurCourant } from "@/lib/session";

export async function GET() {
  await connection();
  return Response.json(
    { actifs: comptesActifs(), utilisateur: await utilisateurCourant() },
    { headers: { "Cache-Control": "no-store" } },
  );
}

/** Mise à jour du nom et du téléphone. */
export async function PATCH(req: Request) {
  const u = await utilisateurCourant();
  if (!u) return Response.json({ message: "Connexion requise." }, { status: 401 });
  const c = await req.json().catch(() => ({}));
  const { base } = await import("@/lib/supabase");
  const { error } = await base().auth.admin.updateUserById(u.id, {
    user_metadata: { nom: String(c.nom ?? u.nom).trim().slice(0, 120), telephone: String(c.telephone ?? u.telephone).trim().slice(0, 30) },
  });
  if (error) return Response.json({ message: "Enregistrement impossible." }, { status: 500 });
  return Response.json({ ok: true });
}
