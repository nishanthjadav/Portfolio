export { auth as middleware } from "@/auth";

// Guard the admin area. The `authorized` callback in src/auth.ts returns true
// only when a session exists, and a session only exists for ADMIN_EMAIL — so
// this bounces everyone else to the sign-in page. This is UX/defense-in-depth,
// NOT the mutation security boundary: every server action re-checks auth()
// itself, because a server action is a public POST endpoint.
export const config = {
  matcher: ["/admin/:path*"],
};
