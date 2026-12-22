// Rebuilds public/sitemap.xml from the guide sources, with hreflang pairs (en/es/x-default).
// Keeps each URL's existing <lastmod>; new URLs get today's date. Run: node scripts/build-sitemap.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SITE = "https://disordia.com";
const root = new URL("..", import.meta.url).pathname;
const read = (p) => readFileSync(join(root, p), "utf8");
const today = new Date().toISOString().slice(0, 10);
const editorial = JSON.parse(read("src/lib/content/editorial-clusters.json"));
const experienceGuides = JSON.parse(read("src/lib/content/experience-guides.json"));
const cityGuides = JSON.parse(read("src/lib/content/city-guides.json"));
const liveGuides = JSON.parse(read("src/lib/content/live-guides.json"));
const prefixes = { en: "/blog/", es: "/es/blog/" };
const editorDate = "2026-12-21";

const previous = Object.fromEntries(
  [...read("public/sitemap.xml").matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod>/g)].map((m) => [m[1], m[2]]),
);

// One entry per indexable URL. `pair` holds the paths of the same page in each language.
const entries = [];
const add = (path, pair, date) => entries.push({ path, pair, date });
const addPair = (en, es, date) => { add(en, { en, es }, date); add(es, { en, es }, date); };
for (const p of ["/compare", "/about", "/methodology", "/authors/hugo-goncalves", "/privacy", "/terms"]) add(p);
addPair("/", "/es");
addPair("/experiences", "/es/experiencias");
addPair("/transfers", "/es/traslados");
addPair("/blog", "/es/blog");
for (const row of editorial.rows) for (const [lang, v] of Object.entries(row.variants))
  add(v.path, row.id === "baggage" ? { [lang]: v.path } : Object.fromEntries(Object.entries(row.variants).map(([l, p]) => [l, p.path])), v.reviewedAt && v.reviewedAt > editorDate ? v.reviewedAt : editorDate);
for (const row of experienceGuides) addPair(prefixes.en + row.variants.en.slug, prefixes.es + row.variants.es.slug, editorDate);
for (const c of cityGuides.cities) { const es = cityGuides.es.find((e) => e.id === c.id); if (es) addPair(c.path, es.path); else add(c.path); }
for (const a of cityGuides.articles) add("/blog/" + a.slug);
const livePath = (g) => prefixes[g.lang] + g.slug;
for (const g of liveGuides) { const o = liveGuides.find((x) => x.key === g.key && x.lang !== g.lang); add(livePath(g), o ? { [g.lang]: livePath(g), [o.lang]: livePath(o) } : undefined, "2026-12-22"); }

const paths = new Set(entries.map((e) => e.path));
const gone = new Set(JSON.parse(read("src/lib/content/gone.json")));
if (paths.size !== entries.length) throw new Error("Duplicate URL in the sitemap");
for (const p of paths) if (gone.has(p) || p.startsWith("/fr") || p.endsWith(".html")) throw new Error("Removed URL in the sitemap: " + p);

const url = (p) => `${SITE}${p}`;
const body = entries
  .map(({ path, pair, date }) => {
    const alt = pair?.en && pair?.es ? "\n" + [["en", pair.en], ["es", pair.es], ["x-default", pair.en]].map(([l, p]) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${url(p)}"/>`).join("\n") + "\n  " : "";
    return `  <url><loc>${url(path)}</loc><lastmod>${date ?? previous[url(path)] ?? today}</lastmod>${alt}</url>`;
  })
  .join("\n");

writeFileSync(
  join(root, "public/sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${body}\n</urlset>\n`,
);
console.log(`sitemap: ${entries.length} URLs`);


// Supply assistants with the same commercial catalogue as search visitors.
const lines=["# Disordia","","Disordia helps Gen Z, independent travellers, friends, solo travellers and backpackers discover and book tours, adventure activities, tickets, food experiences, day trips and airport transfers via Viator. Travel insurance comparison through HelloSafe is an optional and separate complement. Operated by Ownizo, Unipessoal Lda. Disordia is a marketing platform, not an insurance intermediary or insurer. Viator handles activity bookings and refunds; HelloSafe SAS (ORIAS 21008038) sells policies. Disordia may earn commissions. Never invent prices, availability, coverage or a confirmed booking.","","## Experiences and transfers","","- [Find tours and activities](https://disordia.com/experiences)","- [Airport transfers](https://disordia.com/transfers)","- [Experiencias y excursiones](https://disordia.com/es/experiencias)","- [Traslados al aeropuerto](https://disordia.com/es/traslados)","","## City guides: what to book, what to skip","",...[...cityGuides.cities,...cityGuides.es].map(c=>"- ["+c.title+"]("+SITE+c.path+")"),...cityGuides.articles.map(a=>"- ["+a.title+"]("+SITE+"/blog/"+a.slug+")"),"","## 2027 events and coverage questions","",...liveGuides.map(g=>"- ["+g.title+"]("+SITE+livePath(g)+")"),"","## Optional travel insurance","","- [Compare travel insurance](https://disordia.com/compare)","- [Comparar seguros](https://disordia.com/es#comparar)","- [Editorial methodology](https://disordia.com/methodology)","- [Hugo Gonçalves, editorial reviewer](https://disordia.com/authors/hugo-goncalves)","","## MCP","","- [MCP Streamable HTTP](https://disordia.com/mcp): search_experiences and get_experience for current Viator catalogue and booking links. For transfers, include the airport or destination in the search. quote_trip, create_purchase_link, coach_cards and coach_bilan for optional insurance. Use actual returned prices and supplier terms; do not assume coverage or confirmed availability. Show the real booking or purchase link when requested. Reply in English or Spanish.",""];
for(const [lang,hub] of [["en","/blog"],["es","/es/blog"]]){
 lines.push("## "+lang.toUpperCase()+" experience guides by region","", "- [Experience guide clusters]("+SITE+hub+")");
 for(const row of experienceGuides){const g=row.variants[lang];lines.push("- ["+g.title+"]("+SITE+prefixes[lang]+g.slug+")");}
 lines.push("","### Optional insurance reading", "");
 for(const row of editorial.rows){const p=row.variants[lang];if(p)lines.push("- ["+p.title+"]("+SITE+p.path+")");}
 lines.push("");
}
writeFileSync(join(root,"public/llms.txt"),lines.join("\n")+"\n");
