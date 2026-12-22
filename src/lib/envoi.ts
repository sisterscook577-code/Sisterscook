/**
 * Réception des demandes par e-mail via Resend (https://resend.com).
 * Variables d'environnement (Vercel → Settings → Environment Variables) :
 *  - RESEND_API_KEY      : clé API Resend
 *  - COMMANDES_EMAIL     : adresse qui reçoit les demandes
 *  - EXPEDITEUR_EMAIL    : (facultatif) adresse d'envoi vérifiée sur Resend,
 *                          par défaut "Sisterscook <onboarding@resend.dev>"
 */
export function envoiConfigure() {
  return Boolean(process.env.RESEND_API_KEY && process.env.COMMANDES_EMAIL);
}

/**
 * L'e-mail de remerciement au client n'est envoyé que si un expéditeur sur un
 * domaine vérifié est configuré (Resend refuse sinon l'envoi vers d'autres adresses).
 */
export function emailClientConfigure() {
  return envoiConfigure() && Boolean(process.env.EXPEDITEUR_EMAIL);
}

export type PieceJointe = { filename: string; content: string };

export async function envoyerEmail(opts: {
  sujet: string;
  html: string;
  a?: string;
  repondreA?: string;
  piecesJointes?: PieceJointe[];
}) {
  if (!envoiConfigure()) throw new Error("ENVOI_NON_CONFIGURE");
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.EXPEDITEUR_EMAIL || "Sisterscook <onboarding@resend.dev>",
      to: opts.a ? [opts.a] : process.env.COMMANDES_EMAIL!.split(",").map((s) => s.trim()),
      reply_to: opts.repondreA || undefined,
      subject: opts.sujet,
      html: opts.html,
      attachments: opts.piecesJointes?.length ? opts.piecesJointes : undefined,
    }),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Resend ${res.status}: ${detail.slice(0, 300)}`);
  }
}

export function echapper(v: unknown) {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function tableauHtml(titre: string, lignes: [string, unknown][]) {
  const rows = lignes
    .filter(([, v]) => v !== undefined && v !== null && String(v).trim() !== "")
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 12px 6px 0;color:#8a7a72;vertical-align:top;white-space:nowrap">${echapper(k)}</td><td style="padding:6px 0;color:#3b302c;white-space:pre-wrap">${echapper(v)}</td></tr>`,
    )
    .join("");
  return `<h2 style="font-family:Georgia,serif;color:#3b302c;font-weight:normal;border-bottom:1px solid #e5d8c3;padding-bottom:6px;margin:24px 0 8px">${echapper(titre)}</h2><table style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px">${rows}</table>`;
}

/** E-mail de remerciement au client (textes modifiables dans src/content/site.json). */
export async function envoyerRemerciement(opts: {
  a: string;
  prenom: string;
  sujet: string;
  intro: string;
  acompte: string;
  signature: string;
  details: [string, unknown][];
}) {
  if (!emailClientConfigure()) return false;
  const para = (t: string) => `<p style="margin:0 0 14px;line-height:1.6;white-space:pre-line">${echapper(t)}</p>`;
  const html =
    `<div style="max-width:600px;margin:auto;font-family:Arial,sans-serif;color:#3b302c;padding:24px">` +
    `<p style="font-family:Georgia,serif;font-size:22px;letter-spacing:4px;color:#5a4c47;text-align:center">Sisterscook</p>` +
    para(`Bonjour ${opts.prenom},`) +
    para(opts.intro) +
    `<p style="margin:0 0 14px;line-height:1.6;background:#f7f1ea;border-left:3px solid #b4955e;padding:12px 16px">${echapper(opts.acompte)}</p>` +
    tableauHtml("Récapitulatif", opts.details) +
    `<div style="margin-top:24px">${para(opts.signature)}</div></div>`;
  try {
    await envoyerEmail({ a: opts.a, sujet: opts.sujet, html, repondreA: process.env.COMMANDES_EMAIL?.split(",")[0]?.trim() });
    return true;
  } catch (err) {
    console.error("Remerciement client non envoyé", err);
    return false;
  }
}
