import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const css = read("src/styles.css");
const pick = name => css.match(new RegExp("--" + name + ": (#[0-9A-Fa-f]{6});"))?.[1];
function luminance(hex) {
  const values = hex.slice(1).match(/../g).map(x => parseInt(x, 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
  return values[0] * .2126 + values[1] * .7152 + values[2] * .0722;
}
function contrast(a, b) { const x = [luminance(a), luminance(b)].sort((a,b)=>a-b); return (x[1] + .05) / (x[0] + .05); }
test("normal text contrast meets the 4.5:1 target in the new design tokens", () => {
  for (const [a,b] of [["dz-action","dz-action-ink"],["dz-action-hover","dz-action-ink"],["color-ink","color-paper"],["color-muted","color-card"],["color-coral","color-card"],["color-coral","color-coral-ink"]]) assert.ok(contrast(pick(a),pick(b))>=4.5, a+" / "+b);
});
test("all three homes have both localized product routes and the original quote widget", () => {
  const hero=read("src/components/home-purchase.tsx");
  for (const [path, lang, anchor] of [["src/routes/index.tsx","en","compare"],["src/routes/es/index.tsx","es","comparar"],["src/routes/fr/index.tsx","fr","comparer"]]) {
    const s=read(path);
    assert.ok(s.includes(`<HomeSalesHero lang="${lang}" anchor="${anchor}"/>`));
    assert.ok(s.includes(`<HomeQuotePanel lang="${lang}" anchor="${anchor}">`));
    assert.ok(s.indexOf("<ExperiencesTeaser") < s.indexOf("<HomeQuotePanel"));
    assert.ok(s.includes("primaryAction={{href:"));
    assert.equal((s.match(/<WidgetSlot\b/g)||[]).length,1);
  }
  assert.ok(hero.includes('name="q"'));
  assert.ok(hero.includes('"to": "/fr/activites"'));
  assert.ok(hero.includes('"to": "/experiences"'));
  assert.ok(hero.includes('"to": "/es/experiencias"'));
  assert.ok(hero.includes('mode==="transfer"?"airport transfer "+q:q'));
});
test("article and product funnels retain real destination URLs", () => {
  const n=read("src/components/compare-nudge.tsx");
  const product=read("src/routes/experiences/$code.tsx");
  assert.ok(n.includes('data-cta="article-experiences"'));
  assert.ok(read("src/components/experience-booking.tsx").includes('href={p.url}'));
  assert.ok(read("src/components/experience-card.tsx").includes("Check availability"));
  assert.ok(product.indexOf('<aside id="booking"') < product.indexOf('What you are getting into'));
  const widget=read("src/components/widget-slot.tsx");
  assert.ok(widget.includes('fetch("/api/quote"'));
  assert.ok(widget.includes('fetch("/api/checkout"'));
  assert.ok(read("src/components/editorial-guide.tsx").includes("<WidgetSlot"));
});
