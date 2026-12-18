import { createFileRoute, Link } from "@tanstack/react-router";
import { alternates, canonical, pageGraph } from "@/lib/seo";
import { Shell } from "@/components/shell";
import { WidgetSlot } from "@/components/widget-slot";
import { isIntent, type Intent } from "@/lib/intents";

export const Route = createFileRoute("/compare")({
  validateSearch: (search: Record<string, unknown>): { intent?: Intent; from?: string } => ({
    ...(isIntent(search.intent) && search.intent !== "forTourism" ? { intent: search.intent } : {}),
    ...(typeof search.from === "string" && /^[a-z0-9-]{1,60}$/.test(search.from) ? { from: search.from } : {}),
  }),
  head: () => ({ meta: [{ title: "Compare Travel Insurance for Backpackers · Disordia" }, { name: "description", content: "Compare travel insurance for backpacking, solo trips, gap years and nomad life across 40+ insurers. Medical limit, excess, gadgets: what to check first." }], links: [canonical("/compare"), ...alternates("/compare", undefined, "/fr/comparer")], scripts: [pageGraph("WebPage", "/compare", "Compare travel insurance", "Compare travel insurance for backpacking, solo trips, gap years and nomad life across 40+ insurers.")] }),
  component: ComparePage,
});

const checks = [
  { title: "Medical ceiling", body: "The number that has to survive a US invoice or a private hospital with nice tiles. Sub-limits are where marketing goes to whisper." },
  { title: "Excess", body: "The first chunk you pay. A tiny premium with a huge excess is a bet that you will only be slightly unwell." },
  { title: "Cancellation", body: "Match it to what you have already paid. A cap that buys a pretzel is a greeting card." },
  { title: "Bags", body: "Delay versus lost. Hours before they pay for pants. Caps before they pretend your laptop was a souvenir." },
  { title: "The thing you will actually do", body: "Scooters, skiing, cruises, working abroad. If it is not on the list, it is a hobby you just self-funded." },
  { title: "Who is allowed", body: "Age limits and pre-existing conditions. Declare the biography. Clever omissions become corridor conversations." },
];

function ComparePage() {
  const { intent, from } = Route.useSearch();
  return (
    <Shell alternate="/es" alternatives={{fr:"/fr/comparer"}}>
      <section className="mx-auto max-w-6xl px-4 py-12">
        <p className="text-xs font-semibold uppercase tracking-wide text-coral">The comparison</p>
        <h1 className="mt-2 max-w-3xl font-display text-5xl">Line them up. Then buy from someone who is allowed to sell.</h1>
        <p className="mt-4 max-w-2xl text-lg text-muted">
          Tell the widget where you are going. The prices are HelloSafe’s, not a sketch we made up.
          Disordia does not bind cover or take payment.
        </p>
        <div className="mt-8">
          <WidgetSlot intent={intent ?? "forTourism"} campaign={from ? `compare-${from}` : "compare"} />
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 pb-4">
        <h2 className="font-display text-3xl">What to stare at for four serious minutes</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {checks.map((item) => (
            <article key={item.title} className="rounded-card border border-line bg-card p-5">
              <h3 className="font-display text-2xl">{item.title}</h3>
              <p className="mt-2 text-sm text-muted">{item.body}</p>
            </article>
          ))}
        </div>
        <p className="mt-8 max-w-3xl text-sm text-muted">
          HelloSafe SAS is an insurance broker registered in France, ORIAS no. 21008038. When you choose an
          offer, payment and the contract happen with them and the insurer named on the offer. We are paid by
          HelloSafe when a policy is bought through the site. You can sort by price or by cover. We do not sell
          a ranking. <Link to="/about" className="font-semibold text-ink">More on who we are.</Link>
        </p>
      </section>
    </Shell>
  );
}

