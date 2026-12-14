import { createFileRoute, Link } from "@tanstack/react-router";
import { Luggage, Stethoscope, Ban, ArrowRight } from "lucide-react";
import { Shell } from "@/components/shell";
import { WidgetSlot } from "@/components/widget-slot";
import { FromPrice } from "@/components/compare-nudge";
import { posts } from "@/lib/posts";
import { useFromAmount } from "@/lib/from-price";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Disordia · Travel insurance compared, minus the funeral voice" }, { name: "description", content: "Compare travel insurance from 40+ insurers with the jokes left in. Disordia is a marketing site; HelloSafe, a regulated broker, sells the policy." }] }),
  component: Home,
});

const steps = [
  {
    n: "01",
    title: "Admit the trip is real",
    body: "Destination, dates, ages. Not the ages you use on dating apps. The ones on the passports.",
  },
  {
    n: "02",
    title: "Compare the unsexy columns",
    body: "Medical ceiling, excess, baggage, cancellation. If a plan only wins on price, it is a paper hat.",
  },
  {
    n: "03",
    title: "Buy from the broker, not from us",
    body: "HelloSafe sells the policy. The insurer owns the contract. We get a commission and keep the jokes.",
  },
];

const disasters = [
  {
    icon: Ban,
    kicker: "Cancellation",
    title: "The flight became a suggestion",
    body: "Cover cares about why, not about your feelings. Match the sum to the money you already spent on the chandelier apartment.",
  },
  {
    icon: Luggage,
    kicker: "Bags",
    title: "Your suitcase took a gap year",
    body: "Delay pays for pants. Total loss pays a cap. Neither pays for the watch you checked because the overhead bin looked full.",
  },
  {
    icon: Stethoscope,
    kicker: "Hospitals",
    title: "Nice tiles, rude invoice",
    body: "The medical limit is the product. Evacuation is the sequel. Excess is the cover charge. Read all three before the noodles.",
  },
];

function Home() {
  const latest = posts.slice(0, 6);
  const fromAmount = useFromAmount();

  return (
    <Shell>
      <section className="mx-auto grid max-w-6xl items-end gap-8 px-4 py-12 md:grid-cols-12 md:py-16">
        <div className="md:col-span-7">
          <p className="inline-flex rounded-pill bg-yolk px-3 py-1 text-xs font-semibold uppercase tracking-wide text-yolk-ink">
            Not an insurer. Worse: honest.
          </p>
          <h1 className="mt-4 font-display text-5xl text-ink md:text-6xl">
            Travel insurance, minus the funeral voice.
          </h1>
          <p className="mt-4 max-w-xl text-lg text-muted">
            Disordia lines up travel policies the way a friend would: loudly, slightly unfairly, and before
            you are barefoot at security. We are a marketing platform. A regulated broker sells the cover.
          </p>
          <div className="mt-3 max-w-xl">
            <FromPrice />
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/compare" className="rounded-pill bg-coral px-5 py-3 text-sm font-semibold text-coral-ink">
              Compare the chaos
            </Link>
            <Link to="/blog" search={{ region: "All", topic: "All" }} className="rounded-pill border border-line bg-card px-5 py-3 text-sm font-semibold">
              Read the disasters
            </Link>
          </div>
        </div>
        <div className="md:col-span-5">
          <div className="rotate-1 rounded-card border border-ink bg-ink p-5 text-paper shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-yolk">Tonight’s boarding pass</p>
            <p className="mt-3 font-display text-3xl">From {fromAmount}, if nobody twists anything.</p>
            <ul className="mt-4 space-y-2 text-sm text-paper/80">
              <li>Free to compare. No incense.</li>
              <li>Same price as buying from the broker.</li>
              <li>Commission never buys a prettier ranking.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4" id="compare">
        <div className="mb-4 flex items-end justify-between gap-4">
          <h2 className="font-display text-3xl">Start here, before the panic purchase</h2>
        </div>
        <WidgetSlot />
      </section>

      <section className="mx-auto mt-16 max-w-6xl px-4">
        <h2 className="font-display text-3xl">Three ways a holiday files a complaint</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {disasters.map((item) => (
            <article key={item.title} className="rounded-card border border-line bg-card p-5">
              <item.icon className="size-6 text-coral" aria-hidden="true" />
              <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-coral">{item.kicker}</p>
              <h3 className="mt-1 font-display text-2xl">{item.title}</h3>
              <p className="mt-2 text-sm text-muted">{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-16 max-w-6xl px-4" id="how">
        <h2 className="font-display text-3xl">The funnel, without the spa music</h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {steps.map((step) => (
            <li key={step.n} className="rounded-card bg-yolk/40 p-5">
              <span className="font-display text-4xl text-coral">{step.n}</span>
              <h3 className="mt-2 font-display text-2xl">{step.title}</h3>
              <p className="mt-2 text-sm text-muted">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto mt-16 max-w-6xl px-4">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-3xl">Guides people actually search, written by someone who has suffered</h2>
          <Link to="/blog" search={{ region: "All", topic: "All" }} className="hidden items-center gap-1 text-sm font-semibold md:inline-flex">
            All the guides <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {latest.map((post) => (
            <Link
              key={post.slug}
              to="/blog/$slug"
              params={{ slug: post.slug }}
              className="flex flex-col rounded-card border border-line bg-card p-5 hover:border-ink"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-coral">
                {post.region} · {post.topic}
              </p>
              <h3 className="mt-2 font-display text-2xl">{post.title}</h3>
              <p className="mt-2 flex-1 text-sm text-muted">{post.dek}</p>
              <p className="mt-4 text-xs text-muted">{post.minutes} min of sarcasm</p>
            </Link>
          ))}
        </div>
        <Link to="/blog" search={{ region: "All", topic: "All" }} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold md:hidden">
          All the guides <ArrowRight className="size-4" />
        </Link>
      </section>

      <section className="mx-auto mt-16 max-w-6xl px-4">
        <div className="rounded-card bg-coral px-6 py-10 text-coral-ink md:px-10">
          <h2 className="max-w-xl font-display text-4xl">Compare before the group chat becomes a claims form.</h2>
          <p className="mt-3 max-w-lg text-sm text-coral-ink/90">
            Free, no obligation, and still not a promise that the airline will behave. The policy is issued by
            the insurer. HelloSafe handles the checkout.
          </p>
          <Link to="/compare" className="mt-6 inline-flex rounded-pill bg-ink px-5 py-3 text-sm font-semibold text-paper">
            Open the comparison
          </Link>
        </div>
      </section>
    </Shell>
  );
}
