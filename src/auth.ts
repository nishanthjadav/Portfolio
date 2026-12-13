import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";

// Auth.js v5 config. The ONLY account allowed to sign in is ADMIN_EMAIL —
// everyone else is rejected in the signIn callback, so "has a session" is
// equivalent to "is the admin" everywhere else (middleware, server actions).
//
// JWT sessions (no DB adapter) keep this file free of any database import, so
// the same config can run on the edge (middleware.ts) and in Node (server
// actions) without a split config. Do NOT import "@/lib/db" from here.
export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [GitHub],
  session: { strategy: "jwt" },
  pages: {
    // Send unauthenticated users to our own /admin page (which renders a
    // sign-in button) rather than Auth.js's default page.
    signIn: "/admin",
  },
  callbacks: {
    // Gatekeeper: allow sign-in only for the single configured admin email.
    // Returning false aborts the sign-in, so no session is ever issued to
    // anyone else — even though GitHub itself would authenticate them.
    signIn({ profile, user }) {
      const admin = process.env.ADMIN_EMAIL?.toLowerCase();
      if (!admin) return false; // misconfigured → deny by default
      const email = (profile?.email ?? user?.email ?? "").toLowerCase();
      return email === admin;
    },
    // Used by middleware (export { auth as middleware }) to protect routes.
    authorized({ auth }) {
      return !!auth?.user;
    },
  },
});
