import { createFileRoute, Link } from "@tanstack/react-router";
import { Luggage, Stethoscope, Ban, ArrowRight } from "lucide-react";
import { Shell } from "@/components/shell";
import { WidgetSlot } from "@/components/widget-slot";
import { ExperiencesTeaser } from "@/components/experiences-teaser";
import { FromPrice } from "@/components/compare-nudge";
import { posts } from "@/lib/posts";
import { useFromAmount } from "@/lib/from-price";
import { alternates, canonical, jsonLd, ORGANIZATION, SITE_URL } from "@/lib/seo";

const faqs = [
  {
    q: "Is Disordia an insurance company?",
    a: "No. We are a comparison site with opinions. Policies are sold by HELLO SAFE SAS, an insurance broker registered in France (ORIAS 21008038), and your contract is with the insurer named on the offer. We just make the line-up less boring.",
  },
  {
    q: "Do I pay more because I came through you?",
    a: "No. You pay the insurer's price, the same as buying on HelloSafe. HelloSafe may pay us a commission when you buy. It does not change your price, and it does not buy anyone a better spot in the list.",
  },
  {
    q: "Who do I call when the trip goes sideways?",
    a: "The assistance number on your policy documents. Not us. We are excellent at sarcasm and useless in an emergency room.",
  },
  {
    q: "Can I compare if I don't live in the US?",
    a: "Yes. The comparison starts with the country we think you are in, and you can change it. HelloSafe quotes travellers from many countries; if yours is not on the list, the form says so before you get emotionally attached.",
  },
  {
    q: "Does travel insurance cover my phone and laptop?",
    a: "Sometimes, up to a limit that is usually smaller than your laptop's ego. Read the single-item limit, the unattended-bag rule and whether work equipment is excluded. Keep the receipts: insurers love receipts more than you love your laptop.",
  },
  {
    q: "I'm a digital nomad. Is normal travel insurance enough?",
    a: "Often not. Many trip policies cap each trip at 30 to 90 days and assume you are going home. Nomad and long-stay policies exist for open-ended travel. Compare them on trip length, renewals from abroad and cover in your home country.",
  },
  {
    q: "Do you sell tours and activities too?",
    a: "Sort of. Things to do on Disordia shows over 300,000 tours, tickets, day trips and airport transfers from Viator, a Tripadvisor company. You book and pay on Viator, which handles tickets, changes and refunds. We may earn a commission. Same deal as the insurance: your price does not change.",
  },
  {
    q: "Why all the jokes?",
    a: "Because reading a policy wording sober is a cry for help. The jokes are ours. The limits, excesses and exclusions are whatever the policy says, and the policy always wins.",
  },
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Backpacker Travel Insurance Compared + Things to Do · Disordia" },
      {
        name: "description",
        content:
          "Compare travel insurance for backpackers of all ages, senior explorers, solo travellers and digital nomads across 40+ insurers, then book tours, tickets and airport transfers worldwide. Jokes left in.",
      },
    ],
    links: [canonical("/"), ...alternates("/", "/es", "/fr")],
    scripts: [
      jsonLd({
        "@context": "https://schema.org",
        "@graph": [
          ORGANIZATION,
          { "@type": "WebSite", "@id": `${SITE_URL}/#site`, url: SITE_URL, name: "Disordia", publisher: { "@id": `${SITE_URL}/#org` }, inLanguage: "en" },
          {
            "@type": "FAQPage",
            mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
          },
        ],
      }),
    ],
  }),
  component: Home,
});

const tribes = [
  { slug: "backpacker-travel-insurance-over-60", who: "Backpackers 60+", line: "Your passport has not retired. Read the age limits before departure." },
  { slug: "backpacker-travel-insurance", who: "Backpackers", line: "Your backpack is your personality. Your medical limit should not be a vibe." },
  { slug: "solo-travel-insurance", who: "Solo travellers", line: "Nobody is coming to hold your hand. Or watch your bag." },
  { slug: "digital-nomad-insurance-vs-travel-insurance", who: "Digital nomads", line: "Your office is a café. Your policy quits after 90 days." },
  { slug: "gap-year-travel-insurance", who: "Gap years", line: "Twelve months, one backpack, zero adult supervision." },
  { slug: "working-holiday-visa-insurance", who: "Working holidays", line: "The visa wants proof. The bar job wants you on Monday." },
  { slug: "festival-travel-insurance", who: "Festival people", line: "The tent is not a covered peril. Neither is the bucket." },
];

