import { esSeniorLocalised, seniorPairs } from "@/lib/senior-locales";
import { esSeniors } from "@/lib/content/es-seniors";
import type { Post } from "@/lib/posts";
import { esEvents } from "@/lib/content/es-events";
import { esAnswers } from "@/lib/content/es-answers";
import { esMisc } from "@/lib/content/es-misc";

/** A Spanish guide. enSlug: the English guide on the same subject (hreflang pair), if any. */
export type PostEs = Omit<Post, "minutes"> & { enSlug?: string };
export type PostEsFull = PostEs & { minutes: number };

const raw: PostEs[] = [...esSeniors, ...esSeniorLocalised, ...esEvents, ...esMisc, ...esAnswers];

function minutesFor(paragraphs: string[]): number {
  const words = paragraphs.join(" ").split(/\s+/).filter(Boolean).length;
  return Math.max(3, Math.round(words / 180));
}

export const postsEs: PostEsFull[] = raw.map((p) => ({ ...p, senior:p.senior || seniorPairs.some(pair=>pair.es===`/es/blog/${p.slug}`), minutes: minutesFor(p.paragraphs) }));

export const getPostEs = (slug: string) => postsEs.find((p) => p.slug === slug);

/** English slug → Spanish slug, for the hreflang links and the language switch on English guides. */
export const esSlugByEn: Record<string, string> = Object.fromEntries(
  postsEs.filter((p) => p.enSlug).map((p) => [p.enSlug as string, p.slug]),
);

export function filterPostsEs(region: string, topic: string): PostEsFull[] {
  return postsEs.filter((p) => (region === "All" || p.region === region) && (topic === "All" || p.topic === topic));
}

/** Same rule as the English guides: same topic first, then same region, neighbours on ties. */
export function relatedPostsEs(post: PostEsFull, n = 3): PostEsFull[] {
  const self = postsEs.findIndex((p) => p.slug === post.slug);
  const score = (p: PostEsFull) => (post.senior && p.senior ? 4 : 0) + (p.topic === post.topic ? 2 : 0) + (p.region === post.region ? 1 : 0);
  return postsEs
    .map((p, i) => ({ p, s: score(p), d: (i - self + postsEs.length) % postsEs.length }))
    .filter((x) => x.d !== 0)
    .sort((a, b) => b.s - a.s || a.d - b.d)
    .slice(0, n)
    .map((x) => x.p);
}

