import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync,readdirSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const catalogue=JSON.parse(read("src/lib/content/senior-locales.json"));
const pairs=JSON.parse(read("src/lib/content/senior-pairs.json"));
const fr=readdirSync(new URL("../src/lib/content",import.meta.url)).filter(p=>/^fr-.*\.json$/.test(p)).flatMap(p=>JSON.parse(read("src/lib/content/"+p)));
const sitemap=read("public/sitemap.xml");
const editorial=JSON.parse(read("src/lib/content/editorial-clusters.json"));
const curated=new Set(editorial.rows.filter(r=>r.cluster!=="age").flatMap(r=>Object.values(r.variants).map(v=>v.path)));
const paths=new Set([...sitemap.matchAll(/<loc>https:\/\/disordia\.com([^<]*)<\/loc>/g)].map(m=>m[1]));
test("every French senior or itinerary topic has all three localizations",()=>{
 const required=fr.filter(p=>p.senior||p.planning||p.key==="pre-existing").map(p=>p.key).sort();
 assert.deepEqual(pairs.map(p=>p.key).sort(),required);
 for(const l of ["en","es","fr"]){assert.equal(new Set(pairs.map(p=>p[l])).size,pairs.length);for(const p of pairs)assert.equal(paths.has(p[l]),curated.has(p[l]),p[l]);}
 for(const path of ["/senior-travel","/es/viajar-sin-edad","/fr/voyages"])assert.ok(!paths.has(path),path);
});
test("editorial texts have localized titles, substantive bodies, FAQ and working internal paths",()=>{
 const originalRoutes=new Set([...paths,"/senior-travel","/es/viajar-sin-edad","/fr/voyages",...pairs.flatMap(p=>[p.en,p.es,p.fr])]);
 for(const [lang,prefix] of [["en","/blog/"],["es","/es/blog/"]]){
  const files=readdirSync(new URL("../src/lib/content",import.meta.url)).filter(p=>p.startsWith(lang+"-")&&p.endsWith(".ts"));
  const all=files.map(p=>read("src/lib/content/"+p)).join("\n")+(lang==="en"?read("src/lib/posts.ts"):"");
  for(const match of all.matchAll(/\bslug:\s*["\']([a-z0-9-]+)["\']/g))originalRoutes.add(prefix+match[1]);
 }
 for(const r of catalogue){
  assert.notEqual(r.en.title,r.es.title);
  for(const lang of ["en","es"]){
   const p=r[lang];assert.ok(p.title&&p.seoTitle&&p.dek);assert.ok(p.paragraphs.join(" ").split(/\s+/).length>=130,r.key+" "+lang);assert.ok(p.faqs.length);
   for(const text of p.paragraphs)for(const m of text.matchAll(/\]\((\/[^)]+)\)/g))assert.ok(originalRoutes.has(m[1].split(/[?#]/)[0]),r.key+" → "+m[1]);
   assert.ok(p.sources.every(s=>/^https?:\/\//.test(s.url)));
  }
 }
});
