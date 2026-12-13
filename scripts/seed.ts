// One-time migration: move the hardcoded essays + "up next" teaser from the
// old module (src/app/essays/essays.ts) into the database.
//
// Run with:  npx tsx scripts/seed.ts
//
// Idempotent: it creates the schema if missing and skips essays whose slug is
// already present, so re-running is safe. Reads DATABASE_URL from .env.local.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { config } from "dotenv";
import { neon } from "@neondatabase/serverless";
import { ESSAYS, UP_NEXT } from "../src/app/essays/essays";

// Load .env.local (Next's convention) — dotenv defaults to .env otherwise.
config({ path: ".env.local" });

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error("DATABASE_URL is not set. Add it to .env.local first.");
  process.exit(1);
}

const sql = neon(DATABASE_URL);

async function main() {
  // 1. Apply schema. neon() can't run a multi-statement string in one call, so
  //    strip -- comments (inline and full-line), then split on ";" and run each
  //    statement. Stripping inline comments matters because one of them contains
  //    a semicolon that would otherwise split a statement mid-way.
  const schema = readFileSync(join(process.cwd(), "scripts", "schema.sql"), "utf8");
  const statements = schema
    .split("\n")
    .map((line) => line.replace(/--.*$/, "")) // drop everything after -- on each line
    .join("\n")
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);
  for (const stmt of statements) {
    await sql.query(stmt);
  }
  console.log(`Applied schema (${statements.length} statements).`);

  // 2. Insert essays (skip existing slugs). body[] → raw text joined by blank
  //    lines. ESSAYS is newest-first; insert in REVERSE (oldest first) so the
  //    auto-increment id ascends with chronology — newest essay ends up with
  //    the highest id, matching how getEssays() sorts (created_at desc, id desc).
  let inserted = 0;
  for (const essay of [...ESSAYS].reverse()) {
    const existing = await sql`select 1 from essays where slug = ${essay.slug} limit 1`;
    if (existing.length > 0) {
      console.log(`  skip (exists): ${essay.slug}`);
      continue;
    }
    const body = essay.body.join("\n\n");
    // Parse year from the trailing number in the date label, fall back to 0.
    const year = Number.parseInt(essay.date.match(/\d{4}/)?.[0] ?? "0", 10);
    await sql`
      insert into essays (slug, title, month, "date", year, body)
      values (${essay.slug}, ${essay.title}, ${essay.month}, ${essay.date}, ${year}, ${body})
    `;
    inserted++;
    console.log(`  inserted: ${essay.slug}`);
  }
  console.log(`Inserted ${inserted} essay(s).`);

  // 3. Up-next teaser.
  await sql`update settings set up_next = ${UP_NEXT?.title ?? null} where id = 1`;
  console.log(`Set up_next = ${UP_NEXT?.title ?? "(null)"}.`);

  console.log("Seed complete.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
