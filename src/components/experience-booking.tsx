import { viatorData } from "@/lib/placement";
import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, ExternalLink, Minus, Plus, Star } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { money, type ExperienceDetail, type OptionPrice, type Review } from "@/lib/experiences";

/* ---------------- Availability: calendar, travellers, exact price per option ---------------- */

const COPY = {
  en: { bands: { ADULT: "Adults", SENIOR: "Seniors", YOUTH: "Youth", CHILD: "Children", INFANT: "Infants", TRAVELER: "Travellers" } as Record<string, string>, week: ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"], locale: "en-GB", title: "Check dates & prices", prev: "Previous month", next: "Next month", noDates: "No dates published here. Check them on Viator.", loadingDates: "Loading dates…", fewer: "Fewer", more: "More", pick: "Pick a date to see the exact price for your group.", asking: "Asking Viator…", error: "Viator did not answer for that date. Try another one, or check on Viator.", options: "Available options", starts: "Starts", flexible: "Flexible time", left: "spots left", none: "Not available", empty: "Nothing left on that date for this group. Try another day.", book: "Check dates & book on Viator", bookFor: (x: string | null) => `Book for ${x} on Viator`, handoff: (d: string, h: string | null) => `On Viator, choose ${d}${h ? ` at ${h}` : ""} and the same travellers. Total includes taxes and fees shown by Viator.`, reviews: "What other travellers survived", total: "reviews on Viator and Tripadvisor", traveller: "Traveller", machine: "machine-translated", loading: "Loading…", moreReviews: "More reviews" },
  es: { bands: { ADULT: "Adultos", SENIOR: "Mayores", YOUTH: "Jóvenes", CHILD: "Niños", INFANT: "Bebés", TRAVELER: "Viajeros" } as Record<string, string>, week: ["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"], locale: "es", title: "Fechas y precios", prev: "Mes anterior", next: "Mes siguiente", noDates: "Aquí no hay fechas publicadas. Míralas en Viator.", loadingDates: "Cargando fechas…", fewer: "Menos", more: "Más", pick: "Elige una fecha para ver el precio exacto de tu grupo.", asking: "Preguntando a Viator…", error: "Viator no responde para esa fecha. Prueba otra o míralo en Viator.", options: "Opciones disponibles", starts: "Empieza a las", flexible: "Horario flexible", left: "plazas libres", none: "No disponible", empty: "No queda nada ese día para este grupo. Prueba otra fecha.", book: "Ver fechas y reservar en Viator", bookFor: (x: string | null) => `Reservar por ${x} en Viator`, handoff: (d: string, h: string | null) => `En Viator, elige el ${d}${h ? ` a las ${h}` : ""} y los mismos viajeros. El total incluye los impuestos y tasas que indica Viator.`, reviews: "A lo que sobrevivieron otros viajeros", total: "opiniones en Viator y Tripadvisor", traveller: "Viajero", machine: "traducción automática", loading: "Cargando…", moreReviews: "Más opiniones" },
} as const;
const iso = (y: number, m: number, d: number) => `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

export function BookingPanel({ p, currency, from, lang = "en" }: { p: ExperienceDetail; currency: string; from?: string; lang?: Lang }) {
  const t = COPY[lang];
  const ORDER = ["ADULT", "TRAVELER", "SENIOR", "YOUTH", "CHILD", "INFANT"];
  const bands = (p.ageBands.length ? [...p.ageBands] : [{ band: "ADULT", startAge: null, endAge: null, min: 1, max: 15 }]).sort(
    (x, y) => ORDER.indexOf(x.band) - ORDER.indexOf(y.band),
  );
  const [dates, setDates] = useState<Set<string> | null>(null);
  const [date, setDate] = useState<string | null>(null);
  const [pax, setPax] = useState<Record<string, number>>(() =>
    Object.fromEntries(bands.map((b, i) => [b.band, i === 0 ? Math.max(b.min || 1, Math.min(2, b.max || 2)) : 0])),
  );
  const [result, setResult] = useState<{ currency: string; items: OptionPrice[] } | null>(null);
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");
  const [picked, setPicked] = useState<string | null>(null);
  const first = new Date();
  const [month, setMonth] = useState({ y: first.getFullYear(), m: first.getMonth() });

  useEffect(() => {
    let live = true;
    fetch(`/api/experiences/availability?code=${encodeURIComponent(p.code)}`)
      .then((r) => (r.ok ? r.json() : { dates: [] }))
      .then((d: { dates?: string[] }) => {
        if (!live) return;
        const set = new Set(d.dates ?? []);
        setDates(set);
        const firstDate = [...set][0];
        if (firstDate) setMonth({ y: Number(firstDate.slice(0, 4)), m: Number(firstDate.slice(5, 7)) - 1 });
      })
      .catch(() => live && setDates(new Set()));
    return () => {
      live = false;
    };
  }, [p.code]);

  const paxKey = Object.entries(pax)
    .filter(([, n]) => n > 0)
    .map(([b, n]) => `${b}:${n}`)
    .join(",");

  useEffect(() => {
    if (!date || !paxKey) return;
    const ctrl = new AbortController();
    setState("loading");
    setPicked(null);
    fetch(`/api/experiences/availability?code=${encodeURIComponent(p.code)}&date=${date}&pax=${paxKey}&cur=${currency}`, { signal: ctrl.signal })
      .then(async (r) => {
        if (!r.ok) throw new Error(String(r.status));
        setResult((await r.json()) as { currency: string; items: OptionPrice[] });
        setState("idle");
      })
      .catch((e: unknown) => {
        if ((e as Error).name !== "AbortError") setState("error");
      });
    return () => ctrl.abort();
  }, [date, paxKey, currency, p.code]);

  const optionTitle = useMemo(() => Object.fromEntries(p.options.map((o) => [o.code, o.title])), [p.options]);
  const total = Object.values(pax).reduce((a, b) => a + b, 0);
  const cells = useMemo(() => {
    const start = new Date(month.y, month.m, 1);
    const offset = (start.getDay() + 6) % 7;
    const days = new Date(month.y, month.m + 1, 0).getDate();
    return [...Array.from({ length: offset }, () => null), ...Array.from({ length: days }, (_, i) => i + 1)];
  }, [month]);
  const monthName = new Date(month.y, month.m, 1).toLocaleDateString(t.locale, { month: "long", year: "numeric" });
  const shift = (n: number) => setMonth(({ y, m }) => ({ y: m + n < 0 ? y - 1 : m + n > 11 ? y + 1 : y, m: (m + n + 12) % 12 }));
  const chosen = result?.items.find((i) => `${i.optionCode}|${i.startTime}` === picked);

  return (
    <div className="dz-quote-panel p-5">
      <h2 className="font-display text-xl">{t.title}</h2>

      <div className="mt-3">
        <div className="flex items-center justify-between">
          <button type="button" aria-label={t.prev} onClick={() => shift(-1)} className="grid size-8 place-items-center rounded-full hover:bg-paper">
            <ChevronLeft className="size-4" />
          </button>
          <span className="text-sm font-semibold">{monthName}</span>
          <button type="button" aria-label={t.next} onClick={() => shift(1)} className="grid size-8 place-items-center rounded-full hover:bg-paper">
            <ChevronRight className="size-4" />
          </button>
        </div>
        <div className="mt-2 grid grid-cols-7 gap-1 text-center text-xs">
          {t.week.map((w) => (
            <span key={w} className="py-1 text-muted">
              {w}
            </span>
          ))}
          {cells.map((d, i) => {
            if (d == null) return <span key={`e${i}`} />;
            const day = iso(month.y, month.m, d);
            const open = dates?.has(day);
            return (
              <button
                key={day}
                type="button"
                disabled={!open}
                onClick={() => setDate(day)}
                className={`aspect-square rounded-lg text-sm ${day === date ? "bg-ink font-semibold text-paper" : open ? "bg-paper font-medium hover:bg-yolk/40" : "text-muted/40"}`}
              >
                {d}
              </button>
            );
          })}
        </div>
        {dates && dates.size === 0 ? <p className="mt-2 text-xs text-muted">{t.noDates}</p> : null}
        {!dates ? <p className="mt-2 text-xs text-muted">{t.loadingDates}</p> : null}
      </div>

      <div className="mt-4 space-y-2 border-t border-line pt-4">
        {bands.map((b) => (
          <div key={b.band} className="flex items-center justify-between gap-3 text-sm">
            <span>
              {t.bands[b.band] ?? b.band}
              {b.startAge != null && b.endAge != null && b.band !== "TRAVELER" ? <span className="text-muted"> ({b.startAge}–{b.endAge})</span> : null}
            </span>
            <span className="flex items-center gap-2">
              <button
                type="button"
                aria-label={`${t.fewer} ${t.bands[b.band] ?? b.band}`}
                disabled={(pax[b.band] ?? 0) <= 0 || total <= 1}
                onClick={() => setPax((x) => ({ ...x, [b.band]: Math.max(0, (x[b.band] ?? 0) - 1) }))}
                className="grid size-8 place-items-center rounded-full border border-line disabled:opacity-30"
              >
                <Minus className="size-3.5" />
              </button>
              <span className="w-5 text-center font-semibold">{pax[b.band] ?? 0}</span>
              <button
                type="button"
                aria-label={`${t.more} ${t.bands[b.band] ?? b.band}`}
                disabled={(pax[b.band] ?? 0) >= (b.max || 15)}
                onClick={() => setPax((x) => ({ ...x, [b.band]: (x[b.band] ?? 0) + 1 }))}
                className="grid size-8 place-items-center rounded-full border border-line disabled:opacity-30"
              >
                <Plus className="size-3.5" />
              </button>
            </span>
          </div>
        ))}
      </div>

      <div className="mt-4 border-t border-line pt-4">
        {!date ? (
          <p className="text-sm text-muted">{t.pick}</p>
        ) : state === "loading" ? (
          <p className="text-sm text-muted">{t.asking}</p>
        ) : state === "error" ? (
          <p className="text-sm text-muted">{t.error}</p>
        ) : result && result.items.length ? (
          <ul className="max-h-80 space-y-2 overflow-y-auto overscroll-contain pr-1" aria-label={t.options}>
            {result.items.map((it) => {
              const key = `${it.optionCode}|${it.startTime}`;
              return (
                <li key={key}>
                  <button
                    type="button"
                    disabled={!it.available}
                    onClick={() => setPicked(key)}
                    className={`w-full rounded-xl border p-3 text-left text-sm ${picked === key ? "border-ink bg-paper" : "border-line"} disabled:opacity-50`}
                  >
                    <span className="flex items-start justify-between gap-3">
                      <span>
                        <span className="block font-semibold">{optionTitle[it.optionCode] || p.title}</span>
                        <span className="text-xs text-muted">
                          {it.startTime ? `${t.starts} ${it.startTime}` : t.flexible}
                          {it.available && it.remaining != null && it.remaining <= 10 ? ` · ${it.remaining} ${t.left}` : ""}
                          {!it.available ? ` · ${t.none}` : ""}
                        </span>
                      </span>
                      {it.total != null ? (
                        <span className="shrink-0 text-right">
                          {it.totalBefore && it.totalBefore > it.total ? <s className="block text-xs text-muted">{money(it.totalBefore, result.currency, lang)}</s> : null}
                          <span className="font-semibold">{money(it.total, result.currency, lang)}</span>
                        </span>
                      ) : null}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-sm text-muted">{t.empty}</p>
        )}
      </div>

      {p.url ? (
        <a
          href={p.url}
          target="_blank"
          rel="sponsored noopener"
          className="dz-primary mt-5 w-full" data-cta="viator-book" data-event="click_viator_link" {...viatorData(from, p.url)}
        >
          {chosen ? t.bookFor(money(chosen.total, result!.currency, lang)) : t.book} <ExternalLink className="size-4" aria-hidden />
        </a>
      ) : null}
      {chosen && date ? (
        <p className="mt-2 text-xs text-muted">
          {t.handoff(new Date(`${date}T12:00:00`).toLocaleDateString(t.locale, { day: "numeric", month: "long" }), chosen.startTime)}
        </p>
      ) : null}
    </div>
  );
}

/* ---------------- Traveller reviews and photos (loaded in the browser only) ---------------- */

export function ReviewsSection({ code, rating, lang = "en" }: { code: string; rating: number | null; lang?: Lang }) {
  const t = COPY[lang];
  const [data, setData] = useState<{ total: number; counts: Record<string, number>; reviews: Review[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  const load = (start: number) => {
    setLoading(true);
    fetch(`/api/experiences/reviews?code=${encodeURIComponent(code)}&start=${start}&lang=${lang}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: { total: number; counts: Record<string, number>; reviews: Review[] }) =>
        setData((prev) => (prev && start > 1 ? { ...d, reviews: [...prev.reviews, ...d.reviews] } : d)),
      )
      .catch(() => setFailed(true))
      .finally(() => setLoading(false));
  };
  useEffect(() => {
    setData(null);
    setFailed(false);
    load(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, lang]);

  if (failed && !data) return null;
  if (!data) return <div className="mt-10 h-40 animate-pulse rounded-card bg-line/60" />;
  if (!data.reviews.length) return null;
  const photos = data.reviews.flatMap((r) => r.photos).slice(0, 10);
  const totalCount = Object.values(data.counts).reduce((a, b) => a + b, 0) || data.total;

  return (
    <section className="mt-10" data-nosnippet>
      <h2 className="font-display text-2xl">{t.reviews}</h2>
      <div className="mt-4 grid gap-6 sm:grid-cols-[12rem_1fr]">
        <div>
          <p className="font-display text-5xl">{rating?.toLocaleString(lang, { minimumFractionDigits: 1 }) ?? "–"}</p>
          <p className="text-sm text-muted">{data.total.toLocaleString(lang)} {t.total}</p>
          <div className="mt-3 space-y-1">
            {[5, 4, 3, 2, 1].map((n) => (
              <div key={n} className="flex items-center gap-2 text-xs">
                <span className="w-3">{n}</span>
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-line">
                  <span className="block h-full bg-yolk" style={{ width: `${totalCount ? ((data.counts[String(n)] ?? 0) / totalCount) * 100 : 0}%` }} />
                </span>
              </div>
            ))}
          </div>
        </div>
        {photos.length ? (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {photos.map((src) => (
              <img key={src} src={src} alt="" loading="lazy" className="h-28 w-36 shrink-0 rounded-xl object-cover" />
            ))}
          </div>
        ) : null}
      </div>
      <ul className="mt-6 space-y-4">
        {data.reviews.map((r, i) => (
          <li key={`${r.author}-${r.date}-${i}`} className="rounded-card border border-line bg-card p-4">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="flex">
                {Array.from({ length: 5 }, (_, k) => (
                  <Star key={k} className={`size-3.5 ${k < r.rating ? "fill-yolk text-yolk" : "text-line"}`} aria-hidden />
                ))}
              </span>
              <span className="font-semibold">{r.author || t.traveller}</span>
              <span className="text-xs text-muted">
                {r.date} · {r.provider === "TRIPADVISOR" ? "Tripadvisor" : "Viator"}
                {r.translated ? ` · ${t.machine}` : ""}
              </span>
            </div>
            {r.title ? <p className="mt-2 font-semibold">{r.title}</p> : null}
            <p className="mt-1 text-sm text-ink/85">{r.text}</p>
            {r.photos.length ? (
              <div className="mt-3 flex gap-2">
                {r.photos.slice(0, 4).map((src) => (
                  <img key={src} src={src} alt="" loading="lazy" className="size-16 rounded-lg object-cover" />
                ))}
              </div>
            ) : null}
          </li>
        ))}
      </ul>
      {data.reviews.length < data.total ? (
        <button
          type="button"
          disabled={loading}
          onClick={() => load(data.reviews.length + 1)}
          className="mt-4 rounded-pill border border-line bg-card px-5 py-2 text-sm font-semibold disabled:opacity-50"
        >
          {loading ? t.loading : t.moreReviews}
        </button>
      ) : null}
    </section>
  );
}
