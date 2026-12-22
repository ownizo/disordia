import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, Check, Clock, Languages, MapPin, ShieldCheck, Star, X } from "lucide-react";
import { canonical } from "@/lib/seo";
import { Shell } from "@/components/shell";
import { AffiliateNotice } from "@/components/affiliate-notice";
import { BookingPanel, ReviewsSection } from "@/components/experience-booking";
import { CURRENCIES, money, rememberedCard, useCurrency, type ExperienceDetail } from "@/lib/experiences";

export const Route = createFileRoute("/experiences/$code")({
  validateSearch: (s: Record<string, unknown>): { from?: string } => (typeof s.from === "string" && /^[a-z0-9-]{1,60}$/.test(s.from) ? { from: s.from } : {}),
  head: ({ params }) => ({
    meta: [
      { title: "Experience details · Disordia" },
      // Product content is Viator's: keep these pages out of the index, the /experiences hub is the one to rank.
      { name: "robots", content: "noindex, follow" },
    ],
    links: [canonical(`/experiences/${params.code}`)],
  }),
  component: ExperiencePage,
});

function ExperiencePage() {
  const { code } = Route.useParams();
  const { from } = Route.useSearch();
  const [currency, setCurrency, ready] = useCurrency();
  const [p, setP] = useState<ExperienceDetail | null>(null);
  const [state, setState] = useState<"loading" | "ok" | "missing" | "error">("loading");
  const [shot, setShot] = useState(0);

  useEffect(() => {
    if (!ready) return;
    const ctrl = new AbortController();
    setState("loading");
    fetch(`/api/experiences/product/${encodeURIComponent(code)}?cur=${currency}&v=2${from ? `&camp=${from}` : ""}`, { signal: ctrl.signal })
      .then(async (r) => {
        if (r.status === 404) return setState("missing");
        if (!r.ok) return setState("error");
        const d = (await r.json()) as { product: ExperienceDetail };
        // Same price the visitor clicked on in the list, when we have it in this currency.
        const card = rememberedCard(code);
        if (card && card.currency === currency && card.price != null) {
          d.product.price = card.price;
          d.product.priceBefore = card.priceBefore;
          d.product.currency = card.currency;
        }
        setP(d.product);
        setShot(0);
        setState("ok");
        document.title = `${d.product.title} · Things to do · Disordia`;
      })
      .catch((e: unknown) => {
        if ((e as Error).name !== "AbortError") setState("error");
      });
    return () => ctrl.abort();
  }, [code, currency, ready, from]);

  return (
    <Shell primaryAction={state==="ok"&&p?{href:"#booking",label:"Check dates & book"}:{href:"/experiences",label:"Find experiences"}}>
      <div className="mx-auto max-w-6xl px-4 py-8">
        <Link to="/experiences" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
          <ArrowLeft className="size-4" /> All things to do
        </Link>

        {state === "loading" ? (
          <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_22rem]">
            <div className="aspect-[16/10] animate-pulse rounded-card bg-line/60" />
            <div className="h-64 animate-pulse rounded-card bg-line/60" />
          </div>
        ) : state !== "ok" || !p ? (
          <div className="mt-8 rounded-card border border-line bg-card p-8 text-center">
            <p className="font-display text-2xl">{state === "missing" ? "This one has left the building." : "Viator did not answer."}</p>
            <p className="mx-auto mt-2 max-w-md text-muted">
              {state === "missing" ? "The experience is no longer available. There are 299,999 others." : "Try again in a minute."}
            </p>
            <Link to="/experiences" className="mt-5 inline-block rounded-pill bg-coral px-5 py-2.5 text-sm font-semibold text-coral-ink">
              Find something else
            </Link>
          </div>
        ) : (
          <Detail p={p} shot={shot} setShot={setShot} currency={currency} setCurrency={setCurrency} from={from} />
        )}
      </div>
    </Shell>
  );
}

