import gone from "../../src/lib/content/gone.json";

/**
 * Two permanent rules that Netlify's redirects file cannot express:
 *  - 410 Gone for content removed on purpose: the whole French site (/fr, /fr/*) and the senior guides in gone.json.
 *  - 301 from "/page.html" to "/page". Real files (and the App Builder's /__grok/ and /.well-known/) are left alone.
 */
interface GoneEvent {
  url: URL;
  req: { method: string };
}

const removed = new Set<string>(gone);

const page = (es: boolean) => {
  const t = es
    ? { title: "Esta página ya no existe", body: "La hemos retirado a propósito. No es tu conexión, somos nosotros.", home: "/es", homeLabel: "Ir al inicio", more: "/es/experiencias", moreLabel: "Qué hacer en tu destino" }
    : { title: "This page is gone", body: "We removed it on purpose. It is not your connection, it is us.", home: "/", homeLabel: "Go to the homepage", more: "/experiences", moreLabel: "Things to do" };
  return `<!DOCTYPE html><html lang="${es ? "es" : "en"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${t.title} · Disordia</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#fff;color:#1a1a1a;font:17px/1.6 system-ui,sans-serif}main{max-width:34rem;padding:2rem}h1{font-size:2rem;line-height:1.2;margin:1.5rem 0 .5rem}a{color:inherit;font-weight:600;margin-right:1.25rem}</style></head><body><main><img src="/disordia-logo.svg" alt="Disordia" width="168" height="53"><h1>${t.title}</h1><p>${t.body}</p><p><a href="${t.home}">${t.homeLabel}</a><a href="${t.more}">${t.moreLabel}</a></p></main></body></html>`;
};

export default function goneMiddleware(event: GoneEvent, next: () => unknown | Promise<unknown>): unknown | Promise<unknown> {
  const method = (event.req.method ?? "GET").toUpperCase();
  if (method !== "GET" && method !== "HEAD") return next();
  const raw = event.url.pathname;
  if (raw.startsWith("/__grok") || raw.startsWith("/.well-known/")) return next();
  const isHtml = /\.html$/i.test(raw);
  const path = `/${raw.replace(/^\/+/, "").replace(/\/+$/, "").replace(/\.html$/i, "")}`;
  if (path === "/fr" || path.startsWith("/fr/") || removed.has(path)) {
    return new Response(method === "HEAD" ? null : page(path.startsWith("/es/")), {
      status: 410,
      headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=3600", "x-robots-tag": "noindex" },
    });
  }
  if (isHtml) {
    const clean = path.replace(/(^|\/)index$/i, "") || "/";
    return new Response(null, { status: 301, headers: { location: `${clean}${event.url.search}`, "cache-control": "public, max-age=3600" } });
  }
  return next();
}
