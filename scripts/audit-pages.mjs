// Fetches every page of the sitemap and checks status, canonical, hreflang (reciprocal), robots, structured data and partner links.
// Usage: node scripts/audit-pages.mjs [base URL, default http://127.0.0.1:8081]
import { readFileSync } from "node:fs";
const base = (process.argv[2] ?? "http://127.0.0.1:8081").replace(/\/$/, ""), SITE = "https://disordia.com";
const sm = readFileSync(new URL("../public/sitemap.xml", import.meta.url), "utf8");
const paths = [...sm.matchAll(/<loc>https:\/\/disordia\.com([^<]*)<\/loc>/g)].map((m) => m[1] || "/");
const seen = new Map(), problems = [], types = {};
const bad = (p, m) => problems.push(`${p}: ${m}`);
const path = (u) => u.slice(SITE.length) || "/";
for (const p of paths) {
  const r = await fetch(base + p, { redirect: "manual" }), h = await r.text(), head = h.slice(0, h.indexOf("</head>"));
  if (r.status !== 200) bad(p, `status ${r.status}`);
  if (/noindex/.test(head) || /noindex/.test(r.headers.get("x-robots-tag") ?? "")) bad(p, "noindex");
  const can = [...head.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map((m) => m[1]);
  if (can.length !== 1 || path(can[0]) !== p) bad(p, `canonical ${can}`);
  const alt = Object.fromEntries([...head.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/gi)].map((m) => [m[1], path(m[2])]));
  if (Object.keys(alt).length && (Object.keys(alt).sort().join() !== "en,es,x-default" || alt["x-default"] !== alt.en || !Object.values(alt).includes(p))) bad(p, `hreflang ${JSON.stringify(alt)}`);
  const lang = h.match(/<html[^>]* lang="([^"]+)"/)?.[1];
  if (lang !== (/^\/es(\/|$)/.test(p) ? "es" : "en")) bad(p, `html lang ${lang}`);
  seen.set(p, alt);
  const nodes = [];
  for (const m of head.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { const d = JSON.parse(m[1]); nodes.push(...(d["@graph"] ?? [d])); } catch { bad(p, "invalid JSON-LD"); } }
  const count = (t) => nodes.filter((n) => n["@type"] === t).length;
  for (const n of nodes) types[n["@type"]] = (types[n["@type"]] ?? 0) + 1;
  if (count("Organization") !== 1 || count("WebSite") !== 1) bad(p, "Organization/WebSite not exactly once");
  if (p !== "/" && p !== "/es" && count("BreadcrumbList") !== 1) bad(p, "no BreadcrumbList");
  if (/^\/(es\/)?blog\/./.test(p) || /^\/(es\/)?experiences\/./.test(p)) { const a = nodes.find((n) => n["@type"] === "Article"); if (!a?.headline || !a.image || !a.datePublished || !a.author || !JSON.stringify(a).includes("linkedin.com")) bad(p, "Article incomplete"); }
  if (/aggregateRating|"@type":"Review"/.test(JSON.stringify(nodes))) bad(p, "rating in structured data");
  for (const m of h.matchAll(/<a [^>]*href="https:\/\/(?:www\.)?(?:viator|hellosafe)\.com[^>]*>/g)) if (!/rel="sponsored/.test(m[0])) bad(p, "partner link without rel=sponsored");
}
for (const [p, alt] of seen) for (const [l, o] of Object.entries(alt)) if (JSON.stringify(seen.get(o)) !== JSON.stringify(alt)) bad(p, `hreflang ${l} not reciprocal with ${o}`);
for (const p of ["/experiences/5383X1", "/es/experiences/5383X1"]) { const h = await (await fetch(base + p)).text(); if (!/noindex, follow/.test(h) || /rel="alternate"/.test(h)) bad(p, "booking page must be noindex without hreflang"); }
const paired = [...seen.values()].filter((a) => a.es).length;
console.log(`${paths.length} pages, ${paired} with an EN/ES pair, ${paths.length - paired} single-language`, types);
console.log(problems.length ? problems.join("\n") : "No problems");
process.exit(problems.length ? 1 : 0);
