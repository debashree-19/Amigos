import { site } from "@/config/site";

// Sends email through Resend's HTTPS API (no package needed). Set
// RESEND_API_KEY and EMAIL_FROM in .env.local. Without a key nothing is sent:
// the server log notes it, and outside production prints the email so links
// can be followed while developing.
export async function sendEmail({ to, subject, html, text }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.warn(`Email not sent (RESEND_API_KEY not set): "${subject}"`);
    if (process.env.NODE_ENV !== "production") console.info(text);
    return false;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || `${site.name} <onboarding@resend.dev>`,
        to: [to],
        reply_to: site.email,
        subject,
        html,
        text,
      }),
    });
    if (!res.ok) {
      console.error(
        `Email "${subject}" failed: ${res.status} ${await res.text()}`,
      );
      return false;
    }
    return true;
  } catch (err) {
    console.error(`Email "${subject}" failed:`, err);
    return false;
  }
}

// Absolute link to a page on this site, for emails.
export function siteLink(path) {
  const base = (
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ).replace(/\/+$/, "");
  return `${base}${path}`;
}

const escapeHtml = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );

// A simple branded email with one button, as HTML and plain text.
export function actionEmail({ name, intro, button, url, outro }) {
  const greeting = `Hello ${name},`;
  const html = `<!DOCTYPE html>
<html><body style="margin:0;padding:0;background:#f7f5f1;font-family:Arial,Helvetica,sans-serif;color:#1c1b19">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f7f5f1;padding:32px 16px">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e3dfd8">
<tr><td style="background:#003740;padding:20px 28px;border-bottom:4px solid #b95118">
<span style="color:#ffffff;font-size:20px;font-weight:bold">${escapeHtml(site.name)}</span>
<span style="color:#f0894a;font-size:12px;letter-spacing:1px;text-transform:uppercase;margin-left:6px">Global Solutions</span>
</td></tr>
<tr><td style="padding:28px">
<p style="margin:0 0 16px;font-size:16px">${escapeHtml(greeting)}</p>
<p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#4b4741">${escapeHtml(intro)}</p>
<p style="margin:0 0 24px"><a href="${escapeHtml(url)}" style="display:inline-block;background:#b95118;color:#ffffff;text-decoration:none;font-weight:bold;font-size:15px;padding:12px 28px;border-radius:999px">${escapeHtml(button)}</a></p>
<p style="margin:0 0 8px;font-size:13px;color:#6e6960">Or copy this link into your browser:</p>
<p style="margin:0 0 24px;font-size:13px;word-break:break-all"><a href="${escapeHtml(url)}" style="color:#003740">${escapeHtml(url)}</a></p>
<p style="margin:0;font-size:13px;line-height:1.6;color:#6e6960">${escapeHtml(outro)}</p>
</td></tr>
<tr><td style="background:#f7f5f1;padding:16px 28px;font-size:12px;color:#6e6960">${escapeHtml(site.legalName)}, ${escapeHtml(site.address.city)}, ${escapeHtml(site.address.state)}<br>Questions? Write to <a href="mailto:${escapeHtml(site.email)}" style="color:#003740">${escapeHtml(site.email)}</a></td></tr>
</table></td></tr></table>
</body></html>`;
  const text = `${greeting}\n\n${intro}\n\n${button}: ${url}\n\n${outro}\n\n${site.legalName}\nQuestions? Write to ${site.email}`;
  return { html, text };
}
