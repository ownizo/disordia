import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Clock, MapPin, Search, Star, X } from "lucide-react";
import { alternates, canonical, pageGraph } from "@/lib/seo";
import { Shell } from "@/components/shell";
import {
  CURRENCIES,
  FLAG_LABELS,
  POPULAR,
  money,
  rememberCard,
  useCurrency,
  type DestinationHit,
  type ExperienceCard,
} from "@/lib/experiences";

type Search = {
  d?: number;
  dn?: string;
  q?: string;
  sort?: string;
  flags?: string;
  max?: number;
  rating?: number;
  page?: number;
};

const SORT_OPTIONS = [
  { v: "recommended", l: "Viator’s favourites" },
  { v: "rating", l: "Best rated" },
  { v: "price-asc", l: "Cheapest first" },
  { v: "price-desc", l: "Treat yourself" },
  { v: "duration-asc", l: "Shortest first" },
  { v: "newest", l: "Newest" },
];
const FILTER_FLAGS = ["FREE_CANCELLATION", "SKIP_THE_LINE", "PRIVATE_TOUR", "SPECIAL_OFFER"];
const MAX_PRICES = [25, 50, 100, 200, 500];

const str = (v: unknown, re: RegExp) => (typeof v === "string" && re.test(v) ? v : undefined);
const int = (v: unknown, min: number, max: number) => {
  const n = typeof v === "number" ? v : typeof v === "string" ? Number(v) : NaN;
  return Number.isFinite(n) && n >= min && n <= max ? Math.round(n) : undefined;
};

export const Route = createFileRoute("/experiences/")({
  validateSearch: (s: Record<string, unknown>): Search => {
    const out: Search = {
      d: int(s.d, 1, 99_999_999),
      dn: typeof s.dn === "string" ? s.dn.slice(0, 80) : undefined,
      q: typeof s.q === "string" && s.q.trim().length >= 2 ? s.q.slice(0, 80) : undefined,
      sort: str(s.sort, /^(recommended|rating|price-asc|price-desc|duration-asc|newest)$/),
      flags: str(s.flags, /^[A-Z_,]{1,120}$/),
      max: int(s.max, 1, 100000),
      rating: int(s.rating, 1, 5),
      page: int(s.page, 2, 200),
    };
    return Object.fromEntries(Object.entries(out).filter(([, v]) => v !== undefined)) as Search;
  },
  head: () => ({
    meta: [
      { title: "Things to Do, Tours & Tickets Worldwide · Disordia" },
      {
        name: "description",
        content:
          "Tours, tickets, day trips, food walks and airport transfers in 2,500+ destinations, powered by Viator. Book the plan, then insure the person carrying it out.",
      },
    ],
    links: [canonical("/experiences"), ...alternates("/experiences", undefined, "/fr/activites")],
    scripts: [pageGraph("CollectionPage", "/experiences", "Things to do", "Tours, tickets and activities worldwide, powered by Viator.")],
  }),
  component: ExperiencesPage,
});

function ExperiencesPage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/experiences/" });
  const [currency, setCurrency, currencyReady] = useCurrency();
  const active = Boolean(search.d || search.q);

  const go = (patch: Partial<Search>, keepPage = false) =>
    void navigate({
      search: (prev: Search) => {
        const next = { ...prev, ...patch } as Search;
        if (!keepPage) delete next.page;
        return Object.fromEntries(Object.entries(next).filter(([, v]) => v !== undefined && v !== "")) as Search;
      },
    });

  const pickDestination = (d: DestinationHit) => void navigate({ search: { d: Number(d.id), dn: d.path } });
  const freeSearch = (q: string) => void navigate({ search: { q } });

  return (
    <Shell alternatives={{fr:"/fr/activites"}} primaryAction={{href:"#find-experiences",label:"Find experiences"}}>
      <section id="find-experiences" className="scroll-mt-24 border-b border-line bg-ink text-paper">
        <div className="mx-auto max-w-6xl px-4 pt-12 pb-10">
          <p className="text-xs font-semibold uppercase tracking-wide text-yolk">Things to do</p>
          <h1 className="mt-2 max-w-3xl font-display text-4xl sm:text-5xl">
            Find & book unforgettable travel experiences.
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-paper/80">
            Over 300,000 tours, tickets, day trips, food walks and airport transfers in pretty much every place with
            a postcode. Booked on Viator, with free cancellation on most of them. We just did the scrolling.
          </p>
          <div className="mt-8 max-w-2xl">
            <DestinationSearch onPick={pickDestination} onFreeText={freeSearch} initial={search.dn ?? search.q ?? ""} />
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {POPULAR.map((p) => (
              <PopularChip key={p.name} name={p.name} emoji={p.emoji} onPick={pickDestination} />
            ))}
          </div>
        </div>
      </section>

      {active ? (
        <Results search={search} currency={currency} setCurrency={setCurrency} go={go} ready={currencyReady} />
      ) : (
        <Intro />
      )}
    </Shell>
  );
}

