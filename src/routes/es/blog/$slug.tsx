import { SeniorExtras } from "@/components/senior-extras";
import { frArticlePair } from "@/lib/fr-alternates";
import { Fragment } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { CompareBar, FromPrice, InlineCompare } from "@/components/compare-nudge";
import { WidgetSlot } from "@/components/widget-slot";
import { RichText } from "@/components/rich-text";
import { getPostEs, relatedPostsEs } from "@/lib/posts-es";
import { getPost } from "@/lib/posts";
import { alternates, canonical, isoDate, jsonLd, ORGANIZATION, SITE_URL } from "@/lib/seo";
import { AUTHOR, AUTHOR_PATH, PERSON } from "@/lib/author";
import { pageTitle } from "@/lib/seo-titles";
import { dateLabel, regionLabel, topicLabel } from "@/lib/i18n";

export const Route = createFileRoute("/es/blog/$slug")({
  loader: ({ params }) => {
    const post = getPostEs(params.slug);
    if (!post) throw notFound();
    return post;
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Guía no encontrada · Disordia" }, { name: "robots", content: "noindex" }] };
    const path = `/es/blog/${loaderData.slug}`;
    // Only pair with an English guide that really exists, so hreflang never points at a 404.
    const enPath = loaderData.enSlug && getPost(loaderData.enSlug) ? `/blog/${loaderData.enSlug}` : undefined;
    return {
      meta: [
        { title: pageTitle(loaderData.seoTitle ?? loaderData.title) },
        { name: "description", content: loaderData.seoDescription ?? loaderData.dek },
        { property: "og:type", content: "article" },
      ],
      links: [canonical(path), ...(enPath ? alternates(enPath, path, frArticlePair(path)?.fr) : [])],
      scripts: [
        jsonLd({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "BlogPosting",
              headline: loaderData.title,
              description: loaderData.dek,
              datePublished: isoDate(loaderData.date),
              dateModified: isoDate(loaderData.updated ?? loaderData.date),
              author: PERSON,
              publisher: ORGANIZATION,
              mainEntityOfPage: `${SITE_URL}${path}`,
              url: `${SITE_URL}${path}`,
              image: `${SITE_URL}/og.jpg`,
              articleSection: topicLabel(loaderData.topic, "es"),
              inLanguage: "es",
            },
            ...(loaderData.faqs?.length ? [{"@type":"FAQPage",mainEntity:loaderData.faqs.map(f=>({"@type":"Question",name:f.q,acceptedAnswer:{"@type":"Answer",text:f.a}}))}] : []),
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITE_URL}/es` },
                { "@type": "ListItem", position: 2, name: "Guías", item: `${SITE_URL}/es/blog` },
                { "@type": "ListItem", position: 3, name: loaderData.title },
              ],
            },
          ],
        }),
      ],
    };
  },
  notFoundComponent: Missing,
  component: PostPageEs,
});

function PostPageEs() {
  const post = Route.useLoaderData();
  const more = relatedPostsEs(post);
  const enPath = post.enSlug && getPost(post.enSlug) ? `/blog/${post.enSlug}` : undefined;

  return (
    <Shell lang="es" alternate={enPath} alternatives={{fr:frArticlePair(`/es/blog/${post.slug}`)?.fr??"/fr/blog"}}>
      <article className="mx-auto max-w-3xl px-4 pb-12 pt-12">
        <Link to="/es/blog" className="text-sm font-semibold text-coral">
          Todo el desastre
        </Link>
        <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted">
          {regionLabel(post.region, "es")} · {topicLabel(post.topic, "es")} · {post.minutes} min
        </p>
        <h1 className="mt-2 font-display text-5xl">{post.title}</h1>
        <p className="mt-4 text-lg text-muted">{post.dek}</p>
        <p className="mt-4 text-sm text-muted">
          Por{" "}
          <Link to={AUTHOR_PATH} className="font-semibold text-ink underline">
            {AUTHOR.name}
          </Link>{" "}
          · Publicado <time dateTime={isoDate(post.date)}>{dateLabel(post.date, "es")}</time>
          {post.updated && post.updated !== post.date ? (
            <>
              {" "}
              · Revisado <time dateTime={isoDate(post.updated)}>{dateLabel(post.updated, "es")}</time>
            </>
          ) : null}
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-card border border-line bg-card px-4 py-3">
          <FromPrice lang="es" />
          <a href="#precio" className="shrink-0 rounded-pill bg-coral px-4 py-2 text-sm font-semibold text-coral-ink">
            Comparar este desastre
          </a>
        </div>
        <div className="mt-8 space-y-4 text-base leading-relaxed">
          {post.paragraphs.map((paragraph, index) => (
            <Fragment key={paragraph.slice(0, 32)}>
              <p>
                <RichText text={paragraph} />
              </p>
              {index === 1 ? <InlineCompare anchor="precio" lang="es" /> : null}
            </Fragment>
          ))}
        </div>
        <SeniorExtras post={post} lang="es"/>
      </article>
      <section id="precio" className="mx-auto max-w-5xl scroll-mt-20 px-4">
        <div className="rounded-card bg-ink p-5 text-paper md:p-8">
          <p className="text-xs font-semibold uppercase tracking-wide text-yolk">¿Ya te has reído? Compara la reparación.</p>
          <h2 className="mt-2 font-display text-3xl md:text-4xl">{post.cta ?? "Cotiza este viaje antes de que él te cotice a ti."}</h2>
          <p className="mt-2 max-w-2xl text-sm text-paper/80">
            Indica dónde vives, a dónde vas, las fechas y las edades. Verás precios en vivo del panel de más de 40
            aseguradoras de HelloSafe y, si quieres, compras en HelloSafe. Mismo precio que comprando directamente. Esta guía
            es sátira, no una póliza.
          </p>
          <div className="mt-5 text-ink">
            <WidgetSlot lang="es" intent={post.intent ?? "forTourism"} campaign={`es-blog-${post.slug}`} />
          </div>
        </div>
      </section>
      <article className="mx-auto max-w-3xl px-4 pb-28">
        <h2 className="mt-12 font-display text-2xl">Sigue sufriendo, pero aprendiendo</h2>
        <ul className="mt-4 space-y-3">
          {more.map((item) => (
            <li key={item.slug}>
              <Link to="/es/blog/$slug" params={{ slug: item.slug }} className="font-semibold hover:text-coral">
                {item.title}
              </Link>
            </li>
          ))}
        </ul>
      </article>
      <CompareBar anchor="precio" lang="es" />
    </Shell>
  );
}

function Missing() {
  return (
    <Shell lang="es">
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-4xl">Esta guía perdió su conexión.</h1>
        <Link to="/es/blog" className="mt-6 inline-flex rounded-pill bg-coral px-5 py-3 text-sm font-semibold text-coral-ink">
          Volver al desastre
        </Link>
      </div>
    </Shell>
  );
}

