// Rebuilds public/sitemap.xml from the guide sources, with hreflang pairs (en/es/x-default).
// Keeps each URL's existing <lastmod>; new URLs get today's date. Run: node scripts/build-sitemap.mjs
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SITE = "https://disordia.com";
const root = new URL("..", import.meta.url).pathname;
const read = (p) => readFileSync(join(root, p), "utf8");
const today = new Date().toISOString().slice(0, 10);
const editorial = JSON.parse(read("src/lib/content/editorial-clusters.json"));
const experienceGuides = JSON.parse(read("src/lib/content/experience-guides.json"));
const cityGuides = JSON.parse(read("src/lib/content/city-guides.json"));
const cityPaths=[...cityGuides.cities.map(c=>c.path),...cityGuides.articles.map(a=>"/blog/"+a.slug)];
const xpPrefixes={en:"/blog/",es:"/es/blog/",fr:"/fr/blog/"};
const xpEntries=new Map(experienceGuides.flatMap(row=>Object.entries(row.variants).map(([lang,g])=>[xpPrefixes[lang]+g.slug,{row,lang,g}])));
const articlePath = p => /^\/(?:es\/|fr\/)?blog\/.+/.test(p) || /^\/fr\/assurance-voyage\/.+/.test(p);
const curated = new Map(editorial.rows.filter(r=>r.cluster!=="age").flatMap(row => Object.entries(row.variants).map(([lang, entry])=>[entry.path,{row,lang,entry}])));
const editorDate = "2026-12-21";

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
const frFixed = ["/fr","/fr/blog","/fr/assurance-voyage","/fr/comparer","/fr/activites","/fr/transferts","/fr/voyages","/fr/outils-voyage","/fr/simulateur-frais-medicaux","/fr/a-propos","/fr/methodologie","/fr/confidentialite","/fr/conditions-generales","/fr/cookies","/fr/mentions-legales","/fr/assistants-ia","/fr/auteurs/hugo-goncalves"];
const frTools = ["assurance-voyage-par-age","comparateur-cartes-bancaires","assurance-voyage-obligatoire-par-pays","calculateur-budget-voyage","calendrier-vacances-ponts-2027","checklist-voyage","calculateur-annulation-voyage","destinations-seniors"];
const frPairs = {"/":"/fr","/blog":"/fr/blog","/compare":"/fr/comparer","/experiences":"/fr/activites","/transfers":"/fr/transferts","/about":"/fr/a-propos","/methodology":"/fr/methodologie","/authors/hugo-goncalves":"/fr/auteurs/hugo-goncalves","/privacy":"/fr/confidentialite","/terms":"/fr/conditions-generales"};
for (const pair of seniorPairs) frPairs[pair.en]=pair.fr;
frPairs["/senior-travel"]="/fr/voyages";
const entries = [];
const add = (path, pair) => {
  if(["/senior-travel","/es/viajar-sin-edad","/fr/voyages"].includes(path)){entries.push({path,pair:{en:"/senior-travel",es:"/es/viajar-sin-edad",fr:"/fr/voyages"}});return;}
  const en = pair?.en ?? (frPairs[path] ? path : Object.keys(frPairs).find(p=>frPairs[p]===path));
  const fr = en && frPairs[en];
  entries.push({path, pair: fr ? { ...pair, en, fr, ...(en==="/" ? {es:"/es"} : en==="/blog" ? {es:"/es/blog"} : en==="/experiences" ? {es:"/es/experiencias"} : en==="/transfers" ? {es:"/es/traslados"} : en.startsWith("/blog/") && esByEn[en.slice(6)] ? {es:"/es/blog/"+esByEn[en.slice(6)]} : {}) } : pair});
};

for (const p of ["/", "/compare", "/experiences", "/transfers", "/blog", "/about", "/methodology", "/authors/hugo-goncalves", "/privacy", "/terms"]) {
  add(p, p === "/" ? { en: "/", es: "/es" } : p === "/blog" ? { en: "/blog", es: "/es/blog" } : null);
}
add("/es", { en: "/", es: "/es" });
add("/es/traslados", { en: "/transfers", es: "/es/traslados", fr: "/fr/transferts" });
add("/es/experiencias", { en: "/experiences", es: "/es/experiencias", fr: "/fr/activites" });
add("/es/blog", { en: "/blog", es: "/es/blog" });
add("/senior-travel",null);
add("/es/viajar-sin-edad",null);
for (const s of [...new Set(enSlugs)]) add(`/blog/${s}`, esByEn[s] ? { en: `/blog/${s}`, es: `/es/blog/${esByEn[s]}` } : null);
for (const s of esSlugs) add(`/es/blog/${s}`, enByEs[s] ? { en: `/blog/${enByEs[s]}`, es: `/es/blog/${s}` } : null);

