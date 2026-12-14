import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { CompareBar, FromPrice } from "@/components/compare-nudge";
import { filterPosts, regions, topics } from "@/lib/posts";

type Search = { region: string; topic: string };

export const Route = createFileRoute("/blog/")({
  validateSearch: (search: Record<string, unknown>): Search => ({
    region: typeof search.region === "string" ? search.region : "All",
    topic: typeof search.topic === "string" ? search.topic : "All",
  }),
  head: () => ({ meta: [{ title: "Travel insurance guides · Disordia" }, { name: "description", content: "Satirical travel insurance guides by destination and topic: bags, hospitals, cancellations and paperwork, with a comparison one click away." }] }),
  component: BlogIndex,
});

function BlogIndex() {
  const { region, topic } = Route.useSearch();
  const list = filterPosts(region, topic);

  return (
    <Shell>
      <section className="mx-auto max-w-6xl px-4 pb-28 pt-12">
        <p className="text-xs font-semibold uppercase tracking-wide text-coral">Field notes</p>
        <h1 className="mt-2 max-w-3xl font-display text-5xl">How a holiday files paperwork.</h1>
        <p className="mt-4 max-w-2xl text-lg text-muted">
          Asia, the Americas, Europe, and the classics: bags, hospitals, cancellations. Satire on top, the
          comparison one click away. None of this is medical, legal, or airline advice.
        </p>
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
              search={{ region: item, topic }}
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
              search={{ region, topic: item }}
              className={
                item === topic
                  ? "rounded-pill bg-coral px-3 py-2 text-sm font-semibold text-coral-ink"
                  : "rounded-pill border border-line bg-card px-3 py-2 text-sm"
              }
            >
              {item}
            </Link>
          ))}
        </div>
        <p className="mt-6 text-sm text-muted">{list.length} guides still willing to talk to you.</p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {list.map((post) => (
            <article key={post.slug} className="flex flex-col rounded-card border border-line bg-card p-5">
              <Link to="/blog/$slug" params={{ slug: post.slug }} className="flex-1 hover:opacity-80">
                <p className="text-xs font-semibold uppercase tracking-wide text-coral">
                  {post.region} · {post.topic} · {post.date}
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