const promises = [
  {
    title: "HelloSafe's 40+ insurers, one queue that actually moves",
    body: "Every plan on the HelloSafe marketplace for your trip, in one list. Sort by price or by cover. Nobody reclines into your face.",
  },
  {
    title: "No markup. Not even a sneaky one.",
    body: "You pay the insurer's price, same as buying from HelloSafe direct. HelloSafe may pay us a commission. Your price does not move. Rare in travel. We know.",
  },
  {
    title: "The boring columns, read out loud",
    body: "Medical limit, excess, cancellation, bags. The four numbers that decide whether your holiday ends as a story or as an invoice.",
  },
  {
    title: "Nobody will call you. Ever.",
    body: "No sales team, no 'just checking in' at dinner, no email before you see a price. Compare, leave, buy only if you want to.",
  },
];

const themVsUs = [
  { them: "A stock family laughing at a salad on a beach.", us: "A suitcase with abandonment issues." },
  { them: "“Peace of mind for every journey!”", us: "“Here is the excess. It is not small.”" },
  { them: "The cheapest plan, wearing a gold badge.", us: "The cheapest plan, with its medical limit right next to it." },
  { them: "A pop-up wants your email before you see a price.", us: "Prices first. Your email stays yours." },
  { them: "A call centre at 9pm on a Sunday.", us: "Silence. Blessed, commission-neutral silence." },
];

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
    title: "Buy from the broker, then book the fun",
    body: "HelloSafe sells the policy, the insurer owns the contract. Viator sells the tours. We get a commission and keep the jokes.",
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
    <Shell alternate="/es">
      <section className="mx-auto grid max-w-6xl items-end gap-8 px-4 py-12 md:grid-cols-12 md:py-16">
        <div className="md:col-span-7">
          <p className="inline-flex rounded-pill bg-yolk px-3 py-1 text-xs font-semibold uppercase tracking-wide text-yolk-ink">
            Not an insurer. Worse: honest.
          </p>
          <h1 className="mt-4 font-display text-5xl text-ink md:text-6xl">
            Travel insurance and things to do, for backpackers, nomads and other optimists.
          </h1>
          <p className="mt-4 max-w-xl text-lg text-muted">
            For people with one backpack, too many tabs open and an itinerary that says “we'll see”. Disordia
            lines up travel policies the way a mate would, loudly and before you are barefoot at security, then
            finds you the tours, tickets and airport transfers to fill the days. We are a marketing platform:
            a regulated broker sells the cover and Viator sells the fun.
          </p>
          <div className="mt-3 max-w-xl">
            <FromPrice />
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/compare" className="rounded-pill bg-coral px-5 py-3 text-sm font-semibold text-coral-ink">
              Compare the chaos
            </Link>
            <Link to="/experiences" className="rounded-pill bg-ink px-5 py-3 text-sm font-semibold text-paper">
              Find things to do
            </Link>
            <Link to="/blog" className="rounded-pill border border-line bg-card px-5 py-3 text-sm font-semibold">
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
            <Link to="/experiences" className="mt-5 flex items-center justify-between gap-3 border-t border-paper/15 pt-4 text-sm">
              <span>
                <span className="block text-xs font-semibold uppercase tracking-wide text-yolk">Plus the fun part</span>
                300,000+ tours, tickets and transfers
              </span>
              <ArrowRight className="size-4 shrink-0 text-yolk" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-14" aria-labelledby="why">
        <div className="rounded-card border border-ink bg-card p-6 md:p-10">
          <p className="text-xs font-semibold uppercase tracking-wide text-coral">The pitch, without the pitch voice</p>
          <h2 id="why" className="mt-2 max-w-3xl font-display text-4xl md:text-5xl">
            We read the small print out loud so you can read the menu instead.
          </h2>
          <p className="mt-4 max-w-2xl text-lg text-muted">
            Backpacking, solo, remote-working or just running away for a while: Disordia puts travel insurance from
            HelloSafe&rsquo;s 40+ insurers side by side, says the awkward parts out loud, and sends you to a regulated broker to buy.
            Then it helps you plan the bit you actually travel for: tours, tickets and transfers from Viator.
            Same prices. Fewer surprises. Considerably funnier.
          </p>
          <ul className="mt-8 grid gap-4 md:grid-cols-2">
            {promises.map((item, i) => (
              <li key={item.title} className="flex gap-4 rounded-card bg-paper p-5">
                <span className="font-display text-3xl leading-none text-coral" aria-hidden="true">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-display text-2xl">{item.title}</h3>
                  <p className="mt-2 text-sm text-muted">{item.body}</p>
                </div>
              </li>
            ))}
          </ul>
          <Link to="/compare" className="mt-8 inline-flex rounded-pill bg-coral px-5 py-3 text-sm font-semibold text-coral-ink">
            Fine, show me the prices
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4" id="compare">
        <div className="mb-4 flex items-end justify-between gap-4">
          <h2 className="font-display text-3xl">Start here, before the panic purchase</h2>
        </div>
        <WidgetSlot campaign="home" />
      </section>

      <ExperiencesTeaser />
      <section className="mx-auto mt-12 max-w-6xl px-4"><div className="rounded-card border border-line bg-card p-6 md:p-8"><h2 className="font-display text-3xl">The backpack has no expiry date</h2><p className="mt-2 max-w-2xl text-muted">Explore guides, cruise ideas and insurance for travellers in their 60s, 70s, 80s and beyond.</p><a href="/senior-travel" className="mt-4 inline-block rounded-pill bg-coral px-5 py-3 font-semibold text-coral-ink">Travel without age →</a></div></section>

      <section className="mx-auto mt-16 max-w-6xl px-4" aria-labelledby="them-us">
        <h2 id="them-us" className="font-display text-3xl">Other comparison sites vs. this one</h2>
        <p className="mt-2 max-w-2xl text-muted">Same insurers. Different personality disorder.</p>
        <div className="mt-6 overflow-hidden rounded-card border border-line">
          <div className="grid grid-cols-2 bg-ink text-sm font-semibold text-paper">
            <p className="px-4 py-3">The usual site</p>
            <p className="px-4 py-3 text-yolk">Disordia</p>
          </div>
          {themVsUs.map((row) => (
            <div key={row.us} className="grid grid-cols-2 border-t border-line text-sm">
              <p className="bg-card px-4 py-3 text-muted line-through decoration-coral/60">{row.them}</p>
              <p className="bg-paper px-4 py-3 font-medium">{row.us}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-16 max-w-6xl px-4" aria-labelledby="tribes">
        <h2 id="tribes" className="font-display text-3xl">Pick your flavour of chaos</h2>
        <p className="mt-2 max-w-2xl text-muted">Different trips, different ways to end up in a foreign clinic. Start with yours.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tribes.map((t) => (
            <Link
              key={t.slug}
              to="/blog/$slug"
              params={{ slug: t.slug }}
              className="group rounded-card border border-line bg-card p-5 transition hover:-rotate-1 hover:border-ink"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-coral">{t.who}</p>
              <h3 className="mt-2 font-display text-2xl">{t.line}</h3>
              <p className="mt-3 inline-flex items-center gap-1 text-sm font-semibold">
                Read the survival notes <ArrowRight className="size-4 transition group-hover:translate-x-1" />
              </p>
            </Link>
          ))}
        </div>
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
          <Link to="/blog" className="hidden items-center gap-1 text-sm font-semibold md:inline-flex">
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
        <Link to="/blog" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold md:hidden">
          All the guides <ArrowRight className="size-4" />
        </Link>
      </section>

      <section className="mx-auto mt-16 max-w-3xl px-4" aria-labelledby="faq">
        <h2 id="faq" className="font-display text-3xl">Questions people ask, then regret asking</h2>
        <div className="mt-6 divide-y divide-line rounded-card border border-line bg-card">
          {faqs.map((f) => (
            <details key={f.q} className="group px-5 py-4">
              <summary className="cursor-pointer list-none font-display text-xl marker:hidden">
                <span className="mr-2 text-coral group-open:hidden">+</span>
                <span className="mr-2 hidden text-coral group-open:inline">−</span>
                {f.q}
              </summary>
              <p className="mt-3 text-sm text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-16 max-w-6xl px-4">
        <div className="rounded-card bg-coral px-6 py-10 text-coral-ink md:px-10">
          <h2 className="max-w-xl font-display text-4xl">Compare before the group chat becomes a claims form. Then go and have the fun.</h2>
          <p className="mt-3 max-w-lg text-sm text-coral-ink/90">
            Free, no obligation, and still not a promise that the airline will behave. The policy is issued by
            the insurer and HelloSafe handles the checkout. Tours, tickets and transfers are booked on Viator.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/compare" className="inline-flex rounded-pill bg-ink px-5 py-3 text-sm font-semibold text-paper">
              Open the comparison
            </Link>
            <Link to="/experiences" className="inline-flex rounded-pill bg-paper px-5 py-3 text-sm font-semibold text-ink">
              Find things to do
            </Link>
          </div>
        </div>
      </section>
    </Shell>
  );
}

