import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { CompareBar, FromPrice } from "@/components/compare-nudge";
import { filterPosts, posts, regions, topics } from "@/lib/posts";
import { alternates, canonical, pageGraph, SITE_URL } from "@/lib/seo";
import { topicLabel } from "@/lib/i18n";

type Search = { region?: string; topic?: string };

export const Route = createFileRoute("/blog/")({
  // "All" is the default and stays out of the URL, so /blog is the one indexable listing.
  validateSearch: (search: Record<string, unknown>): Search => ({
    ...(typeof search.region === "string" && search.region !== "All" ? { region: search.region } : {}),
    ...(typeof search.topic === "string" && search.topic !== "All" ? { topic: search.topic } : {}),
  }),
  head: ({ match }) => ({
    meta: [{ title: "Travel insurance guides · Disordia" }, { name: "description", content: "Satirical travel insurance guides for backpackers of all ages, seniors, solo travellers and digital nomads: gap years, working holidays, festivals, theft, hospitals and paperwork." }, ...(match.search.region || match.search.topic ? [{ name: "robots", content: "noindex, follow" }] : [])],
    links: [canonical("/blog"), ...alternates("/blog", "/es/blog", "/fr/blog")],
    scripts: [
      pageGraph("CollectionPage", "/blog", "Travel insurance guides", "Satirical travel insurance guides for backpackers, solo travellers and digital nomads.", {
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: posts.length,
          itemListElement: posts.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE_URL}/blog/${p.slug}`, name: p.title })),
        },
      }),
    ],
  }),
  component: BlogIndex,
});

function BlogIndex() {
  const search = Route.useSearch();
  const region = search.region ?? "All";
  const topic = search.topic ?? "All";
  const toSearch = (r: string, t: string) => ({ ...(r !== "All" ? { region: r } : {}), ...(t !== "All" ? { topic: t } : {}) });
  const list = filterPosts(region, topic);

  return (
    <Shell alternate="/es/blog" alternatives={{fr:"/fr/blog"}}>
      <section className="mx-auto max-w-6xl px-4 pb-28 pt-12">
        <p className="text-xs font-semibold uppercase tracking-wide text-coral">Field notes</p>
        <h1 className="mt-2 max-w-3xl font-display text-5xl">How a holiday files paperwork.</h1>
        <p className="mt-4 max-w-2xl text-lg text-muted">
          For backpackers of every age, senior adventurers, solo travellers, nomads and gap-year optimists: bags, hospitals, hostels, visas and
          cancellations. Satire on top, the comparison one click away. None of this is medical, legal, or airline
          advice.
        </p>
        <a href="/senior-travel" className="mt-4 inline-block font-semibold text-coral underline">Travel without age: all our 50+ guides →</a>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-card border border-line bg-card px-4 py-3">
          <FromPrice />
          <Link to="/compare" className="shrink-0 rounded-pill bg-coral px-4 py-2 text-sm font-semibold text-coral-ink">
            Skip the reading
          </Link>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          {regions.map((item) => (
            <Link
              key={item}
              to="/blog"
              search={toSearch(item, topic)}
              className={
                item === region
                  ? "rounded-pill bg-ink px-3 py-2 text-sm font-semibold text-paper"
                  : "rounded-pill border border-line bg-card px-3 py-2 text-sm"
              }
            >
              {item}
            </Link>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {topics.map((item) => (
            <Link
              key={item}
              to="/blog"
              search={toSearch(region, item)}
              className={
                item === topic
                  ? "rounded-pill bg-coral px-3 py-2 text-sm font-semibold text-coral-ink"
                  : "rounded-pill border border-line bg-card px-3 py-2 text-sm"
              }
            >
              {topicLabel(item, "en")}
            </Link>
          ))}
        </div>
        <p className="mt-6 text-sm text-muted">{list.length} guides still willing to talk to you.</p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {list.map((post) => (
            <article key={post.slug} className="flex flex-col rounded-card border border-line bg-card p-5">
              <Link to="/blog/$slug" params={{ slug: post.slug }} className="flex-1 hover:opacity-80">
                <p className="text-xs font-semibold uppercase tracking-wide text-coral">
                  {post.region} · {topicLabel(post.topic, "en")} · {post.date}
                </p>
                <h2 className="mt-2 font-display text-2xl">{post.title}</h2>
                <p className="mt-2 text-sm text-muted">{post.dek}</p>
              </Link>
              <Link to="/compare" className="mt-4 text-sm font-semibold text-coral">
                See the damage
              </Link>
            </article>
          ))}
        </div>
      </section>
      <CompareBar />
    </Shell>
  );
}

