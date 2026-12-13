import { Resend } from "resend";
import { siteUrl } from "./siteUrl";
import { markdownToPlainParagraphs } from "./slug";
import type { Essay } from "./essays";

// Thin Resend wrapper for the newsletter. All sending goes through here so the
// "from" address and the API-key check live in one place.
//
// FROM must be an address on a domain you've verified in Resend (SPF/DKIM). Set
// RESEND_FROM (e.g. "Nishanth <essays@nishanthjadav.com>"); until the domain is
// verified, Resend only delivers from its onboarding sandbox to your own email.
const FROM = process.env.RESEND_FROM ?? "Nishanth Jadav <onboarding@resend.dev>";

function client(): Resend | null {
  const key = process.env.RESEND_API_KEY;
  return key ? new Resend(key) : null;
}

/** Send the double opt-in confirmation email. Returns false if not configured. */
export async function sendConfirmationEmail(email: string, confirmToken: string): Promise<boolean> {
  const resend = client();
  if (!resend) return false;
  const url = `${siteUrl()}/essays/confirm?token=${confirmToken}`;
  const { error } = await resend.emails.send({
    from: FROM,
    to: email,
    subject: "Confirm your subscription",
    text: `Thanks for subscribing to my essays.\n\nConfirm your email to start receiving them:\n${url}\n\nIf you didn't request this, just ignore this email and you won't be subscribed.`,
    html: `<p>Thanks for subscribing to my essays.</p><p><a href="${url}">Confirm your email</a> to start receiving them.</p><p style="color:#888;font-size:13px">If you didn't request this, just ignore this email and you won't be subscribed.</p>`,
  });
  return !error;
}

/**
 * Email one confirmed subscriber a newly published essay. Each gets their own
 * unsubscribe link (CAN-SPAM). Called once per subscriber by the publish action.
 */
export async function sendEssayEmail(
  to: string,
  unsubscribeToken: string,
  essay: Pick<Essay, "slug" | "title" | "date" | "body">
): Promise<boolean> {
  const resend = client();
  if (!resend) return false;
  const base = siteUrl();
  const essayUrl = `${base}/essays/${essay.slug}`;
  const unsubUrl = `${base}/essays/unsubscribe?token=${unsubscribeToken}`;
  const paragraphs = markdownToPlainParagraphs(essay.body);
  const paragraphsHtml = paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("");
  const paragraphsText = paragraphs.join("\n\n");
  const { error } = await resend.emails.send({
    from: FROM,
    to,
    subject: essay.title,
    text: `${essay.title}\n${essay.date}\n\n${paragraphsText}\n\nRead online: ${essayUrl}\n\nUnsubscribe: ${unsubUrl}`,
    html: `<h1 style="font-weight:500">${escapeHtml(essay.title)}</h1><p style="color:#888;font-style:italic">${escapeHtml(essay.date)}</p>${paragraphsHtml}<hr/><p style="color:#888;font-size:13px"><a href="${essayUrl}">Read online</a> · <a href="${unsubUrl}">Unsubscribe</a></p>`,
    // Native list-unsubscribe header so Gmail/Apple show a one-tap unsubscribe.
    headers: { "List-Unsubscribe": `<${unsubUrl}>` },
  });
  return !error;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