/* ---------------- Search box with destination autocomplete ---------------- */

function DestinationSearch({
  onPick,
  onFreeText,
  initial,
}: {
  onPick: (d: DestinationHit) => void;
  onFreeText: (q: string) => void;
  initial: string;
}) {
  const [text, setText] = useState(initial);
  const [hits, setHits] = useState<DestinationHit[]>([]);
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState(-1);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => setText(initial), [initial]);

  useEffect(() => {
    const q = text.trim();
    if (q.length < 2 || q === initial) {
      setHits([]);
      return;
    }
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      fetch(`/api/experiences/destinations?q=${encodeURIComponent(q)}`, { signal: ctrl.signal })
        .then((r) => (r.ok ? r.json() : { results: [] }))
        .then((d: { results?: DestinationHit[] }) => {
          setHits(d.results ?? []);
          setCursor(-1);
          setOpen(true);
        })
        .catch(() => {});
    }, 200);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [text, initial]);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const submit = () => {
    if (cursor >= 0 && hits[cursor]) {
      setOpen(false);
      onPick(hits[cursor]);
    } else if (text.trim().length >= 2) {
      setOpen(false);
      onFreeText(text.trim());
    }
  };

  return (
    <div ref={box} className="relative">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="flex items-center gap-2 rounded-pill bg-card p-1.5 pl-5 text-ink shadow-lg"
      >
        <Search className="size-5 shrink-0 text-muted" aria-hidden />
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onFocus={() => hits.length && setOpen(true)}
          onKeyDown={(e) => {
            if (!open || !hits.length) return;
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setCursor((c) => Math.min(hits.length - 1, c + 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setCursor((c) => Math.max(-1, c - 1));
            } else if (e.key === "Escape") setOpen(false);
          }}
          placeholder="Where are you escaping to? Or try “cooking class”"
          aria-label="Destination or activity"
          aria-autocomplete="list"
          aria-expanded={open}
          className="min-w-0 flex-1 bg-transparent py-2.5 text-base outline-none placeholder:text-muted"
        />
        {text ? (
          <button type="button" aria-label="Clear" onClick={() => setText("")} className="grid size-9 place-items-center rounded-full text-muted hover:text-ink">
            <X className="size-4" />
          </button>
        ) : null}
        <button type="submit" className="dz-primary text-sm" data-cta="experiences-search">
          Find experiences
        </button>
      </form>
      {open && hits.length ? (
        <ul role="listbox" className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-card border border-line bg-card text-ink shadow-xl">
          {hits.map((h, i) => (
            <li key={h.id} role="option" aria-selected={i === cursor}>
              <button
                type="button"
                onMouseEnter={() => setCursor(i)}
                onClick={() => {
                  setOpen(false);
                  onPick(h);
                }}
                className={`flex w-full items-center gap-3 px-4 py-3 text-left ${i === cursor ? "bg-paper" : ""}`}
              >
                <MapPin className="size-4 shrink-0 text-coral" aria-hidden />
                <span className="font-medium">{h.name}</span>
                <span className="truncate text-sm text-muted">{h.path !== h.name ? h.path.replace(`${h.name}, `, "") : ""}</span>
              </button>
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onFreeText(text.trim());
              }}
              className="w-full border-t border-line px-4 py-3 text-left text-sm text-muted hover:bg-paper"
            >
              Search every experience for “{text.trim()}”
            </button>
          </li>
        </ul>
      ) : null}
    </div>
  );
}

function PopularChip({ name, emoji, onPick }: { name: string; emoji: string; onPick: (d: DestinationHit) => void }) {
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      onClick={() => {
        setBusy(true);
        fetch(`/api/experiences/destinations?q=${encodeURIComponent(name)}`)
          .then((r) => (r.ok ? r.json() : { results: [] }))
          .then((d: { results?: DestinationHit[] }) => {
            const hit = d.results?.[0];
            if (hit) onPick(hit);
          })
          .finally(() => setBusy(false));
      }}
      className="rounded-pill border border-paper/25 px-3.5 py-1.5 text-sm text-paper/90 hover:border-yolk hover:text-yolk disabled:opacity-60"
    >
      <span aria-hidden>{emoji}</span> {name}
    </button>
  );
}

