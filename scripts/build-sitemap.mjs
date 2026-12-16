// Rebuilds public/sitemap.xml from the guide sources, with hreflang pairs (en/es/x-default).
// Keeps each URL's existing <lastmod>; new URLs get today's date. Run: node scripts/build-sitemap.mjs
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SITE = "https://disordia.com";
const root = new URL("..", import.meta.url).pathname;
const read = (p) => readFileSync(join(root, p), "utf8");
const today = new Date().toISOString().slice(0, 10);

const slugsIn = (src) => [...src.matchAll(/\bslug:\s*["']([a-z0-9-]+)["']/g)].map((m) => m[1]);

// English guides: posts.ts + content/en-*.ts. Spanish guides: content/es-*.ts with their enSlug.
const contentDir = join(root, "src/lib/content");
const files = readdirSync(contentDir);
const enSlugs = [...slugsIn(read("src/lib/posts.ts")), ...files.filter((f) => f.startsWith("en-")).flatMap((f) => slugsIn(read(`src/lib/content/${f}`)))];
const esPairs = files
  .filter((f) => f.startsWith("es-"))
  .flatMap((f) =>
    [...read(`src/lib/content/${f}`).matchAll(/\bslug:\s*"([a-z0-9-]+)",\s*\n\s*enSlug:\s*"([a-z0-9-]+)"/g)].map((m) => ({ es: m[1], en: m[2] })),
  );
const esSlugs = [...new Set(slugsIn(files.filter((f) => f.startsWith("es-")).map((f) => read(`src/lib/content/${f}`)).join("\n")))];
const esByEn = Object.fromEntries(esPairs.filter((p) => enSlugs.includes(p.en)).map((p) => [p.en, p.es]));
const enByEs = Object.fromEntries(Object.entries(esByEn).map(([en, es]) => [es, en]));

const previous = Object.fromEntries(
  [...read("public/sitemap.xml").matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod>/g)].map((m) => [m[1], m[2]]),
);

const entries = [];
const add = (path, pair) => entries.push({ path, pair });

for (const p of ["/", "/compare", "/experiences", "/blog", "/about", "/methodology", "/authors/hugo-goncalves", "/privacy", "/terms"]) {
  add(p, p === "/" ? { en: "/", es: "/es" } : p === "/blog" ? { en: "/blog", es: "/es/blog" } : null);
}
add("/es", { en: "/", es: "/es" });
add("/es/blog", { en: "/blog", es: "/es/blog" });
for (const s of [...new Set(enSlugs)]) add(`/blog/${s}`, esByEn[s] ? { en: `/blog/${s}`, es: `/es/blog/${esByEn[s]}` } : null);
for (const s of esSlugs) add(`/es/blog/${s}`, enByEs[s] ? { en: `/blog/${enByEs[s]}`, es: `/es/blog/${s}` } : null);

const url = (p) => `${SITE}${p}`;
const body = entries
  .map(({ path, pair }) => {
    const loc = url(path);
    const alt = pair
      ? `\n    <xhtml:link rel="alternate" hreflang="en" href="${url(pair.en)}"/>\n    <xhtml:link rel="alternate" hreflang="es" href="${url(pair.es)}"/>\n    <xhtml:link rel="alternate" hreflang="x-default" href="${url(pair.en)}"/>\n  `
      : "";
    return `  <url><loc>${loc}</loc><lastmod>${previous[loc] ?? today}</lastmod>${alt}</url>`;
  })
  .join("\n");

writeFileSync(
  join(root, "public/sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${body}\n</urlset>\n`,
);
console.log(`sitemap: ${entries.length} URLs (${Object.keys(esByEn).length} en/es pairs)`);
