-- Essays schema. Run once per database (the Neon dev branch for local dev, and
-- again on the production branch before the first deploy).
--
-- Apply with: npx tsx scripts/seed.ts   (the seed script runs this first),
-- or paste into the Neon SQL editor.

create table if not exists essays (
  id         bigint generated always as identity primary key,
  slug       text not null unique,
  title      text not null,
  "date"     text not null,        -- full label, e.g. "December 2026"
  year       integer not null,
  month      text not null,        -- short label for the list page
  body       text not null,        -- RAW uploaded text; split into paragraphs at read time
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists essays_created_at_idx on essays (created_at desc);

create table if not exists settings (
  id      integer primary key default 1,
  up_next text,                    -- NULL = hide the "up next" teaser
  constraint settings_singleton check (id = 1)
);
insert into settings (id, up_next) values (1, null) on conflict (id) do nothing;

-- Newsletter subscribers (Resend sends; we own the list).
-- status: 'pending' until the double opt-in link is clicked, then 'confirmed'.
-- Only 'confirmed' rows receive essays. Tokens are opaque UUIDs used in the
-- confirm / unsubscribe links.
create table if not exists subscribers (
  id                bigint generated always as identity primary key,
  email             text not null unique,
  status            text not null default 'pending',
  confirm_token     text not null,
  unsubscribe_token text not null,
  created_at        timestamptz not null default now(),
  confirmed_at      timestamptz
);
create index if not exists subscribers_status_idx on subscribers (status);

