import "server-only";
import { Resend } from "resend";
import type { Dictionary } from "@/i18n/dictionaries";

type Args = { to: string; dict: Dictionary; confirmUrl: string; unsubscribeUrl: string; idempotencyKey: string };

// Sends the double opt-in email. Returns false when sending is not configured or fails.
export async function sendConfirmationEmail({ to, dict, confirmUrl, unsubscribeUrl, idempotencyKey }: Args) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn("[waitlist] RESEND_API_KEY missing: confirmation email not sent");
    // locally there is no key: count it as sent, so the signup and its screen can be tried
    // (the link to confirm is in this log); on the live site a missing key stays an error
    if (process.env.NODE_ENV === "development") {
      console.warn(`[waitlist] confirm link: ${confirmUrl}`);
      return true;
    }
    return false;
  }
  const resend = new Resend(apiKey);
  const e = dict.email;
  const { error } = await resend.emails.send(
    {
      from: process.env.EMAIL_FROM ?? "Showtime <bonjour@mail.showtime.baby>",
      replyTo: "hello@showtime.baby",
      to,
      subject: e.subject,
      text: `${e.body}\n\n${e.button}: ${confirmUrl}\n\n${e.footer}\n${e.unsubscribe}: ${unsubscribeUrl}`,
      html: html({ body: e.body, button: e.button, footer: e.footer, unsubscribe: e.unsubscribe, confirmUrl, unsubscribeUrl }),
    },
    { idempotencyKey },
  );
  if (error) {
    console.error("[waitlist] Resend error", error.name);
    return false;
  }
  return true;
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function html(p: { body: string; button: string; footer: string; unsubscribe: string; confirmUrl: string; unsubscribeUrl: string }) {
  // Pink and ink, like the print. Plain tables so it renders in every mail client.
  return `<!doctype html><html><body style="margin:0;background:#e682b8;font-family:Helvetica,Arial,sans-serif;color:#2b2929">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#e682b8"><tr><td align="center" style="padding:40px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px">
<tr><td style="font-size:56px;line-height:0.85;font-weight:700;letter-spacing:-2px;padding-bottom:32px">show<br>time</td></tr>
<tr><td style="font-size:20px;line-height:1.45;padding-bottom:28px">${esc(p.body)}</td></tr>
<tr><td style="padding-bottom:36px"><a href="${esc(p.confirmUrl)}" style="display:inline-block;background:#2b2929;color:#e682b8;font-size:18px;font-weight:700;text-decoration:none;padding:16px 28px">${esc(p.button)}</a></td></tr>
<tr><td style="font-size:14px;line-height:1.5">${esc(p.footer)}<br><a href="${esc(p.unsubscribeUrl)}" style="color:#2b2929">${esc(p.unsubscribe)}</a></td></tr>
</table></td></tr></table></body></html>`;
}
