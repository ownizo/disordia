import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('all three transfer landings are localized, discoverable and link into Viator search',()=>{
 const sitemap=read('public/sitemap.xml'), llms=read('public/llms.txt'), landing=read('src/components/transfer-landing.tsx');
 for(const [url,route] of [['/transfers','src/routes/transfers.tsx'],['/es/traslados','src/routes/es/traslados.tsx'],['/fr/transferts','src/routes/fr/transferts.tsx']]){
  assert.ok(read(route).includes(`createFileRoute("${url}")`));
  assert.ok(sitemap.includes(`<loc>https://disordia.com${url}</loc>`));
  assert.ok(llms.includes(`https://disordia.com${url})`));
  assert.ok(read('src/components/shell.tsx').includes(`"${url}"`));
 }
 assert.ok(landing.includes('encodeURIComponent("airport transfer "+q.trim())'));
 assert.ok(landing.includes('...alternates(transferPaths.en,transferPaths.es,transferPaths.fr)'));
});
test('LLM and registry lead with experiences and preserve optional insurance',()=>{
 const llms=read('public/llms.txt'), mcp=read('src/lib/mcp/server.server.ts'), registry=JSON.parse(read('mcp/server.json'));
 assert.ok(llms.indexOf('## Experiences and transfers')<llms.indexOf('## Optional travel insurance'));
 assert.ok(llms.indexOf('search_experiences')<llms.indexOf('quote_trip'));
 assert.ok(mcp.includes('use search_experiences first'));
 assert.ok(mcp.includes('If the traveller specifically asks for insurance, use quote_trip directly'));
 assert.ok(mcp.includes('...TOOL_CATALOGUE.slice(4), ...TOOL_CATALOGUE.slice(0, 4)'));
 assert.equal(registry.name,'com.disordia/atlas');
 assert.ok(registry.description.length<=100);
 assert.ok(mcp.includes(`version: "${registry.version}"`));
});
test('six geographical clusters and six practical guides exist in all three languages with citations and live search paths',()=>{
 const rows=JSON.parse(read('src/lib/content/experience-guides.json')), sitemap=read('public/sitemap.xml'), llms=read('public/llms.txt');
 const paths={en:'/blog/',es:'/es/blog/',fr:'/fr/blog/'};
 assert.equal(rows.length,12);
 for(const cluster of ['asia','europe','africa','north-america','south-america','oceania'])assert.ok(rows.some(r=>r.cluster===cluster&&r.sources.length>=3&&r.places.length>=3));
 for(const r of rows){assert.ok(r.query&&r.sources.every(s=>s.url.startsWith('https://')));for(const l of Object.keys(paths)){const g=r.variants[l];assert.ok(g.title&&g.lead&&g.example&&g.sections.length===3&&g.checklist.length===3);const path=paths[l]+g.slug;assert.ok(sitemap.includes(`<loc>https://disordia.com${path}</loc>`),path);assert.ok(llms.includes(`https://disordia.com${path})`),path)}}
 const view=read('src/components/experience-editorial.tsx');assert.ok(view.includes('Official editorial reviewer')&&view.includes('AUTHOR.name')&&view.includes('Individual review pending'));
 assert.ok(view.indexOf('data-cta="experience-guide-book"')<view.indexOf('href={comparePath[lang]}',view.indexOf('data-cta="experience-guide-book"')));
});
