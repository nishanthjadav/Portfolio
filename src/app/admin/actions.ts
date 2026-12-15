"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth, signIn, signOut } from "@/auth";
import {
  createEssay,
  updateEssay,
  deleteEssay,
  setUpNext,
  getEssay,
  getConfirmedSubscribers,
  type EssayInput,
} from "@/lib/essays";
import { sendEssayEmail } from "@/lib/email";

// Server actions are PUBLIC POST endpoints — middleware protects the /admin
// *page*, but not these. So every mutating action re-checks the session here.
// This is the real security boundary.
async function requireAdmin() {
  const session = await auth();
  const email = session?.user?.email?.toLowerCase();
  const admin = process.env.ADMIN_EMAIL?.toLowerCase();
  if (!email || !admin || email !== admin) {
    throw new Error("Unauthorized");
  }
}

const MAX_BODY_BYTES = 1_000_000; // ~1 MB cap on the uploaded .txt

// Valid month names for the month dropdown. Kept here so the server validates
// against the same list the form offers.
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

// Pull the metadata fields (title/month/day/year) out of a submitted FormData.
// Body is handled separately (resolveBody) because it's required on create but
// optional on edit. Day is optional (blank → null → reader shows "Month Year").
function parseEssayMeta(formData: FormData): Omit<EssayInput, "body"> {
  const title = String(formData.get("title") ?? "").trim();
  const month = String(formData.get("month") ?? "").trim();
  const yearRaw = String(formData.get("year") ?? "").trim();
  const dayRaw = String(formData.get("day") ?? "").trim();

  if (!title) throw new Error("Title is required");
  if (!MONTHS.includes(month)) throw new Error("A valid month is required");

  const year = Number.parseInt(yearRaw, 10);
  if (!Number.isFinite(year)) throw new Error("Year must be a number");

  let day: number | null = null;
  if (dayRaw) {
    const d = Number.parseInt(dayRaw, 10);
    if (!Number.isInteger(d) || d < 1 || d > 31) {
      throw new Error("Day must be between 1 and 31 (or left blank)");
    }
    day = d;
  }

  return { title, month, day, year };
}

// Resolve the essay body from the form. Two possible sources, in priority order:
//   1. an uploaded .txt file (if one was chosen), else
//   2. the inline textarea ("bodyText").
// Returns null if neither was provided (valid on edit = keep existing body).
async function resolveBody(formData: FormData): Promise<string | null> {
  const file = formData.get("body");
  if (file instanceof File && file.size > 0) {
    if (file.size > MAX_BODY_BYTES) throw new Error("Body file is too large (max ~1 MB)");
    const text = await file.text();
    if (text.trim()) return text;
  }
  const typed = formData.get("bodyText");
  if (typeof typed === "string" && typed.trim()) return typed;
  return null;
}

// Paths to refresh so published changes go live immediately (ISR otherwise
// only refreshes hourly). Always includes the list + sitemap; pass slugs for
// the affected reading page(s).
function revalidateEssay(...slugs: string[]) {
  revalidatePath("/essays");
  revalidatePath("/essays/feed.xml");
  revalidatePath("/sitemap.xml");
  for (const slug of slugs) revalidatePath(`/essays/${slug}`);
}

export async function createEssayAction(formData: FormData) {
  await requireAdmin();
  const meta = parseEssayMeta(formData);
  const body = await resolveBody(formData);
  if (!body) throw new Error("A body is required — upload a .txt or type it in");
  const slug = await createEssay({ ...meta, body });
  revalidateEssay(slug);
  // Notify confirmed subscribers. Best-effort: never let an email failure block
  // publishing. We await so the serverless function doesn't get torn down
  // mid-send, but swallow per-send errors inside the helper.
  const emailed = await notifySubscribers(slug);
  // Redirect with a status so the dashboard can show a clear confirmation
  // banner. `emailed` tells the user how many subscribers were notified.
  redirect(
    `/admin?${new URLSearchParams({
      status: "published",
      title: meta.title,
      emailed: String(emailed),
    })}`
  );
}

// Email every confirmed subscriber the just-published essay. Failures are
// logged and ignored so a flaky send never surfaces as a publish error.
// Returns the number of subscribers successfully emailed (0 if none / Resend
// not configured) so the caller can confirm it in the UI.
async function notifySubscribers(slug: string): Promise<number> {
  let sent = 0;
  try {
    const essay = await getEssay(slug);
    if (!essay) return 0;
    const subscribers = await getConfirmedSubscribers();
    for (const sub of subscribers) {
      try {
        const ok = await sendEssayEmail(sub.email, sub.unsubscribeToken, essay);
        if (ok) sent++;
      } catch (err) {
        console.error(`Failed to email ${sub.email}:`, err);
      }
    }
  } catch (err) {
    console.error("notifySubscribers failed:", err);
  }
  return sent;
}

export async function updateEssayAction(formData: FormData) {
  await requireAdmin();
  const currentSlug = String(formData.get("currentSlug") ?? "").trim();
  if (!currentSlug) throw new Error("Missing essay reference");

  const meta = parseEssayMeta(formData);
  // Body is optional on edit: if no new .txt/text was provided, keep the
  // existing body so you can fix a title/date without re-uploading anything.
  const newBody = await resolveBody(formData);
  let body = newBody;
  if (body === null) {
    const existing = await getEssay(currentSlug);
    if (!existing) throw new Error("Essay not found");
    body = existing.body;
  }

  // Slug is always kept stable so published URLs never break.
  await updateEssay(currentSlug, { ...meta, body });
  revalidateEssay(currentSlug);
  redirect(`/admin?${new URLSearchParams({ status: "updated", title: meta.title })}`);
}

export async function deleteEssayAction(formData: FormData) {
  await requireAdmin();
  const slug = String(formData.get("slug") ?? "").trim();
  if (!slug) throw new Error("Missing essay reference");
  await deleteEssay(slug);
  revalidateEssay(slug);
  redirect(`/admin?${new URLSearchParams({ status: "deleted" })}`);
}

// Saves the "up next" teaser. Unlike the other actions, this does NOT redirect
// — a full-page redirect here would reload /admin and wipe any in-progress
// (unsaved) state in the New-essay form. Instead it returns a result the
// client editor confirms inline, and revalidates so fresh data is available.
export async function setUpNextAction(title: string): Promise<{ ok: boolean }> {
  await requireAdmin();
  const trimmed = title.trim();
  await setUpNext(trimmed || null);
  revalidatePath("/essays");
  revalidatePath("/admin");
  return { ok: true };
}

export async function signInAction() {
  await signIn("github", { redirectTo: "/admin" });
}

export async function signOutAction() {
  await signOut({ redirectTo: "/admin" });
}
