import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { CompareBar, FromPrice } from "@/components/compare-nudge";
import { regions, topics } from "@/lib/posts";
import { filterPostsEs, postsEs } from "@/lib/posts-es";
import { alternates, canonical, jsonLd, SITE_URL } from "@/lib/seo";
import { dateLabel, regionLabel, topicLabel } from "@/lib/i18n";

type Search = { region?: string; topic?: string };

const TITLE = "Guías de seguro de viaje (con sarcasmo) · Disordia";
const DESCRIPTION =
  "Guías satíricas de seguro de viaje para mochileros de todas las edades, viajeros sénior, viajeros solos y nómadas: festivales, eclipse 2027, Schengen, robos, hospitales y la letra pequeña.";

export const Route = createFileRoute("/es/blog/")({
  validateSearch: (search: Record<string, unknown>): Search => ({
    ...(typeof search.region === "string" && search.region !== "All" ? { region: search.region } : {}),
    ...(typeof search.topic === "string" && search.topic !== "All" ? { topic: search.topic } : {}),
  }),
  head: ({ match }) => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      ...(match.search.region || match.search.topic ? [{ name: "robots", content: "noindex, follow" }] : []),
    ],
    links: [canonical("/es/blog"), ...alternates("/blog", "/es/blog", "/fr/blog")],
    scripts: [
      jsonLd({
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        url: `${SITE_URL}/es/blog`,
        name: "Guías de seguro de viaje",
        inLanguage: "es",
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: postsEs.length,
          itemListElement: postsEs.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE_URL}/es/blog/${p.slug}`, name: p.title })),
        },
      }),
    ],
  }),
  component: BlogIndexEs,
});

// Only the filters that have Spanish guides.
const usedRegions = regions.filter((r) => r === "All" || postsEs.some((p) => p.region === r));
const usedTopics = topics.filter((t) => t === "All" || postsEs.some((p) => p.topic === t));

function BlogIndexEs() {
  const search = Route.useSearch();
  const region = search.region ?? "All";
  const topic = search.topic ?? "All";
  const toSearch = (r: string, t: string) => ({ ...(r !== "All" ? { region: r } : {}), ...(t !== "All" ? { topic: t } : {}) });
  const list = filterPostsEs(region, topic);

  return (
    <Shell lang="es" alternate="/blog" alternatives={{fr:"/fr/blog"}}>
      <section className="mx-auto max-w-6xl px-4 pb-28 pt-12">
        <p className="text-xs font-semibold uppercase tracking-wide text-coral">Cuaderno de campo</p>
        <h1 className="mt-2 max-w-3xl font-display text-5xl">Cómo rellena papeles un viaje.</h1>
        <p className="mt-4 max-w-2xl text-lg text-muted">
          Para mochileros, viajeros solos, nómadas y optimistas en año sabático: maletas, hospitales, hostales, visados y
          cancelaciones. Sátira por encima, el comparador a un clic. Nada de esto es consejo médico, legal ni de aerolínea.
        </p>
        <a href="/es/viajar-sin-edad" className="mt-4 inline-block font-semibold text-coral underline">Viajar sin edad: todas las guías 50+ →</a>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-card border border-line bg-card px-4 py-3">
          <FromPrice lang="es" />
          <Link to="/es" hash="comparar" className="shrink-0 rounded-pill bg-coral px-4 py-2 text-sm font-semibold text-coral-ink">
            Saltarme la lectura
          </Link>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          {usedRegions.map((item) => (
            <Link
              key={item}
              to="/es/blog"
              search={toSearch(item, topic)}
              className={item === region ? "rounded-pill bg-ink px-3 py-2 text-sm font-semibold text-paper" : "rounded-pill border border-line bg-card px-3 py-2 text-sm"}
            >
              {regionLabel(item, "es")}
            </Link>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {usedTopics.map((item) => (
            <Link
              key={item}
              to="/es/blog"
              search={toSearch(region, item)}
              className={item === topic ? "rounded-pill bg-coral px-3 py-2 text-sm font-semibold text-coral-ink" : "rounded-pill border border-line bg-card px-3 py-2 text-sm"}
            >
              {topicLabel(item, "es")}
            </Link>
          ))}
        </div>
        <p className="mt-6 text-sm text-muted">{list.length} guías que todavía te dirigen la palabra.</p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {list.map((post) => (
            <article key={post.slug} className="flex flex-col rounded-card border border-line bg-card p-5">
              <Link to="/es/blog/$slug" params={{ slug: post.slug }} className="flex-1 hover:opacity-80">
                <p className="text-xs font-semibold uppercase tracking-wide text-coral">
                  {regionLabel(post.region, "es")} · {topicLabel(post.topic, "es")} · {dateLabel(post.date, "es")}
                </p>
                <h2 className="mt-2 font-display text-2xl">{post.title}</h2>
                <p className="mt-2 text-sm text-muted">{post.dek}</p>
              </Link>
              <Link to="/es" hash="comparar" className="mt-4 text-sm font-semibold text-coral">
                Ver el daño
              </Link>
            </article>
          ))}
        </div>
      </section>
      <CompareBar lang="es" />
    </Shell>
  );
}

