import { sql } from "./db";
import { slugify } from "./slug";

// Data-access layer for essays. Replaces the old hardcoded array that lived in
// src/app/essays/essays.ts — everything now reads/writes the Neon database.
//
// Reads are plain async functions called directly by the public (ISR) pages.
// Writes are called only from auth-guarded server actions in src/app/admin.
// No auth logic lives here on purpose: public pages read freely; the mutation
// boundary is enforced in the actions (and middleware).

export type Essay = {
  slug: string;
  title: string;
  month: string; // e.g. "December"
  day: number | null; // day of month, or null if not specified
  year: number;
  // Reader-page label, computed from the parts: "December 14, 2026" when a day
  // is set, otherwise "December 2026".
  date: string;
  // List-page label — always "Month Year" (no day).
  listDate: string;
  body: string; // raw Markdown, rendered to HTML at read time (EssayArticle)
};

// Shape of a row as it comes back from the `essays` table. `body` is the raw
// Markdown source, stored and returned verbatim.
type EssayRow = {
  slug: string;
  title: string;
  month: string;
  day: number | null;
  year: number;
  body: string;
};

// Compose the two display strings from the stored parts.
function formatReaderDate(month: string, day: number | null, year: number): string {
  return day ? `${month} ${day}, ${year}` : `${month} ${year}`;
}

function rowToEssay(row: EssayRow): Essay {
  return {
    slug: row.slug,
    title: row.title,
    month: row.month,
    day: row.day,
    year: row.year,
    date: formatReaderDate(row.month, row.day, row.year),
    listDate: `${row.month} ${row.year}`,
    body: row.body,
  };
}

// Fields accepted when creating/updating. `body` is the raw Markdown source
// (from the uploaded .md/.txt or the admin textarea); stored verbatim. `day`
// is optional (null = no day, reader shows just "Month Year").
export type EssayInput = {
  title: string;
  month: string;
  day: number | null;
  year: number;
  body: string;
};

// ---------------------------------------------------------------------------
// Reads
// ---------------------------------------------------------------------------

export async function getEssays(): Promise<Essay[]> {
  const rows = (await sql`
    select slug, title, month, day, year, body
    from essays
    order by created_at desc, id desc
  `) as EssayRow[];
  return rows.map(rowToEssay);
}

export async function getEssay(slug: string): Promise<Essay | undefined> {
  const rows = (await sql`
    select slug, title, month, day, year, body
    from essays
    where slug = ${slug}
    limit 1
  `) as EssayRow[];
  return rows[0] ? rowToEssay(rows[0]) : undefined;
}

export async function getUpNext(): Promise<{ title: string } | null> {
  const rows = (await sql`
    select up_next from settings where id = 1 limit 1
  `) as { up_next: string | null }[];
  const title = rows[0]?.up_next;
  return title ? { title } : null;
}

// ---------------------------------------------------------------------------
// Writes (called only from auth-guarded server actions)
// ---------------------------------------------------------------------------

/**
 * Insert a new essay. Slug is derived from the title; on a unique collision we
 * retry with -2, -3, … so two essays with the same title don't clash. Returns
 * the slug actually used (callers need it to revalidate /essays/<slug>).
 */
export async function createEssay(input: EssayInput): Promise<string> {
  const base = slugify(input.title) || "essay";
  // Try the base slug, then base-2, base-3, … until the insert succeeds.
  for (let attempt = 0; attempt < 50; attempt++) {
    const slug = attempt === 0 ? base : `${base}-${attempt + 1}`;
    const existing = (await sql`
      select 1 from essays where slug = ${slug} limit 1
    `) as unknown[];
    if (existing.length > 0) continue;
    const date = formatReaderDate(input.month, input.day, input.year);
    await sql`
      insert into essays (slug, title, month, day, "date", year, body)
      values (${slug}, ${input.title}, ${input.month}, ${input.day}, ${date}, ${input.year}, ${input.body})
    `;
    return slug;
  }
  throw new Error("Could not generate a unique slug for this essay");
}

/**
 * Update an existing essay by its slug. The slug (and thus the public URL) is
 * always left unchanged so published links never break — only the content
 * fields are updated.
 */
