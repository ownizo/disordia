import { SeniorExtras } from "@/components/senior-extras";
import { frArticlePair } from "@/lib/fr-alternates";
import { Fragment } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { CompareBar, FromPrice, InlineCompare } from "@/components/compare-nudge";
import { getPost, relatedPosts } from "@/lib/posts";
import { WidgetSlot } from "@/components/widget-slot";
import { alternates, canonical, isoDate, jsonLd, ORGANIZATION, SITE_URL } from "@/lib/seo";
import { esSlugByEn } from "@/lib/posts-es";
import { RichText } from "@/components/rich-text";
import { topicLabel } from "@/lib/i18n";
import { AUTHOR, AUTHOR_PATH, PERSON } from "@/lib/author";
import { pageTitle, SEO_DESCRIPTIONS, SEO_TITLES } from "@/lib/seo-titles";

export const Route = createFileRoute("/blog/$slug")({
  loader: ({ params }) => {
    const post = getPost(params.slug);
    if (!post) throw notFound();
    return post;
  },
  head: ({ loaderData }) =>
    loaderData
      ? {
          meta: [
            { title: pageTitle(SEO_TITLES[loaderData.slug] ?? loaderData.seoTitle ?? loaderData.title) },
            { name: "description", content: SEO_DESCRIPTIONS[loaderData.slug] ?? loaderData.seoDescription ?? loaderData.dek },
            { property: "og:type", content: "article" },
          ],
          links: [
            canonical(`/blog/${loaderData.slug}`),
            ...(esSlugByEn[loaderData.slug] ? alternates(`/blog/${loaderData.slug}`, `/es/blog/${esSlugByEn[loaderData.slug]}`, frArticlePair(`/blog/${loaderData.slug}`)?.fr) : []),
          ],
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
                  mainEntityOfPage: `${SITE_URL}/blog/${loaderData.slug}`,
                  url: `${SITE_URL}/blog/${loaderData.slug}`,
                  image: `${SITE_URL}/og.jpg`,
                  articleSection: loaderData.topic,
                  inLanguage: "en",
                },
                ...(loaderData.faqs?.length ? [{"@type":"FAQPage",mainEntity:loaderData.faqs.map(f=>({"@type":"Question",name:f.q,acceptedAnswer:{"@type":"Answer",text:f.a}}))}] : []),
                {
                  "@type": "BreadcrumbList",
                  itemListElement: [
                    { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
                    { "@type": "ListItem", position: 2, name: "Guides", item: `${SITE_URL}/blog` },
                    { "@type": "ListItem", position: 3, name: loaderData.title },
                  ],
                },
              ],
            }),
          ],
        }
      : { meta: [{ title: "Guide not found · Disordia" }, { name: "robots", content: "noindex" }] },
  notFoundComponent: Missing,
  component: PostPage,
});

function PostPage() {
  const post = Route.useLoaderData();
  const more = relatedPosts(post);
  const esSlug = esSlugByEn[post.slug];

  return (
    <Shell alternatives={{fr:frArticlePair(`/blog/${post.slug}`)?.fr??"/fr/blog"}} alternate={esSlug ? `/es/blog/${esSlug}` : undefined}>
      <article className="mx-auto max-w-3xl px-4 pb-12 pt-12">
        <Link to="/blog" className="text-sm font-semibold text-coral">
          All the mess
        </Link>
        <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted">
          {post.region} · {topicLabel(post.topic, "en")} · {post.minutes} min
        </p>
        <h1 className="mt-2 font-display text-5xl">{post.title}</h1>
        <p className="mt-4 text-lg text-muted">{post.dek}</p>
        <p className="mt-4 text-sm text-muted">
          By{" "}
          <Link to={AUTHOR_PATH} className="font-semibold text-ink underline">
            {AUTHOR.name}
          </Link>{" "}
          · Published <time dateTime={isoDate(post.date)}>{post.date}</time>
          {post.updated && post.updated !== post.date ? (
            <>
              {" "}
              · Reviewed <time dateTime={isoDate(post.updated)}>{post.updated}</time>
            </>
          ) : null}{" "}
          ·{" "}
          <Link to="/methodology" className="underline">
            How we write
          </Link>
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-card border border-line bg-card px-4 py-3">
          <FromPrice />
          <a href="#price" className="shrink-0 rounded-pill bg-coral px-4 py-2 text-sm font-semibold text-coral-ink">
            Compare this mess
          </a>
        </div>
        <div className="mt-8 space-y-4 text-base leading-relaxed">
          {post.paragraphs.map((paragraph, index) => (
            <Fragment key={paragraph.slice(0, 32)}>
              <p>
                <RichText text={paragraph} />
              </p>
              {index === 1 ? <InlineCompare anchor="price" /> : null}
            </Fragment>
          ))}
        </div>
        <SeniorExtras post={post} lang="en"/>
      </article>
      <section id="price" className="mx-auto max-w-5xl scroll-mt-20 px-4">
        <div className="rounded-card bg-ink p-5 text-paper md:p-8">
          <p className="text-xs font-semibold uppercase tracking-wide text-yolk">Done laughing? Compare the repair.</p>
          <h2 className="mt-2 font-display text-3xl md:text-4xl">{post.cta ?? "Price this trip before it prices you."}</h2>
          <p className="mt-2 max-w-2xl text-sm text-paper/80">
            Put in where you live, where you are going, the dates and the ages. You see live prices from HelloSafe&rsquo;s panel of
            40+ insurers and buy, if you want, from HelloSafe. Same price as buying direct. This guide is satire, not a policy.
          </p>
          <div className="mt-5 text-ink">
            <WidgetSlot intent={post.intent ?? "forTourism"} campaign={`blog-${post.slug}`} />
          </div>
        </div>
      </section>
      <article className="mx-auto max-w-3xl px-4 pb-28">
        <h2 className="mt-12 font-display text-2xl">Keep suffering, educationally</h2>
        <ul className="mt-4 space-y-3">
          {more.map((item) => (
            <li key={item.slug}>
              <Link to="/blog/$slug" params={{ slug: item.slug }} className="font-semibold hover:text-coral">
                {item.title}
              </Link>
            </li>
          ))}
        </ul>
      </article>
      <CompareBar anchor="price" />
    </Shell>
  );
}

function Missing() {
  return (
    <Shell>
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-4xl">That guide missed its connection.</h1>
        <Link to="/blog" className="mt-6 inline-flex rounded-pill bg-coral px-5 py-3 text-sm font-semibold text-coral-ink">
          Back to the mess
        </Link>
      </div>
    </Shell>
  );
}

