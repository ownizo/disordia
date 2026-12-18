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
const seniorPairs = JSON.parse(read("src/lib/content/senior-pairs.json"));
const enSlugs = [...slugsIn(read("src/lib/posts.ts")), ...files.filter((f) => f.startsWith("en-")).flatMap((f) => slugsIn(read(`src/lib/content/${f}`)))];
enSlugs.push(...seniorPairs.map(p=>p.en.slice("/blog/".length)));
const esPairs = files
  .filter((f) => f.startsWith("es-"))
  .flatMap((f) =>
    [...read(`src/lib/content/${f}`).matchAll(/\bslug:\s*"([a-z0-9-]+)",\s*\n\s*enSlug:\s*"([a-z0-9-]+)"/g)].map((m) => ({ es: m[1], en: m[2] })),
  );
esPairs.push(...seniorPairs.map(p=>({en:p.en.slice("/blog/".length),es:p.es.slice("/es/blog/".length)})));
const esSlugs = [...new Set(slugsIn(files.filter((f) => f.startsWith("es-")).map((f) => read(`src/lib/content/${f}`)).join("\n")))];
esSlugs.push(...seniorPairs.map(p=>p.es.slice("/es/blog/".length)).filter(s=>!esSlugs.includes(s)));
const esByEn = Object.fromEntries(esPairs.filter((p) => enSlugs.includes(p.en)).map((p) => [p.en, p.es]));
const enByEs = Object.fromEntries(Object.entries(esByEn).map(([en, es]) => [es, en]));

const previous = Object.fromEntries(
  [...read("public/sitemap.xml").matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod>/g)].map((m) => [m[1], m[2]]),
);

const frenchPosts = files.filter(f=>f.startsWith("fr-") && f.endsWith(".json")).flatMap(f=>JSON.parse(read(`src/lib/content/${f}`)));
const frFixed = ["/fr","/fr/blog","/fr/assurance-voyage","/fr/comparer","/fr/activites","/fr/voyages","/fr/outils-voyage","/fr/simulateur-frais-medicaux","/fr/a-propos","/fr/methodologie","/fr/confidentialite","/fr/conditions-generales","/fr/cookies","/fr/mentions-legales","/fr/assistants-ia","/fr/auteurs/hugo-goncalves"];
const frTools = ["assurance-voyage-par-age","comparateur-cartes-bancaires","assurance-voyage-obligatoire-par-pays","calculateur-budget-voyage","calendrier-vacances-ponts-2027","checklist-voyage","calculateur-annulation-voyage","destinations-seniors"];
const frPairs = {"/":"/fr","/blog":"/fr/blog","/compare":"/fr/comparer","/experiences":"/fr/activites","/about":"/fr/a-propos","/methodology":"/fr/methodologie","/authors/hugo-goncalves":"/fr/auteurs/hugo-goncalves","/privacy":"/fr/confidentialite","/terms":"/fr/conditions-generales"};
for (const pair of seniorPairs) frPairs[pair.en]=pair.fr;
frPairs["/senior-travel"]="/fr/voyages";
const entries = [];
const add = (path, pair) => {
  if(["/senior-travel","/es/viajar-sin-edad","/fr/voyages"].includes(path)){entries.push({path,pair:{en:"/senior-travel",es:"/es/viajar-sin-edad",fr:"/fr/voyages"}});return;}
  const en = pair?.en ?? (frPairs[path] ? path : Object.keys(frPairs).find(p=>frPairs[p]===path));
  const fr = en && frPairs[en];
  entries.push({path, pair: fr ? { ...pair, en, fr, ...(en==="/" ? {es:"/es"} : en==="/blog" ? {es:"/es/blog"} : en.startsWith("/blog/") && esByEn[en.slice(6)] ? {es:"/es/blog/"+esByEn[en.slice(6)]} : {}) } : pair});
};

for (const p of ["/", "/compare", "/experiences", "/blog", "/about", "/methodology", "/authors/hugo-goncalves", "/privacy", "/terms"]) {
  add(p, p === "/" ? { en: "/", es: "/es" } : p === "/blog" ? { en: "/blog", es: "/es/blog" } : null);
}
add("/es", { en: "/", es: "/es" });
add("/es/blog", { en: "/blog", es: "/es/blog" });
add("/senior-travel",null);
add("/es/viajar-sin-edad",null);
for (const s of [...new Set(enSlugs)]) add(`/blog/${s}`, esByEn[s] ? { en: `/blog/${s}`, es: `/es/blog/${esByEn[s]}` } : null);
for (const s of esSlugs) add(`/es/blog/${s}`, enByEs[s] ? { en: `/blog/${enByEs[s]}`, es: `/es/blog/${s}` } : null);

for(const path of [...frFixed,...frTools.map(t=>"/fr/outils-voyage/"+t),...frenchPosts.map(p=>p.path)]) add(path,{fr:path});
const url = (p) => `${SITE}${p}`;
const body = entries
  .map(({ path, pair }) => {
    const loc = url(path);
    const alt = pair ? "\n"+Object.entries({...pair,...(pair.en?{"x-default":pair.en}:{})}).filter(([,p])=>p).map(([lang,p])=>`    <xhtml:link rel="alternate" hreflang="${lang}" href="${url(p)}"/>`).join("\n")+"\n  " : "";
    return `  <url><loc>${loc}</loc><lastmod>${path==="/blog/travel-insurance-pre-existing-medical-conditions"&&(!previous[loc]||previous[loc]<"2026-12-18")?"2026-12-18":previous[loc] ?? today}</lastmod>${alt}</url>`;
  })
  .join("\n");

writeFileSync(
  join(root, "public/sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${body}\n</urlset>\n`,
);
console.log(`sitemap: ${entries.length} URLs (${Object.keys(esByEn).length} en/es pairs)`);

