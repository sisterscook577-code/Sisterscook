import "server-only";
import { createECDH, hkdfSync } from "node:crypto";
import * as webpush from "web-push";
import { base, baseConfiguree, cleBase } from "@/lib/supabase";

/**
 * Notifications sur le téléphone de l'admin (Web Push), sans aucun réglage :
 * la paire de clés est calculée à partir de la clé secrète Supabase, toujours identique et jamais affichée.
 * Si cette clé secrète change, il suffit de réactiver les notifications depuis Réglages.
 */
function clesPush() {
  const prive = Buffer.from(hkdfSync("sha256", cleBase(), "sistercook", "notifications-push-v1", 32));
  const ec = createECDH("prime256v1");
  ec.setPrivateKey(prive);
  return { publique: ec.getPublicKey().toString("base64url"), privee: prive.toString("base64url") };
}

export const pushConfigure = baseConfiguree;

export const clePubliquePush = () => (pushConfigure() ? clesPush().publique : null);

/** Prévient tous les appareils inscrits. Renvoie le nombre de notifications acceptées. */
export async function notifierAdmins(titre: string, corps: string, url = "/admin") {
  if (!pushConfigure()) return 0;
  const { publique, privee } = clesPush();
  const vapidDetails = { subject: process.env.URL || "https://sisterscook.netlify.app", publicKey: publique, privateKey: privee };
  const { data, error } = await base().from("abonnements_push").select("endpoint, abonnement");
  if (error) throw error;
  const envois = await Promise.all(
    (data ?? []).map(async (a) => {
      try {
        await webpush.sendNotification(a.abonnement, JSON.stringify({ titre, corps, url }), {
          vapidDetails,
          TTL: 24 * 60 * 60,
          urgency: "high",
          timeout: 5000,
        });
        return true;
      } catch (err) {
        const code = (err as { statusCode?: number }).statusCode;
        // Abonnement expiré : on le retire.
        if (code === 404 || code === 410) await base().from("abonnements_push").delete().eq("endpoint", a.endpoint);
        else console.error("Notification non envoyée", err);
        return false;
      }
    }),
  );
  return envois.filter(Boolean).length;
}