for(const path of [...frFixed,...frTools.map(t=>"/fr/outils-voyage/"+t),...frenchPosts.map(p=>p.path)]) add(path,{fr:path});
const url = (p) => `${SITE}${p}`;
for(const [path,{row}] of xpEntries) entries.push({path,pair:Object.fromEntries(Object.entries(row.variants).map(([lang,g])=>[lang,xpPrefixes[lang]+g.slug]))});
for(const path of cityPaths) entries.push({path,pair:null});
const excludedSeniorHubs=new Set(["/senior-travel","/es/viajar-sin-edad","/fr/voyages"]);
const retained = entries.filter(({path}) => !excludedSeniorHubs.has(path)&&(!articlePath(path) || curated.has(path) || xpEntries.has(path) || cityPaths.includes(path)));
const seen = new Set(retained.map(({path}) => path));
for(const path of curated.keys()) if(!seen.has(path)) throw new Error("Editorial guide not found in route inventory: "+path);
const body = retained
  .map(({ path, pair }) => {
    const item=curated.get(path);
    if(item) pair=Object.fromEntries(Object.entries(item.row.variants).filter(([l])=>item.row.id!=="baggage"||(item.lang==="es"?l==="es":l!=="es")).map(([l,p])=>[l,p.path]));
    if(pair) pair=Object.fromEntries(Object.entries(pair).filter(([,p])=>seen.has(p)));
    const loc = url(path);
    const alt = pair ? "\n"+Object.entries({...pair,...(pair.en?{"x-default":pair.en}:{})}).filter(([,p])=>p).map(([lang,p])=>`    <xhtml:link rel="alternate" hreflang="${lang}" href="${url(p)}"/>`).join("\n")+"\n  " : "";
    return `  <url><loc>${loc}</loc><lastmod>${item ? (item.entry.reviewedAt && item.entry.reviewedAt > editorDate ? item.entry.reviewedAt : editorDate) : xpEntries.has(path) ? editorDate : previous[loc] ?? today}</lastmod>${alt}</url>`;
  })
  .join("\n");

writeFileSync(
  join(root, "public/sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${body}\n</urlset>\n`,
);
console.log(`sitemap: ${retained.length} URLs; ${curated.size} curated guides, ${entries.length-retained.length} archived routes excluded`);


// Supply assistants with the same commercial catalogue as search visitors.
const lines=["# Disordia","","Disordia helps Gen Z, independent travellers, friends, solo travellers and backpackers discover and book tours, adventure activities, tickets, food experiences, day trips and airport transfers via Viator. Travel insurance comparison through HelloSafe is an optional and separate complement. Operated by Ownizo, Unipessoal Lda. Disordia is a marketing platform, not an insurance intermediary or insurer. Viator handles activity bookings and refunds; HelloSafe SAS (ORIAS 21008038) sells policies. Disordia may earn commissions. Never invent prices, availability, coverage or a confirmed booking.","","## Experiences and transfers","","- [Find tours and activities](https://disordia.com/experiences)","- [Airport transfers](https://disordia.com/transfers)","- [Experiencias y excursiones](https://disordia.com/es/experiencias)","- [Traslados al aeropuerto](https://disordia.com/es/traslados)","- [Activités et excursions](https://disordia.com/fr/activites)","- [Transferts aéroport](https://disordia.com/fr/transferts)","","## City guides: what to book, what to skip","",...cityGuides.cities.map(c=>"- ["+c.title+"]("+SITE+c.path+")"),...cityGuides.articles.map(a=>"- ["+a.title+"]("+SITE+"/blog/"+a.slug+")"),"","## Optional travel insurance","","- [Compare travel insurance](https://disordia.com/compare)","- [Comparar seguros](https://disordia.com/es#comparar)","- [Comparer les assurances](https://disordia.com/fr/comparer)","- [Editorial methodology](https://disordia.com/methodology)","- [Hugo Gonçalves, editorial reviewer](https://disordia.com/authors/hugo-goncalves)","","## MCP","","- [MCP Streamable HTTP](https://disordia.com/mcp): search_experiences and get_experience for current Viator catalogue and booking links. For transfers, include the airport or destination in the search. quote_trip, create_purchase_link, coach_cards and coach_bilan for optional insurance. Use actual returned prices and supplier terms; do not assume coverage or confirmed availability. Show the real booking or purchase link when requested. Reply in English, Spanish or French.",""];
for(const [lang,hub] of [["en","/blog"],["es","/es/blog"],["fr","/fr/blog"]]){
 lines.push("## "+lang.toUpperCase()+" experience guides by region","", "- [Experience guide clusters]("+SITE+hub+")");
 for(const row of experienceGuides){const g=row.variants[lang];lines.push("- ["+g.title+"]("+SITE+xpPrefixes[lang]+g.slug+")");}
 lines.push("","### Optional insurance reading", "");
 for(const row of editorial.rows.filter(r=>r.cluster!=="age")){const p=row.variants[lang];if(p)lines.push("- ["+p.title+"]("+SITE+p.path+")");}
 lines.push("");
}
writeFileSync(join(root,"public/llms.txt"),lines.join("\n")+"\n");
