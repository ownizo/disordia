import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const {sources,rows}=JSON.parse(read("src/lib/content/editorial-clusters.json"));
const sitemap=read("public/sitemap.xml");
const paths=new Set([...sitemap.matchAll(/<loc>https:\/\/disordia\.com([^<]*)<\/loc>/g)].map(m=>m[1]));
const variants=rows.flatMap(r=>Object.entries(r.variants).map(([lang,p])=>({lang,...p,row:r})));
test("a compact, unique, localized guide catalogue with citations and worked scenarios",()=>{
 assert.ok(variants.length>=60&&variants.length<100);
 assert.equal(new Set(variants.map(p=>p.path)).size,variants.length);
 for(const p of variants){
  assert.ok(p.title&&p.lead&&p.cta&&p.example,p.path);
  assert.equal(p.checks.length,3,p.path);
  assert.ok(p.row.sources.length>=1);
  assert.ok(p.row.sources.every(s=>sources[s]?.url.startsWith("https://")),p.path);
  assert.ok(p.reviewedAt===null||/^\d{4}-\d{2}-\d{2}$/.test(p.reviewedAt));
  assert.equal(paths.has(p.path),p.row.cluster!=="age",p.path);
 }
});
test("only curated article URLs are submitted in the sitemap and llms catalogue",()=>{
 const article=p=>/^\/(?:es\/|fr\/)?blog\/.+/.test(p)||/^\/fr\/assurance-voyage\/.+/.test(p);
 const xp=JSON.parse(read("src/lib/content/experience-guides.json"));
 const city=JSON.parse(read("src/lib/content/city-guides.json")).articles.map(a=>"/blog/"+a.slug);
 const prefix={en:"/blog/",es:"/es/blog/",fr:"/fr/blog/"};
 const retained=new Set([...variants.filter(p=>p.row.cluster!=="age").map(p=>p.path),...xp.flatMap(r=>Object.entries(r.variants).map(([l,p])=>prefix[l]+p.slug)),...city]);
 assert.deepEqual(new Set([...paths].filter(article)),retained);
 const llms=read("public/llms.txt");
 for(const p of variants)assert.equal(llms.includes("https://disordia.com"+p.path+")"),p.row.cluster!=="age",p.path);
 for(const p of ["", "/compare","/experiences","/es/experiencias","/fr/comparer","/fr/activites"])assert.ok(paths.has(p||"/"));
});
test("archive meta and review flag are conditional; purchase remains live",()=>{
 const model=read("src/lib/editorial.ts"),view=read("src/components/editorial-guide.tsx");
 assert.ok(model.includes('content:"noindex, follow"'));
 assert.ok(model.includes('entry.reviewedAt?{reviewedBy:PERSON'));
 assert.ok(view.includes("post.reviewedAt?c.reviewed:c.reviewer"));
 assert.ok(view.includes("<WidgetSlot")&&view.includes("intent={post.intent}")&&view.includes("campaign="));
 assert.ok(view.includes("post.sources.map"));
 for(const p of ["src/routes/blog/$slug.tsx","src/routes/es/blog/$slug.tsx","src/components/fr-article.tsx"])assert.ok(read(p).includes("editorialHead"));
});
