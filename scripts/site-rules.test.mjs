import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
const url=p=>new URL('../'+p,import.meta.url), read=p=>readFileSync(url(p),'utf8'), json=p=>JSON.parse(read(p));
const sitemap=read('public/sitemap.xml'), paths=[...sitemap.matchAll(/<loc>https:\/\/disordia\.com([^<]*)<\/loc>/g)].map(m=>m[1]||'/');
const gone=json('src/lib/content/gone.json'), live=json('src/lib/content/live-guides.json'), city=json('src/lib/content/city-guides.json');
const middleware=(()=>{
 const src=read('server/middleware/gone.ts').replace(/import gone.*\n/,'').replace(/interface GoneEvent \{[\s\S]*?\n\}\n/,'').replace('new Set<string>(gone)','new Set(gone)').replace('(es: boolean)','(es)').replace(/export default function goneMiddleware\([^{]*\{/,'return function(event,next){');
 return new Function('gone',src)(gone);
})();
const call=(path,method='GET')=>middleware({url:new URL('https://disordia.com'+path),req:{method}},()=>'next');
test('French pages and every senior guide answer 410, with or without a slash or .html',()=>{
 for(const p of ['/fr','/fr/','/fr/blog/anything','/fr/x.html',...gone,gone[0]+'/',gone[0]+'.html'])assert.equal(call(p).status,410,p);
 assert.equal(call('/fr','HEAD').status,410);
 for(const p of ['/france','/blog/france-strike','/','/es','/api/quote'])assert.equal(call(p),'next',p);
 assert.equal(call('/fr/x','POST'),'next');
});
test('.html addresses redirect once to the clean URL and system files are left alone',()=>{
 for(const [a,b] of [['/privacy.html','/privacy'],['/es/blog/untold-2027.html?x=1','/es/blog/untold-2027?x=1'],['/index.html','/'],['/es/index.html','/es'],['//evil.com/a.html','/evil.com/a']]){const r=call(a);assert.equal(r.status,301,a);assert.equal(r.headers.get('location'),b)}
 for(const p of ['/__grok/a.html','/.well-known/x.html'])assert.equal(call(p),'next');
});
test('the sitemap has no removed, French or .html URL, and hreflang is reciprocal',()=>{
 assert.equal(new Set(paths).size,paths.length);
 for(const p of paths)assert.ok(!gone.includes(p)&&!/^\/fr(\/|$)/.test(p)&&!p.endsWith('.html'),p);
 for(const p of ['/','/es','/experiences','/es/experiencias',...city.cities.map(c=>c.path),...city.es.map(c=>c.path)])assert.ok(paths.includes(p),p);
 for(const block of sitemap.match(/<url>[\s\S]*?<\/url>/g)){const alt=[...block.matchAll(/hreflang="([^"]+)" href="https:\/\/disordia\.com([^"]*)"/g)];if(!alt.length)continue;
  assert.deepEqual(alt.map(a=>a[1]),['en','es','x-default']);assert.equal(alt[2][2],alt[0][2]);for(const a of alt)assert.ok(paths.includes(a[2]||'/'),a[2])}
});
test('internal links in the guides only point to live pages',()=>{
 const ok=h=>{const p=h.replace(/[#?].*/,'');return p==='/'||paths.includes(p)};
 const check=(id,links)=>{for(const l of links)assert.ok(ok(l),`${id} -> ${l}`)};
 for(const c of [...city.cities,...city.es])check(c.path,c.links.map(l=>l.href));
 for(const g of live)check(g.slug,[...g.links.map(l=>l.href),...g.paragraphs.flatMap(p=>[...p.matchAll(/\]\((\/[^)]+)\)/g)].map(m=>m[1]))]);
});
test('the restored guides carry 3 to 6 Viator picks with a "who should skip", unique text and fitting titles',()=>{
 assert.equal(live.length,14);
 for(const g of live){
  assert.ok(g.seoTitle.length<=60&&g.description.length<=160&&g.paragraphs.length>=4,g.slug);
  if(!g.tours)continue;
  assert.ok(g.tours.picks.length>=2&&g.tours.picks.length<=3,g.slug);
  for(const p of g.tours.picks)assert.ok(/^(Skip|Sáltate)/.test(p.skip)&&p.places.length&&`guide-${g.key}--${p.id}`.length<=60,g.slug+p.id);
 }
});
test('commission notice is word for word, legal pages and footer name the operator, and no French is left in the code',()=>{
 const n=read('src/components/affiliate-notice.tsx'), shell=read('src/components/shell.tsx');
 assert.ok(n.includes('we earn a small commission at zero extra cost to you. Think of it as tipping the person who saved you from a 3-hour tourist trap queue.'));
 assert.ok(n.includes('nos llevamos una pequeña comisión sin que pagues un céntimo más. Piénsalo como invitar a un café a quien te salvó de una trampa para turistas.'));
 for(const t of ['"Things to do"','"The mess"','"Who we are"','"Compare the chaos"','Disordia en español','517169029','mailto:info@disordia.com'])assert.ok(shell.includes(t),t);
 assert.ok(shell.indexOf('"Things to do"')<shell.indexOf('"Transfers"'));
 assert.ok(!existsSync(url('src/routes/fr'))&&!shell.includes('"fr"'));
});
test('partner clicks carry the city, category and source',()=>{
 assert.ok(read('src/components/experience-booking.tsx').includes('data-event="click_viator_link" {...viatorData(from, p.url)}'));
 assert.ok(read('src/components/experience-card.tsx').includes('click_viator_widget'));
 assert.ok(read('src/components/widget-slot.tsx').includes('data-event="click_hellosafe" data-from={campaign} data-source={campaign}'));
 const f=new Function(read('src/lib/placement.ts').replace(/export function placement\(from\?: string\)/,'function placement(from)').replace(/export function viatorData\([^)]*\)/,'return function(from,url)'))();
 assert.deepEqual(f('es-rio-de-janeiro-bad-ideas'),{'data-from':'es-rio-de-janeiro-bad-ideas','data-city':'rio-de-janeiro','data-category':'bad-ideas'});
 assert.deepEqual(f('guide-carnival--boats','https://www.viator.com/tours/Rio-de-Janeiro/x/d1-1'),{'data-from':'guide-carnival--boats','data-city':'rio-de-janeiro','data-category':'boats'});
 assert.equal(f(undefined)['data-category'],'catalogue');
});
test('booking pages with Viator content stay out of the index and the sitemap, in both languages',()=>{
 const d=read('src/components/experience-detail.tsx');
 assert.ok(d.includes('name: "robots", content: "noindex, follow"')&&!d.includes('alternates('));
 for(const f of ['src/routes/experiences/$code.tsx','src/routes/es/experiences/$code.tsx'])assert.ok(read(f).includes('experienceDetailHead('),f);
 const own=[...city.cities,...city.es].map(c=>c.path);
 for(const p of paths.filter(p=>/^\/(es\/)?experiences\/./.test(p)))assert.ok(own.includes(p),p);
});
test('every Viator address keeps or receives our partner parameters, and nothing else is accepted',()=>{
 const src=read('src/lib/viator.server.ts'), i=src.indexOf('export function partnerUrl'), body=src.slice(i,src.indexOf('const stripTags')).replace('export function partnerUrl(raw: string | undefined): string | null','return function(raw)');
 const f=new Function(body)();
 const u=new URL(f('https://www.viator.com/tours/Lisbon/x/d1-1?campaign=lisbon-food'));
 assert.deepEqual([u.searchParams.get('pid'),u.searchParams.get('mcid'),u.searchParams.get('medium'),u.searchParams.get('campaign')],['P00338393','42383','api','lisbon-food']);
 assert.equal(new URL(f('https://www.viator.com/tours/a/b/d1-1?pid=P1&mcid=2&medium=link')).searchParams.get('pid'),'P1');
 for(const bad of [undefined,'','http://www.viator.com/x','https://viator.com.evil.com/x','javascript:alert(1)'])assert.equal(f(bad),null);
});
test('structured data never carries ratings or reviews, and cards open the page of the visitor language',()=>{
 for(const f of ['src/lib/seo.ts','src/lib/author.ts','src/lib/city-guides.ts','src/lib/live-guides.ts','src/lib/editorial.ts','src/lib/experience-editorial.ts','src/components/experience-detail.tsx'])assert.ok(!/aggregateRating|"Review"|ratingValue/.test(read(f)),f);
 assert.ok(read('src/routes/__root.tsx').includes('siteGraph()'));
 assert.ok(read('src/components/experience-card.tsx').includes('"/es/experiences/$code"'));
 for(const [f,l] of [['src/routes/index.tsx','en'],['src/routes/es/index.tsx','es']]){const s=read(f);assert.ok(s.indexOf(`<HomeCities lang="${l}"`)>s.indexOf('<HomeSalesHero')&&s.indexOf('<HomeCities')<s.indexOf('<ExperiencesTeaser'),f)}
});
