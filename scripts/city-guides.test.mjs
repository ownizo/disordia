import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
const url=p=>new URL('../'+p,import.meta.url), read=p=>readFileSync(url(p),'utf8');
const {cities,es,articles}=JSON.parse(read('src/lib/content/city-guides.json'));
const sitemap=read('public/sitemap.xml'), llms=read('public/llms.txt');
test('every city page has a route, four picks with a "who should skip", insurance bridge and sources',()=>{
 for(const c of [...cities,...es]){
  assert.ok(existsSync(url(`src/routes${c.path}.tsx`)),c.path);
  assert.ok(c.vibes.length>=4);
  for(const v of c.vibes)assert.ok(v.body&&/^(Skip|Sáltate)/.test(v.skip)&&v.query&&v.cta,v.id);
  assert.ok(c.insurance.body&&c.links.length>=2&&c.links.length<=3&&c.sources.length>=3);
  assert.ok(sitemap.includes(`<loc>https://disordia.com${c.path}</loc>`)&&llms.includes(`https://disordia.com${c.path})`));
 }
});
test('city copy is never templated: no sentence appears on two pages',()=>{
 const seen=new Map();
 for(const [id,t] of [...[...cities,...es].map(c=>[c.path,[c.verdict,...c.vibes.flatMap(v=>[v.body,v.skip]),...c.traps.items,c.insurance.body]]),...articles.map(a=>[a.slug,[a.lead,...a.sections.flatMap(s=>s.body)]])])
  for(const s of t.join(' ').split(/(?<=[.?!])\s+/).filter(s=>s.length>45)){assert.ok(!seen.has(s),`"${s}" in ${id} and ${seen.get(s)}`);seen.set(s,id)}
});
test('titles and descriptions fit a search result, and articles are in the sitemap',()=>{
 for(const p of [...cities,...es,...articles]){assert.ok(p.seoTitle.length<=60,p.seoTitle);assert.ok(p.description.length<=158,`${p.description.length} ${p.description}`)}
 for(const a of articles)assert.ok(sitemap.includes(`<loc>https://disordia.com/blog/${a.slug}</loc>`));
});
test('partner links are marked sponsored and commercial pages disclose commission above the first link',()=>{
 assert.ok(read('src/components/experience-booking.tsx').includes('rel="sponsored noopener"'));
 const widget=read('src/components/widget-slot.tsx');
 assert.ok(/href=\{checkout\.url\}[^>]*rel="sponsored noopener"/.test(widget)&&/hellosafe\.com\/travel-insurance"[^>]*rel="sponsored noopener"/.test(widget));
 for(const f of ['components/city-guide','components/editorial-guide','components/experience-editorial','components/experiences-teaser','components/transfer-landing','routes/experiences/index','routes/experiences/$code','routes/es/experiencias','routes/compare','components/live-guide'])assert.ok(read(`src/${f}.tsx`).includes('<AffiliateNotice'),f);
});
test('listings from other destinations are filtered out of a city page',()=>{
 const src=read('src/lib/city-guides.ts'), body=src.slice(src.indexOf('export const inPlaces'),src.indexOf('export const cityArticle =')).replace('export const inPlaces =','return').replace('places: string[], item: { title: string; url: string | null }','places, item');
 const inCity=new Function(body)(), bali=cities.find(c=>c.id==='bali').places, v=(slug,title)=>({title,url:`https://www.viator.com/tours/${slug}/x/d1-1`});
 assert.ok(!inCity(bali,v('Maui','Maui: Two Hour Beginner Group Surf Lesson in Kihei')));
 assert.ok(!inCity(bali,v('Oahu','Surf Lessons in Waikiki')));
 assert.ok(inCity(bali,v('Kuta','The best surf lessons')));
 assert.ok(inCity(bali,v('Nusa-Penida','Manta snorkeling')));
 assert.ok(inCity(cities[0].places,v('Sintra','Private Half Day Tour')));
 assert.ok(inCity(cities.find(c=>c.id==='rio-de-janeiro').places,v('Rio-de-Janeiro','Sunset sail')));
});
test('a click through to Viator reports city, origin and product',()=>{
 const src=read('src/components/visit-tracker.tsx'), i=src.indexOf('export function viatorClickEvent'), body=src.slice(i,src.indexOf('export function VisitTracker')).replace('export function','return function').replace(': Pick<Element, "getAttribute">','');
 const f=new Function(body)(), el=a=>({getAttribute:k=>a[k]??null});
 const href='https://www.viator.com/tours/Nusa-Penida/Manta/d123-182013P1?mcid=42383&campaign=bali-islands&pid=P1';
 assert.deepEqual(f(el({'data-event':'click_viator_link','data-from':'bali-islands',href})),{destination:'Nusa Penida',origin:'bali-islands',product:'182013P1'});
 assert.equal(f(el({'data-event':'click_hellosafe',href})),null);
});
test('legal and author pages name both partners and give a direct contact',()=>{
 for(const f of ['about','terms','privacy','methodology','authors/hugo-goncalves']){const s=read(`src/routes/${f}.tsx`);assert.ok(s.includes('Viator')&&s.includes('HelloSafe'),f)}
 for(const f of ['about','terms','privacy','methodology'])assert.ok(read(`src/routes/${f}.tsx`).includes('mailto:info@disordia.com'),f);
 assert.ok(read('src/routes/privacy.tsx').includes('517169029'));
});
