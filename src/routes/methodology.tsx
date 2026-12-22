import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { AUTHOR, AUTHOR_PATH } from "@/lib/author";
import { alternates, canonical, jsonLd, ORGANIZATION, SITE_URL } from "@/lib/seo";


export const Route = createFileRoute("/methodology")({
  head: () => ({
    meta: [
      { title: "How we compare and how we write · Disordia" },
      {
        name: "description",
        content:
          "Where Disordia's travel insurance offers come from, how they are sorted, what we tell you to check, how the guides are written and how we are paid.",
      },
    ],
    links: [canonical("/methodology"), ...alternates("/methodology", undefined, "/fr/methodologie")],
    scripts: [
      jsonLd({
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: "How we compare and how we write",
        url: `${SITE_URL}/methodology`,
        dateModified: "2026-12-21",
        publisher: ORGANIZATION,
      }),
    ],
  }),
  component: MethodologyPage,
});

const checks = [
  ["Medical limit", "Compare the emergency medical maximum, deductibles, territory and payment arrangements. A limit is not a promise that every expense qualifies."],
  ["Medical evacuation and repatriation", "The flight out of a place with no good hospital. On a remote island or a mountain, this is the line that matters."],
  ["Excess", "What you pay before the insurer pays anything. A cheap policy with a big excess is a discount on paper."],
  ["Activities", "Motorbikes, diving depth, trekking altitude, surfing, ski. If it is on your plan, it has to be on the policy."],
  ["Cancellation", "The cover for money you already paid. Match it to the real cost of flights, rooms and tours."],
  ["Bags and gadgets", "Single-item limits, the unattended-bag rule, and whether a laptop for work is covered at all."],
  ["Trip length", "Check the maximum permitted duration per journey and whether an extension is permitted."],
];

function MethodologyPage() {
  return (
    <Shell alternatives={{fr:"/fr/methodologie"}}>
      <article className="mx-auto max-w-3xl px-4 py-12">
        <p className="text-xs font-semibold uppercase tracking-wide text-coral">The boring page, on purpose</p>
        <h1 className="mt-2 font-display text-5xl">How we compare and how we write</h1>
        <p className="mt-4 text-sm text-muted">
          Editorial responsibility:
          <Link to={AUTHOR_PATH} className="font-semibold text-ink underline">
            {AUTHOR.name}
          </Link>
        </p>

        <div className="mt-8 space-y-4 text-base text-ink/90">
          <h2 className="pt-2 font-display text-2xl">Where the offers come from</h2>
          <p>
            The comparison on Disordia is the HelloSafe marketplace, shown on our pages. HelloSafe SAS is an
            insurance broker registered in France (ORIAS 21008038). HelloSafe says its panel covers more than 40
            insurers; which of them quote depends on where you live, where you go, your dates and your ages. We do
            not add, remove or edit offers, and we do not set prices.
          </p>

          <h2 className="pt-2 font-display text-2xl">How they are sorted</h2>
          <p>
            By price, by default. You can sort by cover at any time. Nobody pays Disordia for a higher place in the
            list, and the commission we receive does not change the order.
          </p>

          <h2 className="pt-2 font-display text-2xl">Where the tours and tickets come from</h2>
          <p>
            Activities, tickets and transfers come live from the Viator catalogue. The default order is Viator&rsquo;s own;
            once you pick a destination you can sort by rating, price or duration. We do not reorder the list by
            commission. On our city pages we choose the themes and write the advice, including who should skip each one,
            and then show matching Viator listings from that destination. We have not tested every tour shown, so
            read the listing, the reviews and the cancellation terms before you book.
          </p>

          <h2 className="pt-2 font-display text-2xl">What we tell you to check before the price</h2>
          <ul className="space-y-3">
            {checks.map(([title, body]) => (
              <li key={title}>
                <strong>{title}.</strong> {body}
              </li>
            ))}
          </ul>
          <p>
            These are general pointers, not advice on a specific policy. The cover is whatever the policy documents
            say on the day you buy. Read the product information document (IPID) and the conditions shown before you
            pay.
          </p>

          <h2 className="pt-2 font-display text-2xl">How the guides are written</h2>
          <p>
            The guides use a focused checklist, a clearly labelled hypothetical example and links to the official sources consulted. Editorial responsibility belongs to{" "}
            <Link to={AUTHOR_PATH} className="font-semibold underline">{AUTHOR.name}</Link>.
            A guide displays “Reviewed by” only after the editor has approved that specific language version. Source consultation dates are not human review dates. Archived guides stay reachable but are not promoted to search engines. Contract wording remains decisive.
          </p>

          <h2 className="pt-2 font-display text-2xl">Found a mistake?</h2>
          <p>
            Write to <a href="mailto:info@disordia.com" className="font-semibold underline">info@disordia.com</a>. We correct facts and record a new review date only after the revised guide is approved. Questions about a policy you bought go to
            HelloSafe or the insurer.
          </p>

          <h2 className="pt-2 font-display text-2xl">How we are paid</h2>
          <p>
            Disordia is a marketing and information site run by Ownizo, Unipessoal Lda. (NIPC 517169029). It is not
            an insurer and does not act as an insurance intermediary. HelloSafe may pay us a commission when you buy
            through the site. You pay the same price as buying from HelloSafe directly. Viator may also pay us a commission
            when you book an activity through our links, at no extra cost to you.
          </p>
        </div>
      </article>
    </Shell>
  );
}