export async function updateEssay(currentSlug: string, input: EssayInput): Promise<void> {
  const date = formatReaderDate(input.month, input.day, input.year);
  await sql`
    update essays
    set title = ${input.title},
        month = ${input.month},
        day = ${input.day},
        "date" = ${date},
        year = ${input.year},
        body = ${input.body},
        updated_at = now()
    where slug = ${currentSlug}
  `;
}

export async function deleteEssay(slug: string): Promise<void> {
  await sql`delete from essays where slug = ${slug}`;
}

/** Set (or clear, with null) the "up next" teaser on the list page. */
export async function setUpNext(title: string | null): Promise<void> {
  await sql`update settings set up_next = ${title} where id = 1`;
}

// ---------------------------------------------------------------------------
// Newsletter subscribers (double opt-in; Resend sends the mail)
// ---------------------------------------------------------------------------

export type Subscriber = {
  email: string;
  status: "pending" | "confirmed";
  unsubscribeToken: string;
};

/**
 * Create (or refresh) a PENDING subscriber and return the confirm token to
 * email them. If the address already exists:
 *  - already confirmed → returns null (caller should silently succeed; don't
 *    re-send a confirmation to someone already on the list).
 *  - still pending → reuse the row, return its existing confirm token so a
 *    repeat signup just re-sends the same confirmation link.
 * Generating fresh tokens for brand-new rows uses crypto.randomUUID().
 */
export async function upsertPendingSubscriber(
  email: string,
  confirmToken: string,
  unsubscribeToken: string
): Promise<{ confirmToken: string } | null> {
  const normalized = email.trim().toLowerCase();
  const existing = (await sql`
    select status, confirm_token from subscribers where email = ${normalized} limit 1
  `) as { status: string; confirm_token: string }[];

  if (existing[0]) {
    if (existing[0].status === "confirmed") return null;
    return { confirmToken: existing[0].confirm_token };
  }

  await sql`
    insert into subscribers (email, status, confirm_token, unsubscribe_token)
    values (${normalized}, 'pending', ${confirmToken}, ${unsubscribeToken})
  `;
  return { confirmToken };
}

/** Confirm a subscriber by their confirm token. Returns true if a row flipped. */
export async function confirmSubscriber(token: string): Promise<boolean> {
  const rows = (await sql`
    update subscribers
    set status = 'confirmed', confirmed_at = now()
    where confirm_token = ${token} and status = 'pending'
    returning id
  `) as { id: number }[];
  return rows.length > 0;
}

/** Remove a subscriber by their unsubscribe token. Returns true if a row went. */
export async function unsubscribe(token: string): Promise<boolean> {
  const rows = (await sql`
    delete from subscribers where unsubscribe_token = ${token} returning id
  `) as { id: number }[];
  return rows.length > 0;
}

/** All confirmed subscribers — the send list for a new essay. */
export async function getConfirmedSubscribers(): Promise<Subscriber[]> {
  const rows = (await sql`
    select email, status, unsubscribe_token
    from subscribers
    where status = 'confirmed'
    order by created_at asc
  `) as { email: string; status: string; unsubscribe_token: string }[];
  return rows.map((r) => ({
    email: r.email,
    status: r.status as Subscriber["status"],
    unsubscribeToken: r.unsubscribe_token,
  }));
}

/** Counts for the admin dashboard. */
export async function getSubscriberCounts(): Promise<{ confirmed: number; pending: number }> {
  const rows = (await sql`
    select status, count(*)::int as n from subscribers group by status
  `) as { status: string; n: number }[];
  const confirmed = rows.find((r) => r.status === "confirmed")?.n ?? 0;
  const pending = rows.find((r) => r.status === "pending")?.n ?? 0;
  return { confirmed, pending };
}

/** Full subscriber list for the admin dashboard (confirmed + pending). */
export async function getSubscribers(): Promise<
  { email: string; status: "pending" | "confirmed" }[]
> {
  const rows = (await sql`
    select email, status
    from subscribers
    order by (status = 'confirmed') desc, created_at asc
  `) as { email: string; status: string }[];
  return rows.map((r) => ({ email: r.email, status: r.status as "pending" | "confirmed" }));
}