/* ---------------- Results ---------------- */

type ResultData = { total: number; items: ExperienceCard[]; destinations?: DestinationHit[]; page: number; perPage: number };

function Results({
  search,
  currency,
  setCurrency,
  go,
  ready,
}: {
  ready: boolean;
  search: Search;
  currency: string;
  setCurrency: (c: string) => void;
  go: (patch: Partial<Search>, keepPage?: boolean) => void;
}) {
  const navigate = useNavigate({ from: "/experiences/" });
  const [data, setData] = useState<ResultData | null>(null);
  const [state, setState] = useState<"loading" | "ok" | "error" | "off">("loading");
  const flags = search.flags ? search.flags.split(",") : [];
  const page = search.page ?? 1;

  useEffect(() => {
    if (!ready) return;
    const p = new URLSearchParams({ cur: currency, page: String(page), v: "2" });
    if (search.d) {
      p.set("d", String(search.d));
      if (search.sort) p.set("sort", search.sort);
      if (search.flags) p.set("flags", search.flags);
      if (search.max) p.set("max", String(search.max));
      if (search.rating) p.set("rating", String(search.rating));
    } else if (search.q) p.set("q", search.q);
    const ctrl = new AbortController();
    setState("loading");
    fetch(`/api/experiences/search?${p}`, { signal: ctrl.signal })
      .then(async (r) => {
        if (r.status === 503) return setState("off");
        if (!r.ok) return setState("error");
        const d = (await r.json()) as ResultData;
        // "Lisbon" typed as text: jump straight to the Lisbon catalogue, which has the filters.
        const exact = search.q ? d.destinations?.find((x) => x.name.toLowerCase() === search.q!.trim().toLowerCase()) : undefined;
        if (exact) {
          void navigate({ search: { d: Number(exact.id), dn: exact.path }, replace: true });
          return;
        }
        setData(d);
        setState("ok");
      })
      .catch((e: unknown) => {
        if ((e as Error).name !== "AbortError") setState("error");
      });
    return () => ctrl.abort();
  }, [search.d, search.q, search.sort, search.flags, search.max, search.rating, page, currency, ready]);

  useEffect(() => {
    if (page > 1) document.getElementById("results")?.scrollIntoView({ behavior: "smooth" });
  }, [page]);

  const toggleFlag = (f: string) => {
    const next = flags.includes(f) ? flags.filter((x) => x !== f) : [...flags, f];
    go({ flags: next.join(",") || undefined });
  };

  const pages = data ? Math.min(200, Math.ceil(data.total / data.perPage)) : 0;
  const heading = search.d ? search.dn ?? "Your destination" : `“${search.q}”`;

  return (
    <section id="results" className="scroll-mt-24 mx-auto max-w-6xl scroll-mt-20 px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl sm:text-4xl">Things to do in {heading}</h2>
          <p className="mt-1 text-sm text-muted">
            {state === "ok" && data ? `${data.total.toLocaleString("en")} options. Compare prices, ratings and availability.` : " "}
          </p>
        </div>
        <label className="flex items-center gap-2 text-sm text-muted">
          Currency
          <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="rounded-pill border border-line bg-card px-3 py-2 text-ink">
            {CURRENCIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
      </div>

      {search.d ? (
        <div className="mt-6 flex flex-col gap-3 rounded-card border border-line bg-card p-4 md:flex-row md:flex-wrap md:items-center">
          <select
            value={search.sort ?? "recommended"}
            onChange={(e) => go({ sort: e.target.value === "recommended" ? undefined : e.target.value })}
            aria-label="Sort"
            className="rounded-pill border border-line bg-paper px-3 py-2 text-sm"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.v} value={o.v}>
                {o.l}
              </option>
            ))}
          </select>
          <div className="flex flex-wrap gap-2">
            {FILTER_FLAGS.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={flags.includes(f)}
                onClick={() => toggleFlag(f)}
                className={`rounded-pill border px-3 py-1.5 text-sm ${flags.includes(f) ? "border-ink bg-ink text-paper" : "border-line bg-paper text-ink"}`}
              >
                {FLAG_LABELS[f]}
              </button>
            ))}
            <button
              type="button"
              aria-pressed={search.rating === 4}
              onClick={() => go({ rating: search.rating === 4 ? undefined : 4 })}
              className={`rounded-pill border px-3 py-1.5 text-sm ${search.rating === 4 ? "border-ink bg-ink text-paper" : "border-line bg-paper text-ink"}`}
            >
              4★ and up
            </button>
          </div>
          <select
            value={search.max ?? ""}
            onChange={(e) => go({ max: e.target.value ? Number(e.target.value) : undefined })}
            aria-label="Maximum price"
            className="rounded-pill border border-line bg-paper px-3 py-2 text-sm md:ml-auto"
          >
            <option value="">Any budget</option>
            {MAX_PRICES.map((m) => (
              <option key={m} value={m}>
                Up to {money(m, currency)}
              </option>
            ))}
          </select>
        </div>
      ) : data?.destinations?.length ? (
        <div className="mt-6 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted">Did you mean a place?</span>
          {data.destinations.map((d) => (
            <Link key={d.id} to="/experiences" search={{ d: Number(d.id), dn: d.path }} className="rounded-pill border border-line bg-card px-3 py-1.5 font-medium hover:border-ink">
              {d.path}
            </Link>
          ))}
        </div>
      ) : null}

      <div className="mt-8">
        {state === "loading" ? (
          <Grid>
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="h-80 animate-pulse rounded-card bg-line/60" />
            ))}
          </Grid>
        ) : state === "off" ? (
          <Notice title="The activities desk is not open yet.">
            We are still plugging in the catalogue. Come back shortly, or go and insure the trip while you wait.
          </Notice>
        ) : state === "error" ? (
          <Notice title="Viator did not answer.">Probably on a tour. Try again in a minute, or change the filters.</Notice>
        ) : data && data.items.length === 0 ? (
          <Notice title="Nothing matches that.">Too many filters, or a place with nothing to do. Remove a filter and look again.</Notice>
        ) : data ? (
          <Grid>
            {data.items.map((item, i) => (
              <Fragment2 key={item.code} index={i}>
                <Card item={item} />
              </Fragment2>
            ))}
          </Grid>
        ) : null}
      </div>

      {state === "ok" && pages > 1 ? (
        <nav className="mt-10 flex items-center justify-center gap-3" aria-label="Pages">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => go({ page: page - 1 > 1 ? page - 1 : undefined }, true)}
            className="rounded-pill border border-line bg-card px-4 py-2 text-sm font-semibold disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-sm text-muted">
            Page {page} of {pages}
          </span>
          <button
            type="button"
            disabled={page >= pages}
            onClick={() => go({ page: page + 1 }, true)}
            className="rounded-pill border border-line bg-card px-4 py-2 text-sm font-semibold disabled:opacity-40"
          >
            Next
          </button>
        </nav>
      ) : null}

      <p className="mt-10 text-xs text-muted">
        Experiences are sold and fulfilled by Viator, a Tripadvisor company, which handles payment, tickets, changes
        and refunds. Disordia may earn a commission when you book through these links. Prices are “from” prices and
        can change on the date you pick.
      </p>
    </section>
  );
}

