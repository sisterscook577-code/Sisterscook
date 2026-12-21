import "server-only";
import * as webpush from "web-push";
import { base, baseConfiguree } from "@/lib/supabase";

/**
 * Notifications sur le téléphone de l'admin (Web Push).
 *  - NEXT_PUBLIC_VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY : générées une fois (voir le guide)
 *  - VAPID_CONTACT : mailto:adresse de la propriétaire
 */
export function pushConfigure() {
  return Boolean(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY && baseConfiguree());
}

export async function notifierAdmins(titre: string, corps: string, url = "/admin") {
  if (!pushConfigure()) return;
  webpush.setVapidDetails(
    process.env.VAPID_CONTACT || "mailto:contact@example.com",
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!,
    process.env.VAPID_PRIVATE_KEY!,
  );
  const { data } = await base().from("abonnements_push").select("endpoint, abonnement");
  await Promise.all(
    (data ?? []).map(async (a) => {
      try {
        await webpush.sendNotification(a.abonnement, JSON.stringify({ titre, corps, url }));
      } catch (err) {
        const code = (err as { statusCode?: number }).statusCode;
        // Abonnement expiré : on le retire.
        if (code === 404 || code === 410) await base().from("abonnements_push").delete().eq("endpoint", a.endpoint);
        else console.error("Notification non envoyée", err);
      }
    }),
  );
}
