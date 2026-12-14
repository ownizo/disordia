import { Fragment } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { CompareBar, FromPrice, InlineCompare } from "@/components/compare-nudge";
import { getPost, posts } from "@/lib/posts";
import { canonical, isoDate, jsonLd, ORGANIZATION, SITE_URL } from "@/lib/seo";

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
            { title: `${loaderData.title} · Disordia` },
            { name: "description", content: loaderData.dek },
          ],
          links: [canonical(`/blog/${loaderData.slug}`)],
          scripts: [
            jsonLd({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "BlogPosting",
                  headline: loaderData.title,
                  description: loaderData.dek,
                  datePublished: isoDate(loaderData.date),
                  author: { "@id": `${SITE_URL}/#org` },
                  publisher: ORGANIZATION,
                  mainEntityOfPage: `${SITE_URL}/blog/${loaderData.slug}`,
                  articleSection: loaderData.topic,
                  inLanguage: "en",
                },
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
  const more = posts.filter((item) => item.slug !== post.slug).slice(0, 3);

  return (
    <Shell>
      <article className="mx-auto max-w-3xl px-4 pb-28 pt-12">
        <Link to="/blog" className="text-sm font-semibold text-coral">
          All the mess
        </Link>
        <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted">
          {post.region} · {post.topic} · {post.date} · {post.minutes} min
        </p>
        <h1 className="mt-2 font-display text-5xl">{post.title}</h1>
        <p className="mt-4 text-lg text-muted">{post.dek}</p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-card border border-line bg-card px-4 py-3">
          <FromPrice />
          <Link to="/compare" className="shrink-0 rounded-pill bg-coral px-4 py-2 text-sm font-semibold text-coral-ink">
            Compare this mess
          </Link>
        </div>
        <div className="mt-8 space-y-4 text-base leading-relaxed">
          {post.paragraphs.map((paragraph, index) => (
            <Fragment key={paragraph.slice(0, 32)}>
              <p>{paragraph}</p>
              {index === 1 ? <InlineCompare /> : null}
            </Fragment>
          ))}
        </div>
        <aside className="mt-10 rounded-card bg-ink p-6 text-paper">
          <h2 className="font-display text-3xl">Done laughing? Compare the repair.</h2>
          <div className="mt-2">
            <FromPrice tone="paper" />
          </div>
          <p className="mt-2 text-sm text-paper/80">
            This guide is satire, not a policy. Quotes and the purchase sit with HelloSafe.
          </p>
          <Link to="/compare" className="mt-4 inline-flex rounded-pill bg-yolk px-5 py-3 text-sm font-semibold text-yolk-ink">
            See the damage
          </Link>
        </aside>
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
      <CompareBar />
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