/** Drops an insurance nudge after the 8th card. Activity first, insurance second, as promised. */
function Fragment2({ index, children }: { index: number; children: React.ReactNode }) {
  return (
    <>
      {children}
      {index === 7 ? <InsuranceNudge /> : null}
    </>
  );
}

function InsuranceNudge() {
  return (
    <div className="flex flex-col justify-between rounded-card bg-coral p-6 text-coral-ink sm:col-span-2 lg:col-span-2">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide">Quick reality check</p>
        <p className="mt-2 font-display text-3xl">Quad biking is fun. Quad biking without cover is a payment plan.</p>
        <p className="mt-2 text-sm opacity-90">
          Many policies quietly exclude the exact thing you are about to book. Check before the helmet goes on.
        </p>
      </div>
      <Link to="/compare" search={{ from: "experiences" }} className="mt-5 self-start rounded-pill bg-paper px-5 py-2.5 text-sm font-semibold text-ink">
        Compare travel insurance
      </Link>
    </div>
  );
}

function Grid({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{children}</div>;
}

function Notice({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-card border border-line bg-card p-8 text-center">
      <p className="font-display text-2xl">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-muted">{children}</p>
    </div>
  );
}

export function Card({ item }: { item: ExperienceCard }) {
  const price = money(item.price, item.currency);
  const before = item.priceBefore && item.price && item.priceBefore > item.price ? money(item.priceBefore, item.currency) : null;
  return (
    <Link
      to="/experiences/$code"
      params={{ code: item.code }}
      onClick={() => rememberCard(item)}
      data-cta="experience-card"
      className="group flex flex-col overflow-hidden rounded-card border border-line bg-card transition hover:-translate-y-0.5 hover:shadow-lg"
    >
      <div className="relative aspect-[4/3] bg-line">
        {item.image ? (
          <img src={item.image} alt="" loading="lazy" className="size-full object-cover" />
        ) : null}
        {item.flags.includes("LIKELY_TO_SELL_OUT") ? (
          <span className="absolute top-3 left-3 rounded-pill bg-yolk px-2.5 py-1 text-xs font-semibold text-yolk-ink">Likely to sell out</span>
        ) : item.flags.includes("SPECIAL_OFFER") ? (
          <span className="absolute top-3 left-3 rounded-pill bg-coral px-2.5 py-1 text-xs font-semibold text-coral-ink">Deal</span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-2 font-sans text-base font-semibold leading-snug tracking-normal group-hover:text-coral">{item.title}</h3>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
          {item.rating ? (
            <span className="flex items-center gap-1 text-ink">
              <Star className="size-3.5 fill-yolk text-yolk" aria-hidden />
              {item.rating.toFixed(1)} <span className="text-muted">({item.reviews.toLocaleString("en")})</span>
            </span>
          ) : null}
          {item.duration ? (
            <span className="flex items-center gap-1">
              <Clock className="size-3.5" aria-hidden />
              {item.duration}
            </span>
          ) : null}
        </div>
        {item.flags.includes("FREE_CANCELLATION") ? <p className="mt-2 text-xs font-medium text-emerald-700">Free cancellation</p> : null}
        <div className="mt-auto pt-3">
          {price ? (
            <p className="text-sm text-muted">
              from {before ? <s className="mr-1">{before}</s> : null}
              <span className="text-lg font-semibold text-ink">{price}</span>
            </p>
          ) : (
            <p className="text-sm text-muted">See prices</p>
          )}
        </div>
        <span className="dz-product-action mt-3">Check availability <ArrowRight className="size-4" aria-hidden="true"/></span>
      </div>
    </Link>
  );
}

function Intro() {
  const ideas = [
    { t: "Airport transfers", b: "Arriving at 2am with 4% battery is a lifestyle. A driver holding your name is a better one.", q: "airport transfer" },
    { t: "Food tours", b: "Eat like a local, with someone who knows which stall will not ruin the next 48 hours.", q: "food tour" },
    { t: "Day trips", b: "See the famous thing two hours away without negotiating with a bus timetable written in poetry.", q: "day trip" },
    { t: "Skip-the-line tickets", b: "Queues are character building. You have enough character.", q: "skip the line tickets" },
    { t: "Adventure stuff", b: "Diving, canyoning, volcano hikes. Fun. Also the reason the insurance exists.", q: "adventure" },
    { t: "Classes", b: "Cooking, surfing, salsa. Leave with a skill, or at least a story about failing at one.", q: "cooking class" },
  ];
  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <h2 className="font-display text-3xl">Not sure what you want? Neither is anyone.</h2>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {ideas.map((i) => (
          <Link key={i.t} to="/experiences" search={{ q: i.q }} className="rounded-card border border-line bg-card p-5 hover:border-ink">
            <h3 className="font-display text-2xl">{i.t}</h3>
            <p className="mt-2 text-sm text-muted">{i.b}</p>
          </Link>
        ))}
      </div>
      <div className="mt-10 rounded-card border border-line bg-card p-6 md:flex md:items-center md:justify-between md:gap-6">
        <p className="max-w-2xl text-muted">
          <span className="font-semibold text-ink">How this works.</span> Pick a place, pick a thing, book it on Viator
          (they take the payment and deal with refunds). Then come back and insure the human doing it, because most
          activities are only fun until the clinic invoice.
        </p>
        <Link to="/compare" search={{ from: "experiences" }} className="mt-4 inline-block shrink-0 rounded-pill bg-coral px-5 py-2.5 text-sm font-semibold text-coral-ink md:mt-0">
          Compare the chaos
        </Link>
      </div>
    </section>
  );
}

