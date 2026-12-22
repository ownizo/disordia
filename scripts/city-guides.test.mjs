import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
const url=p=>new URL('../'+p,import.meta.url), read=p=>readFileSync(url(p),'utf8');
const {cities,articles}=JSON.parse(read('src/lib/content/city-guides.json'));
const sitemap=read('public/sitemap.xml'), llms=read('public/llms.txt');
test('every city page has a route, four picks with a "who should skip", insurance bridge and sources',()=>{
 for(const c of cities){
  assert.ok(existsSync(url(`src/routes${c.path}.tsx`)),c.path);
  assert.equal(c.vibes.length,4);
  for(const v of c.vibes)assert.ok(v.body&&v.skip.startsWith('Skip')&&v.query&&v.cta,v.id);
  assert.ok(c.insurance.body&&c.links.length>=2&&c.links.length<=3&&c.sources.length>=3);
  assert.ok(sitemap.includes(`<loc>https://disordia.com${c.path}</loc>`)&&llms.includes(`https://disordia.com${c.path})`));
 }
});
test('city copy is never templated: no sentence appears on two pages',()=>{
 const seen=new Map();
 for(const [id,t] of [...cities.map(c=>[c.id,[c.verdict,...c.vibes.flatMap(v=>[v.body,v.skip]),...c.traps.items,c.insurance.body]]),...articles.map(a=>[a.slug,[a.lead,...a.sections.flatMap(s=>s.body)]])])
  for(const s of t.join(' ').split(/(?<=[.?!])\s+/).filter(s=>s.length>45)){assert.ok(!seen.has(s),`"${s}" in ${id} and ${seen.get(s)}`);seen.set(s,id)}
});
test('titles and descriptions fit a search result, and articles are in the sitemap',()=>{
 for(const p of [...cities,...articles]){assert.ok(p.seoTitle.length<=60,p.seoTitle);assert.ok(p.description.length<=158,`${p.description.length} ${p.description}`)}
 for(const a of articles)assert.ok(sitemap.includes(`<loc>https://disordia.com/blog/${a.slug}</loc>`));
});
test('partner links are marked sponsored and commercial pages disclose commission above the first link',()=>{
 assert.ok(read('src/components/experience-booking.tsx').includes('rel="sponsored noopener"'));
 const widget=read('src/components/widget-slot.tsx');
 assert.ok(/href=\{checkout\.url\}[^>]*rel="sponsored noopener"/.test(widget)&&/hellosafe\.com\/travel-insurance"[^>]*rel="sponsored noopener"/.test(widget));
 for(const f of ['components/city-guide','components/editorial-guide','components/experience-editorial','components/experiences-teaser','components/transfer-landing','routes/experiences/index','routes/experiences/$code','routes/es/experiencias','routes/fr/activites','routes/compare','routes/fr/comparer'])assert.ok(read(`src/${f}.tsx`).includes('<AffiliateNotice'),f);
});