function Detail({ p, shot, setShot, currency, setCurrency, from }: { from?: string; p: ExperienceDetail; shot: number; setShot: (n: number) => void; currency: string; setCurrency: (c: string) => void }) {
  const price = money(p.price, p.currency || currency);
  const before = p.priceBefore && p.price && p.priceBefore > p.price ? money(p.priceBefore, p.currency || currency) : null;

  return (
    <article className="mt-5">
      <h1 className="max-w-4xl font-display text-3xl sm:text-4xl">{p.title}</h1>
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
        {p.rating ? (
          <span className="flex items-center gap-1 text-ink">
            <Star className="size-4 fill-yolk text-yolk" aria-hidden /> {p.rating.toFixed(1)}
            <span className="text-muted">({p.reviews.toLocaleString("en")} reviews on Viator)</span>
          </span>
        ) : null}
        {p.duration ? (
          <span className="flex items-center gap-1">
            <Clock className="size-4" aria-hidden /> {p.duration}
          </span>
        ) : null}
        {p.languages.length ? (
          <span className="flex items-center gap-1">
            <Languages className="size-4" aria-hidden /> {p.languages.slice(0, 4).map((l) => l.toUpperCase()).join(", ")}
          </span>
        ) : null}
      </div>

      <AffiliateNotice short className="mt-4" />
      <a href="#booking" className="dz-primary mt-5 w-full lg:hidden" data-cta="experience-mobile-booking">Check dates & book</a>
      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[1fr_22rem]">
        <div className="min-w-0 lg:col-start-1 lg:row-start-1">
          {p.images.length ? (
            <div>
              <div className="aspect-[16/10] overflow-hidden rounded-card bg-line">
                <img src={p.images[shot]} alt={p.title} className="size-full object-cover" />
              </div>
              {p.images.length > 1 ? (
                <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                  {p.images.map((src, i) => (
                    <button
                      key={src}
                      type="button"
                      onClick={() => setShot(i)}
                      aria-label={`Photo ${i + 1}`}
                      className={`h-16 w-24 shrink-0 overflow-hidden rounded-xl border-2 ${i === shot ? "border-coral" : "border-transparent opacity-80"}`}
                    >
                      <img src={src} alt="" loading="lazy" className="size-full object-cover" />
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}

        </div>
        <aside id="booking" className="scroll-mt-24 lg:sticky lg:top-24 lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:self-start">
          <div className="rounded-card border border-line bg-card p-5">
            {price ? (
              <p className="text-sm text-muted">
                from {before ? <s className="mr-1">{before}</s> : null}
                <span className="font-display text-3xl text-ink">{price}</span> {p.perPerson ? "per person" : "per group"}
              </p>
            ) : (
              <p className="text-sm text-muted">Pick a date on Viator to see the price.</p>
            )}
            <label className="mt-2 flex items-center gap-2 text-xs text-muted">
              Show prices in
              <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="rounded-pill border border-line bg-paper px-2 py-1 text-ink">
                {CURRENCIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            {p.cancellation ? <p className="mt-3 text-sm text-emerald-800">{p.cancellation}</p> : null}
          </div>
          <div className="mt-4" id="booking-dates">
            <BookingPanel p={p} currency={p.currency || currency} from={from} />
            <p className="mt-3 px-1 text-xs text-muted">
              You book and pay on Viator, which handles tickets, changes and refunds. Disordia may earn a commission.
            </p>
          </div>
          <div className="mt-4 rounded-card bg-ink p-5 text-paper">
            <ShieldCheck className="size-6 text-yolk" aria-hidden />
            <p className="mt-2 font-display text-xl">Optional: protect the trip.</p>
            <p className="mt-1 text-sm text-paper/75">Compare travel insurance separately. Check the policy covers this activity before booking; the Viator booking does not include travel insurance unless explicitly stated.</p>
            <Link to="/compare" search={{ from: from ?? "experience" }} data-event="click_hellosafe" data-from={from} className="mt-4 inline-block rounded-pill bg-yolk px-4 py-2 text-sm font-semibold text-yolk-ink">
              Compare travel insurance
            </Link>
          </div>
        </aside>
        <div className="min-w-0 lg:col-start-1 lg:row-start-2">
          <section>
            <h2 className="font-display text-2xl">What you are getting into</h2>
            <p className="mt-3 whitespace-pre-line text-ink/85">{p.description}</p>
          </section>

          {p.inclusions.length || p.exclusions.length ? (
            <section className="mt-8 grid gap-6 sm:grid-cols-2">
              {p.inclusions.length ? (
                <div>
                  <h3 className="font-sans text-base font-semibold tracking-normal">Included</h3>
                  <ul className="mt-2 space-y-2 text-sm">
                    {p.inclusions.map((i) => (
                      <li key={i} className="flex gap-2">
                        <Check className="mt-0.5 size-4 shrink-0 text-emerald-700" aria-hidden /> {i}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {p.exclusions.length ? (
                <div>
                  <h3 className="font-sans text-base font-semibold tracking-normal">Not included</h3>
                  <ul className="mt-2 space-y-2 text-sm">
                    {p.exclusions.map((i) => (
                      <li key={i} className="flex gap-2">
                        <X className="mt-0.5 size-4 shrink-0 text-coral" aria-hidden /> {i}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </section>
          ) : null}

          {p.meetingPoint || p.pickup ? (
            <section className="mt-8">
              <h3 className="font-sans text-base font-semibold tracking-normal">Where it starts</h3>
              <p className="mt-2 flex gap-2 text-sm text-ink/85">
                <MapPin className="mt-0.5 size-4 shrink-0 text-coral" aria-hidden /> {p.meetingPoint ?? p.pickup}
              </p>
            </section>
          ) : null}

          {p.info.length ? (
            <section className="mt-8">
              <h3 className="font-sans text-base font-semibold tracking-normal">The small print, before it bites</h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink/85">
                {p.info.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            </section>
          ) : null}
          <ReviewsSection code={p.code} rating={p.rating} />
        </div>
      </div>
    </article>
  );
}
