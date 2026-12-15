import { Suspense } from "react";
import { auth } from "@/auth";
import { getEssays, getUpNext, getSubscriberCounts, getSubscribers } from "@/lib/essays";
import { signInAction, signOutAction } from "./actions";
import EssayForm from "./EssayForm";
import EssayList from "./EssayList";
import UpNextEditor from "./UpNextEditor";
import StatusBanner from "./StatusBanner";

// Admin is dynamic (reads the session + live DB) and must never be cached.
export const dynamic = "force-dynamic";

// Private dashboard — only the owner sees it. Styled with plain Tailwind (not
// the essays palette); the live PREVIEW inside EssayForm still renders the real
// essay look via EssayArticle.
export default async function AdminPage() {
  const session = await auth();
  const email = session?.user?.email?.toLowerCase();
  const admin = process.env.ADMIN_EMAIL?.toLowerCase();
  const isAdmin = !!email && !!admin && email === admin;

  if (!isAdmin) {
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 text-neutral-900">
        <div className="rounded-xl border border-neutral-200 bg-white p-8 shadow-sm">
          <h1 className="text-xl font-semibold">Essays admin</h1>
          <p className="mt-2 text-sm text-neutral-500">
            Sign in to manage essays, the “up next” teaser, and subscribers.
          </p>
          <form action={signInAction} className="mt-6">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-md bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-700"
            >
              <GitHubMark />
              Sign in with GitHub
            </button>
          </form>
        </div>
      </main>
    );
  }

  const [essays, upNext, subs, subscribers] = await Promise.all([
    getEssays(),
    getUpNext(),
    getSubscriberCounts(),
    getSubscribers(),
  ]);

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      <div className="mx-auto max-w-5xl px-6 py-10">
        <header className="flex items-center justify-between border-b border-neutral-200 pb-6">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Essays admin</h1>
            <p className="mt-1 text-sm text-neutral-500">{session?.user?.email}</p>
          </div>
          <form action={signOutAction}>
            <button
              type="submit"
              className="rounded-md border border-neutral-300 bg-white px-4 py-2 text-sm font-medium transition hover:bg-neutral-100"
            >
              Sign out
            </button>
          </form>
        </header>

        {/* Stat strip */}
        <div className="mt-8 grid grid-cols-3 gap-4">
          <Stat label="Essays" value={essays.length} />
          <Stat label="Confirmed subscribers" value={subs.confirmed} />
          <Stat label="Pending confirmation" value={subs.pending} />
        </div>

        <div className="mt-8">
          <Suspense fallback={null}>
            <StatusBanner />
          </Suspense>
        </div>

        <Section title="“Up next” teaser" subtitle="Shown greyed at the top of the essays list. Leave blank to hide.">
          <UpNextEditor current={upNext?.title ?? ""} />
        </Section>

        <Section title="New essay" subtitle="Publishing emails confirmed subscribers and goes live immediately.">
          <EssayForm mode="create" />
        </Section>

        <Section title={`Existing essays (${essays.length})`}>
          <EssayList essays={essays} />
        </Section>

        <Section
          title={`Subscribers (${subscribers.length})`}
          subtitle="Everyone who's signed up. Pending means they haven't clicked the confirmation email yet."
        >
          {subscribers.length === 0 ? (
            <p className="text-sm text-neutral-400">No subscribers yet.</p>
          ) : (
            <ul className="divide-y divide-neutral-200">
              {subscribers.map((s) => (
                <li key={s.email} className="flex items-center justify-between gap-4 py-2.5 text-sm">
                  <span className="truncate">{s.email}</span>
                  <span
                    className={
                      "flex-shrink-0 rounded-full px-2 py-0.5 text-xs font-medium " +
                      (s.status === "confirmed"
                        ? "bg-green-100 text-green-700"
                        : "bg-amber-100 text-amber-700")
                    }
                  >
                    {s.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-neutral-200 bg-white p-4 shadow-sm">
      <div className="text-2xl font-semibold tabular-nums">{value}</div>
      <div className="mt-0.5 text-xs text-neutral-500">{label}</div>
    </div>
  );
}

function Section({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-8 rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
      <h2 className="text-base font-semibold">{title}</h2>
      {subtitle && <p className="mt-0.5 text-sm text-neutral-500">{subtitle}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function GitHubMark() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}
