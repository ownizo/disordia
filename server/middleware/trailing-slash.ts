/**
 * Permanent redirect from "/path/" to "/path" (query string kept).
 * The router already redirects these, but with a temporary 307; search engines
 * should see a 301 so the slash-less URL (the canonical one) keeps the ranking.
 */
interface TrailingSlashEvent {
  url: URL;
  req: { method: string };
}

export default function trailingSlashMiddleware(
  event: TrailingSlashEvent,
  next: () => unknown | Promise<unknown>,
): unknown | Promise<unknown> {
  const method = (event.req.method ?? "GET").toUpperCase();
  const path = event.url.pathname;
  if ((method === "GET" || method === "HEAD") && path.length > 1 && path.endsWith("/")) {
    // Collapse leading slashes too: "//evil.com/" must not become a protocol-relative redirect.
    const clean = `/${path.replace(/^\/+/, "").replace(/\/+$/, "")}`;
    return new Response(null, {
      status: 301,
      headers: { location: `${clean}${event.url.search}`, "cache-control": "public, max-age=3600" },
    });
  }
  return next();
}
