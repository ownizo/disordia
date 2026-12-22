# Editorial consolidation — 21 December 2026

This change adopts a reversible, commercial-first catalogue rather than rewriting the existing 383 article URLs with superficial variations. The previous sitemap had 420 entries including 383 article/product URLs. The new curated catalogue is sourced from `src/lib/content/editorial-clusters.json`. All legacy source data remains in Git; two overlapping English baggage-delay posts redirect to the rebuilt baggage guide. Other non-curated articles show an archive landing page with noindex, follow, their original URL and a path to the live comparator. No fabricated real client claims or premiums are used.

## Approval checklist before production
- Export Search Console page performance, indexed pages and any manual action. This session had no Search Console connector; do not infer zero demand or a penalty. Compare archived URLs against clicks, impressions, quote starts and conversions. Restore an important URL by adding a verified guide to the manifest before deploying.
- Hugo reviews each language version: check clauses, locale, official source and applicability, example, intent, copy, meta and CTA. Set that variant's `reviewedAt` to the actual approval date only. No human review is claimed before that.
- Verify staging mobile and desktop quote widget, checkout link, Viator handoff, archive HTTP/robots, two 301s, reciprocal hreflang, sitemap and tracking events.
- Monitor GSC/Netlify and quote starts / completed sales weekly. Restoration is possible via the catalogue and Git; do not use manufactured review timestamps or blanket redirects.
- Google Search Central: https://developers.google.com/search/docs/essentials/spam-policies and https://developers.google.com/search/docs/fundamentals/using-gen-ai-content and https://developers.google.com/search/docs/fundamentals/creating-helpful-content .

## Update — 22 December 2026

- Languages: English and Spanish only. Every `/fr` address answers 410 (`server/middleware/gone.ts`).
- Senior theme removed in both languages. The list of removed addresses is `src/lib/content/gone.json`; the build fails if one of them returns to the sitemap.
- Fourteen archived guides with search traction are live again from `src/lib/content/live-guides.json` (text, Viator picks, links, sources). To restore another archived guide, add it there.
- City guides are in `src/lib/content/city-guides.json` (`cities` in English, `es` in Spanish).
