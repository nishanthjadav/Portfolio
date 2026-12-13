"use server";

import { randomUUID } from "node:crypto";
import { upsertPendingSubscriber } from "@/lib/essays";
import { sendConfirmationEmail } from "@/lib/email";

// Start a double opt-in subscription: store a PENDING subscriber and email them
// a confirmation link. They're only added to the real send list once they click
// it (handled by /essays/confirm). This is what stops someone from signing up
// another person's address — the victim just gets one ignorable email.
//
// Returns a plain result so the form can show a friendly message; we never
// reveal whether an address was already subscribed.
export type SubscribeResult = { ok: boolean; error?: string };

export async function subscribeAction(email: string): Promise<SubscribeResult> {
  const trimmed = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return { ok: false, error: "Please enter a valid email." };
  }

  try {
    const confirmToken = randomUUID();
    const unsubscribeToken = randomUUID();
    const result = await upsertPendingSubscriber(trimmed, confirmToken, unsubscribeToken);

    // Already confirmed → silently succeed (don't re-send, don't leak membership).
    if (result === null) return { ok: true };

    // New or still-pending → (re)send the confirmation link.
    const sent = await sendConfirmationEmail(trimmed, result.confirmToken);
    if (!sent) {
      // Row is stored but email failed (e.g. RESEND not configured yet). Don't
      // hard-fail the UX — but be honest that confirmation didn't go out.
      return { ok: false, error: "Couldn't send the confirmation email. Try again later." };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "Something went wrong. Try again." };
  }
}
