// Minimal full-page HTML response in the essays palette, used by the confirm
// and unsubscribe routes. Returned from route handlers (not a React page) since
// these are simple one-shot landings reached from an email link.
export function messagePage(heading: string, body: string): Response {
  const esc = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="noindex" />
<title>${esc(heading)} · Essays</title>
<style>
  body { margin:0; min-height:100vh; display:flex; align-items:center; justify-content:center;
    background:#f5f1e6; color:#26231c;
    font-family:ui-monospace, "SF Mono", Menlo, monospace; padding:24px; }
  main { max-width:420px; text-align:center; }
  h1 { font-size:22px; font-weight:500; margin:0 0 12px; }
  p { font-size:15px; line-height:1.7; color:#69634f; margin:0 0 24px; }
  a { color:#26231c; }
</style>
</head>
<body>
<main>
  <h1>${esc(heading)}</h1>
  <p>${esc(body)}</p>
  <p><a href="/essays">← Essays</a></p>
</main>
</body>
</html>`;
  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
