import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync,readdirSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const dir=new URL("../src/lib/content",import.meta.url);
const posts=readdirSync(dir).filter(p=>/^fr-.*\.json$/.test(p)).flatMap(p=>JSON.parse(read("src/lib/content/"+p)));
const sitemap=read("public/sitemap.xml");
const editorial=JSON.parse(read("src/lib/content/editorial-clusters.json"));
const curated=new Set(editorial.rows.filter(r=>r.cluster!=="age").flatMap(r=>Object.values(r.variants).map(v=>v.path)));
const paths=new Set([...sitemap.matchAll(/<loc>https:\/\/disordia\.com([^<]*)<\/loc>/g)].map(m=>m[1]));
test("French catalogue contains all imported guides, product profiles and original age guides",()=>{
 assert.ok(posts.filter(p=>p.kind==="guide").length>=133);
 assert.equal(posts.filter(p=>p.kind==="product").length,6);
 assert.equal(new Set(posts.map(p=>p.path)).size,posts.length);
 assert.equal(new Set(posts.map(p=>p.title)).size,posts.length);
 for (const p of posts) {
  assert.ok(p.title&&p.dek&&p.body&&p.seoTitle);
  assert.equal(paths.has(p.path),curated.has(p.path),p.path);
  assert.ok(p.sources.every(s=>s.url.startsWith("https://")||s.url.startsWith("http://")));
 }
});
test("Archived French source links resolve to original routes or retained pages",()=>{
 const routes=new Set([...paths,"/fr/voyages",...posts.map(p=>p.path)]);
 for(const p of posts) {
  for(const path of p.related)assert.ok(routes.has(path),p.path+" → "+path);
  for(const m of p.body.matchAll(/\]\((\/[^)]+)\)/g))assert.ok(routes.has(m[1].split(/[?#]/)[0]),p.path+" → "+m[1]);
 }
});
test("language alternates are reciprocal for all sitemap pairs",()=>{
 const entries=new Map([...sitemap.matchAll(/<url>(.*?)<\/url>/gs)].map(m=>{const loc=m[1].match(/<loc>(.*?)<\/loc>/)[1];const links=[...m[1].matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)].map(m=>m[2]);return [loc,links]}));
 for(const [url,links] of entries)for(const alt of links){assert.ok(entries.has(alt),alt);assert.ok(entries.get(alt).includes(url),url+" ↔ "+alt);}
});
