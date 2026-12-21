import { exigerAdmin } from "@/lib/auth";
import { emailClientConfigure, envoiConfigure } from "@/lib/envoi";
import { pushConfigure } from "@/lib/push";
import { baseConfiguree } from "@/lib/supabase";

export async function GET() {
  const refus = await exigerAdmin();
  if (refus) return refus;
  return Response.json({
    base: baseConfiguree(),
    emailBoutique: envoiConfigure(),
    emailClient: emailClientConfigure(),
    notifications: pushConfigure(),
    clePublique: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? null,
  });
}
