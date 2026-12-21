import { cookies } from "next/headers";
import { COOKIE, OPTIONS_COOKIE, adminConfigure, creerJeton, identifiantsValides } from "@/lib/auth";

export async function POST(req: Request) {
  if (!adminConfigure()) {
    return Response.json({ message: "L'espace admin n'est pas encore configuré (voir le guide de mise en route)." }, { status: 503 });
  }
  const { email = "", motDePasse = "" } = await req.json().catch(() => ({}));
  // petite pause pour ralentir les essais en série
  await new Promise((r) => setTimeout(r, 400));
  if (!identifiantsValides(String(email), String(motDePasse))) {
    return Response.json({ message: "E-mail ou mot de passe incorrect." }, { status: 401 });
  }
  (await cookies()).set(COOKIE, creerJeton(String(email)), OPTIONS_COOKIE);
  return Response.json({ ok: true });
}
