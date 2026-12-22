import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { AUTHOR, AUTHOR_PATH, PERSON } from "@/lib/author";
import { breadcrumbs, canonical, homeCrumb, jsonLd, SITE_URL } from "@/lib/seo";

export const Route = createFileRoute("/authors/hugo-goncalves")({
  head: () => ({
    meta: [
      { title: `${AUTHOR.name}, editor · Disordia` },
      {
        name: "description",
        content:
          "Hugo Gonçalves is the official editorial reviewer for Disordia’s experience, destination, transfer and optional insurance guides: 20+ years in tourism, now in insurance. Disordia is a marketing site, not a broker.",
      },
    ],
    links: [canonical(AUTHOR_PATH)],
    scripts: [
      jsonLd({
        "@context": "https://schema.org",
        "@graph": [
          { "@type": "ProfilePage", "@id": `${SITE_URL}${AUTHOR_PATH}#page`, url: `${SITE_URL}${AUTHOR_PATH}`, inLanguage: "en", isPartOf: { "@id": `${SITE_URL}/#site` }, mainEntity: PERSON },
          breadcrumbs([homeCrumb("en"), [AUTHOR.name, AUTHOR_PATH]]),
        ],
      }),
    ],
  }),
  component: AuthorPage,
});

function AuthorPage() {
  return (
    <Shell>
      <article className="mx-auto max-w-3xl px-4 py-12">
        <p className="text-xs font-semibold uppercase tracking-wide text-coral">The human behind the sarcasm</p>
        <div className="mt-3 flex items-center gap-4">
          <picture className="shrink-0">
            <source srcSet={AUTHOR.photoWebp} type="image/webp" />
            <img
              src={AUTHOR.photo}
              alt={`Portrait of ${AUTHOR.name}`}
              width={96}
              height={128}
              className="h-32 w-24 rounded-card object-cover"
            />
          </picture>
          <div>
            <h1 className="font-display text-4xl md:text-5xl">{AUTHOR.name}</h1>
            <p className="mt-1 text-muted">{AUTHOR.role}</p>
            <p className="mt-1 text-sm">Here so you don&rsquo;t cry over exclusions in Bali.</p>
            <a
              href={AUTHOR.linkedin}
              target="_blank"
              rel="me noopener"
              className="mt-2 inline-block text-sm font-semibold underline"
            >
              LinkedIn
            </a>
          </div>
        </div>
        <div className="mt-8 space-y-4 text-base text-ink/90">
          <p>
            Hugo spent more than twenty years in tourism and hospitality, including at Hotelbeds (HBX), on the side
            of travel that sees what happens after the brochure: the missed connection, the hotel that was
            &ldquo;on the beach&rdquo; in the sense that the beach is on the same planet, the traveller who needs a
            hospital in a language they do not speak.
          </p>
          <p>
            He now works in insurance. He founded the Ownizo group and the insurance agency Adler &amp; Rochefort in
            Portugal, and keeps up ongoing professional qualifications with the Chartered Insurance Institute
            (CII, London). He has also lived in the United States, so he has opinions about what a night in an
            American emergency room costs.
          </p>
          <p>
            At Disordia he is responsible for editorial review of destination and experience guides, transfer and booking decisions, source checking and optional travel insurance content. The review status of each guide is displayed on that guide.
          </p>
        </div>

        <section className="mt-10 rounded-card border border-line bg-card p-5" aria-labelledby="role">
          <h2 id="role" className="font-display text-2xl">
            What Hugo does here, and what he does not
          </h2>
          <p className="mt-3 text-sm text-ink/90">
            Disordia is a digital marketing and information site. It promotes the travel insurance comparison run
            by HelloSafe SAS, an insurance broker registered in France (ORIAS 21008038), and is paid a commission
            by HelloSafe when a policy is bought. On Disordia, neither Hugo nor Ownizo acts as an insurance
            intermediary: we do not advise you on a specific policy, sell it, bind it, collect your premium or
            handle claims. Hugo&rsquo;s role on this site is editorial. Your contract is with the insurer named on
            the offer, bought through HelloSafe.
          </p>
          <p className="mt-3 text-sm text-ink/90">
            The site also promotes tours, tickets and transfers from Viator, and may earn a commission when you book
            through its links, at no extra cost to you. Hugo is responsible for the editorial side: which cities and
            themes we cover, and the advice on what to book and who should skip it. He does not run the tours. Viator
            handles booking, payment, changes and refunds.
          </p>
        </section>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/blog" className="inline-flex rounded-pill bg-coral px-5 py-3 text-sm font-semibold text-coral-ink">
            Read his guides
          </Link>
          <Link to="/methodology" className="inline-flex rounded-pill border border-ink px-5 py-3 text-sm font-semibold">
            How we compare
          </Link>
        </div>
      </article>
    </Shell>
  );
}

