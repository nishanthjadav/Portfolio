import { neon } from "@neondatabase/serverless";

// Single Neon HTTP client for the whole app. The tagged-template form
// (`sql`select ... where slug = ${slug}``) parameterizes automatically — always
// use it; never string-concatenate user input into a query.
//
// `DATABASE_URL` is injected by the Vercel Neon integration in production and
// set in `.env.local` for local dev (pointed at a separate Neon dev branch).
// The non-null assertion is intentional: if the URL is missing we want a loud
// failure at first query, not a silent misconfiguration.
export const sql = neon(process.env.DATABASE_URL!);
