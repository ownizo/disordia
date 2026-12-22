import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { visitorCountry } from "@/lib/geo-client";
import { currentSessionId, currentVisitId, sendTrack } from "@/components/visit-tracker";
import { countryOptions } from "@/lib/countries";
import { INTENTS, type Intent } from "@/lib/intents";
import type { Lang } from "@/lib/i18n";

// Disordia's travel insurance comparator, on the HelloSafe Atlas API (src/routes/api/quote.ts and checkout.ts).
// The form and the offers are drawn by Disordia; choosing an offer opens the HelloSafe checkout for that exact quote in a
// window on the same page (iframe, embed=1), where the traveller enters their details and pays. Nothing is sold here.
// Residence follows the visitor's location (/api/geo). Same component name and props as the old HelloSafe widget.

type Cover = { state: string; value?: number | string | null; franchise?: number | string | null };
type Offer = {
  id: number;
  rank: number;
  insurer: string;
  name: string;
  price: { amount: number; currency: string; is_starting_price?: boolean };
  coverCurrency?: string;
  medical: number;
  cover: Record<string, Cover>;
  documents?: { ipid?: string; terms?: string };
};
type HelloSafeMessage = { type?: string; name?: string; data?: Record<string, unknown> };

const PAGE = 6;
const TEXT = {
  en: {
    residence: "Where you live",
    destinations: "Where you're going",
    addDestination: "Add a country",
    remove: "Remove",
    departure: "Leaving",
    return: "Back (allegedly)",
    ages: "Travellers' ages",
    age: "Age",
    addTraveller: "+ Add a travel buddy",
    intent: "Kind of trip",
    intents: {
      forTourism: "Holiday", schengenArea: "Schengen visa", annual: "Annual multi-trip", studyInternship: "Study or internship",
      whv: "Working holiday", cruise: "Cruise", digitalNomad: "Digital nomad", expat: "Expat", groupTravel: "Group trip",
      humanitarian: "Humanitarian mission", auPair: "Au pair", cancellation: "Cancellation only",
    } as Record<Intent, string>,
    cancellation: "Cover trip cancellation",
    tripCost: "Total prepaid trip cost",
    extreme: "Adventure or extreme sports (we won't judge)",
    submit: "Show me the prices",
    loading: "Asking 40+ insurers nicely…",
    found: "{n} offers for this trip",
    none: "No priced offer for this trip. Try other dates or another trip type.",
    edit: "Change trip",
    sort: "Sort by",
    sortRank: "Recommended",
    sortPrice: "Cheapest first",
    sortMedical: "Most medical cover",
    from: "from",
    total: "total, all travellers",
    cover: { hospitalFeesAbroad: "Medical expenses", rapatriationAssistance: "Repatriation", cancelTrip: "Trip cancellation", suitcaseInsurance: "Baggage", privateRc: "Personal liability" } as Record<string, string>,
    included: "Included", actualCosts: "Actual costs", unlimited: "Unlimited", excess: "excess",
    ipid: "IPID", terms: "Policy wording",
    choose: "Choose this one",
    opening: "Opening…",
    more: "Show more offers",
    errors: {
      residence: "Pick the country you live in.",
      destinations: "Add at least one destination. Even a boring one.",
      start: "Pick a departure date from today onwards.",
      end: "The return date can't be before you leave. Time travel isn't covered.",
      ages: "Add the age of each traveller (up to 10).",
      tripCost: "Add the total trip cost for cancellation cover.",
      trip: "Check the trip details and try again.",
    } as Record<string, string>,
    expired: "These prices went stale. Run the search again for fresh ones.",
    unavailable: "The quote service is having a moment. Try again shortly.",
    checkoutTitle: "Secure checkout with HelloSafe",
    checkoutNote: "Payment and your policy are handled by HelloSafe, the regulated broker.",
    close: "Close",
    newTab: "Open in a new tab",
    credit: "Prices and purchase by",
  },
  es: {
    residence: "Dónde vives",
    destinations: "A dónde vas",
    addDestination: "Añadir un país",
    remove: "Quitar",
    departure: "Salida",
    return: "Vuelta (en teoría)",
    ages: "Edad de los viajeros",
    age: "Edad",
    addTraveller: "+ Añadir compañero de viaje",
    intent: "Tipo de viaje",
    intents: {
      forTourism: "Vacaciones", schengenArea: "Visado Schengen", annual: "Multiviaje anual", studyInternship: "Estudios o prácticas",
      whv: "Working holiday", cruise: "Crucero", digitalNomad: "Nómada digital", expat: "Expatriado",
      groupTravel: "Viaje en grupo", humanitarian: "Misión humanitaria", auPair: "Au pair", cancellation: "Solo cancelación",
    } as Record<Intent, string>,
    cancellation: "Incluir cancelación del viaje",
    tripCost: "Coste total del viaje ya pagado",
    extreme: "Deportes de aventura o extremos (sin juzgar)",
    submit: "Enséñame los precios",
    loading: "Preguntando amablemente a más de 40 aseguradoras…",
    found: "{n} ofertas para este viaje",
    none: "No hay ofertas con precio para este viaje. Prueba otras fechas u otro tipo de viaje.",
    edit: "Cambiar viaje",
    sort: "Ordenar por",
    sortRank: "Recomendadas",
    sortPrice: "Más baratas primero",
    sortMedical: "Más cobertura médica",
    from: "desde",
    total: "total, todos los viajeros",
    cover: { hospitalFeesAbroad: "Gastos médicos", rapatriationAssistance: "Repatriación", cancelTrip: "Cancelación", suitcaseInsurance: "Equipaje", privateRc: "Responsabilidad civil" } as Record<string, string>,
    included: "Incluido", actualCosts: "Gastos reales", unlimited: "Ilimitado", excess: "franquicia",
    ipid: "IPID", terms: "Condiciones",
    choose: "Elegir esta",
    opening: "Abriendo…",
    more: "Ver más ofertas",
    errors: {
      residence: "Elige el país donde vives.",
      destinations: "Añade al menos un destino. Aunque sea aburrido.",
      start: "Elige una fecha de salida a partir de hoy.",
      end: "La vuelta no puede ser antes de la salida. Los viajes en el tiempo no están cubiertos.",
      ages: "Indica la edad de cada viajero (hasta 10).",
      tripCost: "Indica el coste total del viaje para la cobertura de cancelación.",
      trip: "Revisa los datos del viaje e inténtalo de nuevo.",
    } as Record<string, string>,
    expired: "Estos precios han caducado. Vuelve a buscar para verlos actualizados.",
    unavailable: "El servicio de presupuestos está teniendo un momento. Inténtalo de nuevo en breve.",
    checkoutTitle: "Contratación segura con HelloSafe",
    checkoutNote: "El pago y tu póliza los gestiona HelloSafe, corredor de seguros regulado.",
    close: "Cerrar",
    newTab: "Abrir en una pestaña nueva",
    credit: "Precios y contratación por",
  },
  fr: {
    residence: "Où vous vivez",
    destinations: "Où vous allez",
    addDestination: "Ajouter un pays",
    remove: "Retirer",
    departure: "Départ",
    return: "Retour (en théorie)",
    ages: "Âge des voyageurs",
    age: "Âge",
    addTraveller: "+ Ajouter un compagnon de route",
    intent: "Type de voyage",
    intents: {
      forTourism: "Vacances", schengenArea: "Visa Schengen", annual: "Multi-voyages annuel", studyInternship: "Études ou stage",
      whv: "Permis vacances-travail (PVT)", cruise: "Croisière", digitalNomad: "Nomade digital", expat: "Expatriation",
      groupTravel: "Voyage de groupe", humanitarian: "Mission humanitaire", auPair: "Au pair", cancellation: "Annulation seule",
    } as Record<Intent, string>,
    cancellation: "Inclure l'annulation de voyage",
    tripCost: "Prix total du voyage déjà payé",
    extreme: "Sports d'aventure ou extrêmes (sans jugement)",
    submit: "Montrez-moi les prix",
    loading: "On demande poliment à plus de 40 assureurs…",
    found: "{n} offres pour ce voyage",
    none: "Aucune offre tarifée pour ce voyage. Essayez d'autres dates ou un autre type de voyage.",
    edit: "Modifier le voyage",
    sort: "Trier par",
    sortRank: "Recommandées",
    sortPrice: "Moins chères d'abord",
    sortMedical: "Meilleure couverture médicale",
    from: "dès",
    total: "total, tous voyageurs",
    cover: { hospitalFeesAbroad: "Frais médicaux", rapatriationAssistance: "Rapatriement", cancelTrip: "Annulation", suitcaseInsurance: "Bagages", privateRc: "Responsabilité civile" } as Record<string, string>,
    included: "Inclus", actualCosts: "Frais réels", unlimited: "Illimité", excess: "franchise",
    ipid: "IPID", terms: "Conditions générales",
    choose: "Choisir celle-ci",
    opening: "Ouverture…",
    more: "Voir plus d'offres",
    errors: {
      residence: "Choisissez votre pays de résidence.",
      destinations: "Ajoutez au moins une destination. Même ennuyeuse.",
      start: "Choisissez une date de départ à partir d'aujourd'hui.",
      end: "Le retour ne peut pas précéder le départ. Le voyage dans le temps n'est pas couvert.",
      ages: "Indiquez l'âge de chaque voyageur (10 au maximum).",
      tripCost: "Indiquez le prix total du voyage pour la garantie annulation.",
      trip: "Vérifiez les informations du voyage et réessayez.",
    } as Record<string, string>,
    expired: "Ces prix ont expiré. Relancez la recherche pour des offres à jour.",
    unavailable: "Le service de devis fait une pause. Réessayez dans un instant.",
    checkoutTitle: "Souscription sécurisée avec HelloSafe",
    checkoutNote: "Le paiement et votre contrat sont gérés par HelloSafe, courtier en assurance réglementé.",
    close: "Fermer",
    newTab: "Ouvrir dans un nouvel onglet",
    credit: "Prix et souscription par",
  },
} as const;

const TRACKED_EVENTS = new Set(["quote_viewed", "offer_clicked", "sale_confirmed"]);
const INTL: Record<Lang, string> = { en: "en-GB", es: "es-ES", fr: "fr-FR" };
const field = "w-full rounded-card border border-line bg-paper px-3 py-3 text-base";
const label = "mb-1.5 block text-xs font-bold uppercase tracking-wide text-muted";

/** dataLayer, the 5% email box and the backoffice funnel, with the same event names as the old widget. */
function emit(name: string, data: Record<string, unknown>, tripType: Intent) {
  const target = window as Window & { dataLayer?: Record<string, unknown>[] };
  target.dataLayer = target.dataLayer || [];
  target.dataLayer.push({ event: `hellosafe_${name}`, ...data });
  window.dispatchEvent(new CustomEvent("disordia:widget", { detail: name }));
  if (TRACKED_EVENTS.has(name)) {
    sendTrack({ action: "widget-event", event: name, visitId: currentVisitId(), sessionId: currentSessionId(), path: window.location.pathname, url: window.location.href, tripType, data });
  }
}

let activeIntent: Intent = "forTourism";
let messagesBound = false;
function onHelloSafeMessage(event: MessageEvent) {
  if (event.origin !== "https://hellosafe.com") return;
  const msg = event.data as HelloSafeMessage | null;
  if (!msg || msg.type !== "hellosafe:embed:event" || !msg.name) return;
  emit(msg.name, msg.data ?? {}, activeIntent);
  if (msg.name === "sale_confirmed") {
    try {
      sessionStorage.setItem("dz-lead-bought", "1");
      // An email was left earlier in this session: tell the server, so the 24-hour reminder is skipped.
      const leadEmail = sessionStorage.getItem("dz-lead-email");
      if (leadEmail) {
        void fetch("/api/lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: leadEmail, bought: true }), keepalive: true }).catch(() => {});
      }
    } catch {
      /* storage unavailable */
    }
  }
}

/**
 * intent: trip type the comparison opens on (working holiday, digital nomad...).
 * campaign: where the visitor came from (page or guide); sent to HelloSafe in the purchase link's clickRef.
 */
export function WidgetSlot({
  compact = false,
  intent = "forTourism",
  campaign = "site",
  lang = "en",
}: {
  compact?: boolean;
  intent?: Intent;
  campaign?: string;
  lang?: Lang;
}) {
  const t = TEXT[lang];
  const intl = INTL[lang];
  const [countries, setCountries] = useState<{ code: string; name: string }[]>([]);
  const names = useMemo(() => new Map(countries.map((c) => [c.code, c.name])), [countries]);
  const [residence, setResidence] = useState("");
  const residenceTouched = useRef(false);
  const [destinations, setDestinations] = useState<string[]>([]);
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [ages, setAges] = useState<string[]>([""]);
  const [tripIntent, setTripIntent] = useState<Intent>(intent);
  const [cancellation, setCancellation] = useState(intent === "cancellation");
  const [tripCost, setTripCost] = useState("");
  const [extreme, setExtreme] = useState(false);
  const [view, setView] = useState<"form" | "loading" | "results">("form");
  const [error, setError] = useState("");
  const [quote, setQuote] = useState<{ key: string; offers: Offer[]; summary: string; intent: Intent } | null>(null);
  const [sort, setSort] = useState<"rank" | "price" | "medical">("rank");
  const [shown, setShown] = useState(PAGE);
  const [opening, setOpening] = useState<number | null>(null);
  const [checkout, setCheckout] = useState<{ embedUrl: string; url: string } | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);

  useEffect(() => {
    setCountries(countryOptions(intl));
    void visitorCountry().then((country) => {
      if (country && !residenceTouched.current) setResidence(country);
    });
    if (!messagesBound) {
      messagesBound = true;
      window.addEventListener("message", onHelloSafeMessage);
    }
  }, [intl]);
  useEffect(() => {
    setTripIntent(intent);
    if (intent === "cancellation") setCancellation(true);
  }, [intent]);
  // Phone back button closes the checkout window instead of leaving the page.
  const histLen = useRef(0);
  const closeCheckout = () => {
    const len = histLen.current;
    histLen.current = 0;
    setCheckout(null);
    if (len && window.history.state?.dzCheckout && window.history.length === len) window.history.back();
  };
  useEffect(() => {
    if (!checkout) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeCheckout();
    const onPop = () => {
      histLen.current = 0;
      setCheckout(null);
    };
    try {
      window.history.pushState({ ...(window.history.state || {}), dzCheckout: true }, "");
      histLen.current = window.history.length;
    } catch {
      histLen.current = 0;
    }
    document.addEventListener("keydown", onKey);
    window.addEventListener("popstate", onPop);
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("popstate", onPop);
      document.documentElement.style.overflow = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [checkout]);

  const money = (amount: number, currency: string, digits = 2) => {
    try {
      return new Intl.NumberFormat(intl, { style: "currency", currency, maximumFractionDigits: digits, minimumFractionDigits: digits }).format(amount);
    } catch {
      return `${amount} ${currency}`;
    }
  };
  const coverText = (g: Cover, currency?: string) => {
    let v: string;
    if (g.state === "value" && typeof g.value === "number") v = currency ? money(g.value, currency, 0) : g.value.toLocaleString(intl);
    else if (g.state === "value" && g.value) v = String(g.value);
    else if (g.state === "actual_costs") v = t.actualCosts;
    else if (g.state === "unlimited") v = t.unlimited;
    else v = t.included;
    const f = g.franchise;
    if (f !== undefined && f !== null && f !== "" && f !== 0) v += ` (${t.excess} ${typeof f === "number" && currency ? money(f, currency, 0) : f})`;
    return v;
  };
  const sorted = useMemo(() => {
    const s = [...(quote?.offers ?? [])];
    if (sort === "price") s.sort((a, b) => a.price.amount - b.price.amount);
    else if (sort === "medical") s.sort((a, b) => b.medical - a.medical || a.price.amount - b.price.amount);
    else s.sort((a, b) => a.rank - b.rank);
    return s;
  }, [quote, sort]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    const filled = ages.map((a) => a.trim());
    const isCancellation = cancellation || tripIntent === "cancellation";
    if (!residence) return setError(t.errors.residence);
    if (!destinations.length) return setError(t.errors.destinations);
    if (!start || start < today) return setError(t.errors.start);
    if (!end || end < start) return setError(t.errors.end);
    if (!filled.length || filled.some((a) => !/^\d{1,3}$/.test(a) || Number(a) > 120)) return setError(t.errors.ages);
    if (isCancellation && !(Number(tripCost) > 0)) return setError(t.errors.tripCost);
    setView("loading");
    try {
      const res = await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          residence, destinations, start, end, ages: filled.map(Number), intent: tripIntent, cancellation: isCancellation,
          tripCost: isCancellation ? Number(tripCost) : undefined, extreme, lang, campaign: `disordia-${campaign}`,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 400) {
        setView("form");
        return setError(t.errors[data.field] ?? t.errors.trip);
      }
      if (!res.ok) throw new Error(data.error || "unavailable");
      const fmt = new Intl.DateTimeFormat(intl, { day: "numeric", month: "short" });
      const summary = [
        `${names.get(residence) ?? residence} → ${destinations.map((c) => names.get(c) ?? c).join(", ")}`,
        `${fmt.format(new Date(`${start}T12:00:00`))} – ${fmt.format(new Date(`${end}T12:00:00`))}`,
        `${t.ages}: ${filled.join(", ")}`,
      ].join(" · ");
      activeIntent = tripIntent;
      setQuote({ key: data.key, offers: data.offers ?? [], summary, intent: tripIntent });
      setSort("rank");
      setShown(PAGE);
      setView("results");
      requestAnimationFrame(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
      if ((data.offers ?? []).length) emit("quote_viewed", { offers: data.offers.length, residence, destinations: destinations.join(",") }, tripIntent);
    } catch {
      setView("form");
      setError(t.unavailable);
    }
  };

  const choose = async (offer: Offer) => {
    if (!quote) return;
    setOpening(offer.id);
    emit("offer_clicked", { insurer: offer.insurer, value: offer.price.amount, currency: offer.price.currency }, quote.intent);
    try {
      const res = await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key: quote.key, offerId: offer.id }) });
      const data = await res.json().catch(() => ({}));
      if (res.status === 410) {
        setView("form");
        setError(t.expired);
        return;
      }
      if (!res.ok || !data.embedUrl) throw new Error("checkout");
      setCheckout({ embedUrl: data.embedUrl, url: data.url });
    } catch {
      window.alert(t.unavailable);
    } finally {
      setOpening(null);
    }
  };

  const safeUrl = (u?: string) => (u && /^https:\/\//.test(u) ? u : undefined);

  return (
    <>
      <div className={compact ? "" : "dz-widget-card border border-line p-4 sm:p-6"} id="hellosafe-widget" data-embed="disordia">
        {view === "form" ? (
          <form onSubmit={submit} className="grid gap-4" noValidate>
            <div>
              <label className={label} htmlFor="dz-residence">{t.residence}</label>
              <select
                id="dz-residence"
                className={field}
                value={residence}
                onChange={(e) => {
                  residenceTouched.current = true;
                  setResidence(e.target.value);
                }}
              >
                <option value="">—</option>
                {countries.map((c) => (
                  <option key={c.code} value={c.code}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={label} htmlFor="dz-dest">{t.destinations}</label>
              {destinations.length ? (
                <ul className="mb-2 flex flex-wrap gap-2" aria-live="polite">
                  {destinations.map((c) => (
                    <li key={c} className="inline-flex items-center gap-1 rounded-full bg-yolk/30 px-3 py-1 text-sm font-semibold">
                      {names.get(c) ?? c}
                      <button type="button" className="ml-1 opacity-70 hover:opacity-100" aria-label={`${t.remove} ${names.get(c) ?? c}`} onClick={() => setDestinations((d) => d.filter((x) => x !== c))}>
                        ×
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
              <select
                id="dz-dest"
                className={field}
                value=""
                onChange={(e) => {
                  const c = e.target.value;
                  if (c) setDestinations((d) => (d.includes(c) || d.length >= 20 ? d : [...d, c]));
                }}
              >
                <option value="">{t.addDestination}</option>
                {countries.map((c) => (
                  <option key={c.code} value={c.code}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={label} htmlFor="dz-start">{t.departure}</label>
                <input
                  id="dz-start"
                  type="date"
                  className={field}
                  min={today}
                  value={start}
                  onChange={(e) => {
                    setStart(e.target.value);
                    if (end && end < e.target.value) setEnd(e.target.value);
                  }}
                />
              </div>
              <div>
                <label className={label} htmlFor="dz-end">{t.return}</label>
                <input id="dz-end" type="date" className={field} min={start || today} value={end} onChange={(e) => setEnd(e.target.value)} />
              </div>
            </div>
            <fieldset>
              <legend className={label}>{t.ages}</legend>
              <div className="flex flex-wrap items-center gap-2">
                {ages.map((a, i) => (
                  <span key={i} className="inline-flex items-center gap-1">
                    <input
                      type="number"
                      min={0}
                      max={120}
                      inputMode="numeric"
                      placeholder={t.age}
                      aria-label={t.age}
                      className="w-20 rounded-card border border-line bg-paper px-3 py-3 text-center text-base"
                      value={a}
                      onChange={(e) => setAges((list) => list.map((x, j) => (j === i ? e.target.value : x)))}
                    />
                    {i > 0 ? (
                      <button type="button" className="px-1 text-lg opacity-70 hover:opacity-100" aria-label={t.remove} onClick={() => setAges((list) => list.filter((_, j) => j !== i))}>
                        ×
                      </button>
                    ) : null}
                  </span>
                ))}
              </div>
              {ages.length < 10 ? (
                <button type="button" className="mt-2 text-sm font-semibold underline underline-offset-4" onClick={() => setAges((list) => [...list, ""])}>
                  {t.addTraveller}
                </button>
              ) : null}
            </fieldset>
            <div>
              <label className={label} htmlFor="dz-intent">{t.intent}</label>
              <select
                id="dz-intent"
                className={field}
                value={tripIntent}
                onChange={(e) => {
                  const v = e.target.value as Intent;
                  setTripIntent(v);
                  if (v === "cancellation") setCancellation(true);
                }}
              >
                {INTENTS.map((k) => (
                  <option key={k} value={k}>{t.intents[k] ?? k}</option>
                ))}
              </select>
            </div>
            <div className="grid gap-2 text-sm">
              <label className="flex items-center gap-2">
                <input type="checkbox" className="h-4 w-4" checked={cancellation || tripIntent === "cancellation"} onChange={(e) => setCancellation(e.target.checked)} /> {t.cancellation}
              </label>
              {cancellation || tripIntent === "cancellation" ? (
                <div>
                  <label className={label} htmlFor="dz-cost">{t.tripCost}</label>
                  <input id="dz-cost" type="number" min={1} step={1} inputMode="numeric" className={field} value={tripCost} onChange={(e) => setTripCost(e.target.value)} />
                </div>
              ) : null}
              <label className="flex items-center gap-2">
                <input type="checkbox" className="h-4 w-4" checked={extreme} onChange={(e) => setExtreme(e.target.checked)} /> {t.extreme}
              </label>
            </div>
            {error ? (
              <p className="text-sm font-semibold text-coral" role="alert">{error}</p>
            ) : null}
            <button type="submit" className="dz-primary w-full rounded-pill px-6 py-3 text-base" disabled={!countries.length}>
              {t.submit}
            </button>
          </form>
        ) : null}

        {view === "loading" ? (
          <div className="py-10 text-center text-sm font-semibold text-muted" role="status">
            <span className="mx-auto mb-3 block h-8 w-8 animate-spin rounded-full border-[3px] border-line border-t-coral" />
            {t.loading}
          </div>
        ) : null}

        {view === "results" && quote ? (
          <section ref={resultsRef} aria-live="polite">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
              <p className="font-bold">{quote.offers.length ? t.found.replace("{n}", String(quote.offers.length)) : t.none}</p>
              <button type="button" className="text-sm font-semibold underline underline-offset-4" onClick={() => setView("form")}>
                {t.edit}
              </button>
            </div>
            <p className="mb-3 text-sm text-muted">{quote.summary}</p>
            {quote.offers.length ? (
              <div className="mb-4 flex items-center gap-2">
                <label htmlFor="dz-sort" className="text-xs font-bold uppercase tracking-wide text-muted">{t.sort}</label>
                <select id="dz-sort" className="rounded-card border border-line bg-paper px-3 py-2 text-sm" value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}>
                  <option value="rank">{t.sortRank}</option>
                  <option value="price">{t.sortPrice}</option>
                  <option value="medical">{t.sortMedical}</option>
                </select>
              </div>
            ) : null}
            <ol className="grid gap-3">
              {sorted.slice(0, shown).map((o) => (
                <li key={o.id} className="rounded-card border border-line bg-paper p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-bold uppercase tracking-wide text-muted">{o.insurer}</p>
                      <p className="font-bold">{o.name}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-xl font-extrabold">
                        {o.price.is_starting_price ? <span className="text-xs font-semibold text-muted">{t.from} </span> : null}
                        {money(o.price.amount, o.price.currency)}
                      </p>
                      <p className="text-[11px] text-muted">{t.total}</p>
                    </div>
                  </div>
                  {Object.keys(o.cover).length ? (
                    <ul className="mt-3 grid gap-1 text-sm">
                      {Object.entries(o.cover).map(([slug, g]) => (
                        <li key={slug} className="flex justify-between gap-3">
                          <span className="text-muted">{t.cover[slug] ?? slug}</span>
                          <span className="text-right font-semibold">{coverText(g, o.coverCurrency)}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs">
                      {safeUrl(o.documents?.ipid) ? <a href={safeUrl(o.documents?.ipid)} target="_blank" rel="noopener nofollow" className="underline">{t.ipid}</a> : null}
                      {safeUrl(o.documents?.ipid) && safeUrl(o.documents?.terms) ? " · " : null}
                      {safeUrl(o.documents?.terms) ? <a href={safeUrl(o.documents?.terms)} target="_blank" rel="noopener nofollow" className="underline">{t.terms}</a> : null}
                    </p>
                    <button type="button" className="dz-primary rounded-pill px-5 py-2.5 text-sm" disabled={opening === o.id} onClick={() => void choose(o)} data-cta="quote-offer" data-event="click_hellosafe" data-from={campaign}>
                      {opening === o.id ? t.opening : t.choose}
                    </button>
                  </div>
                </li>
              ))}
            </ol>
            {shown < sorted.length ? (
              <button type="button" className="mt-4 w-full rounded-pill border border-line py-3 font-semibold" onClick={() => setShown((n) => n + PAGE)}>
                {t.more}
              </button>
            ) : null}
          </section>
        ) : null}
        <p className="mt-3 text-center text-xs text-muted">
          {t.credit} <a href="https://hellosafe.com/travel-insurance" className="underline" rel="sponsored noopener">HelloSafe</a>
        </p>
      </div>
      <LeadBox lang={lang} />

      {checkout ? (
        <div className="fixed inset-0 z-50 flex items-stretch justify-center bg-ink/60 sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-labelledby="dz-checkout-title">
          <div className="flex h-[100dvh] w-full max-w-5xl flex-col overflow-hidden bg-card text-ink sm:h-[92vh] sm:rounded-card">
            <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
              <div className="min-w-0">
                <p id="dz-checkout-title" className="truncate text-sm font-bold">{t.checkoutTitle}</p>
                <p className="hidden truncate text-xs text-muted sm:block">{t.checkoutNote}</p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <a href={checkout.url} target="_blank" rel="sponsored noopener" className="hidden text-xs font-semibold underline sm:inline">{t.newTab}</a>
                <button type="button" autoFocus className="rounded-pill bg-ink px-4 py-2 text-sm font-semibold text-paper" onClick={closeCheckout}>
                  {t.close}
                </button>
              </div>
            </div>
            <iframe src={checkout.embedUrl} title={t.checkoutTitle} className="w-full flex-1 border-0" allow="payment *; clipboard-write" />
          </div>
        </div>
      ) : null}
    </>
  );
}

const storageGet = (key: string) => {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
};
const storageSet = (key: string, value: string) => {
  try {
    sessionStorage.setItem(key, value);
  } catch {
    /* storage unavailable */
  }
};

/**
 * After a quote, and only if the visitor has not paid: one email field. Sends the comparison link and the
 * DISORDIA5 code (5% off HelloSafe's service fee) straight away, and one reminder 24 hours later. Nothing else.
 */
const LEAD_TEXT = {
  en: {
    title: "Not ready to commit? Have 5% off for the trust issues",
    body: "Leave your email and we\u2019ll send you this comparison and a code for 5% off HelloSafe\u2019s service fee. One reminder tomorrow, then silence. No calls, no newsletter.",
    done: "Sent. Check your inbox for the link and your code.",
    label: "Email address",
    placeholder: "name@email.com",
    button: "Email me my 5% code",
    error: "Enter a valid email address.",
    privacy: "We use your address only to send this comparison and one reminder, then delete it after 30 days.",
    privacyLink: "Privacy policy",
  },
  es: {
    title: "¿Aún no te decides? Toma un 5% de descuento para tus problemas de confianza",
    body: "Déjanos tu email y te enviamos esta comparación y un código del 5% de descuento en la tarifa de servicio de HelloSafe. Un recordatorio mañana y luego silencio. Sin llamadas ni newsletter.",
    done: "Enviado. Revisa tu bandeja de entrada: ahí tienes el enlace y tu código.",
    label: "Correo electrónico",
    placeholder: "nombre@email.com",
    button: "Envíame mi código del 5%",
    error: "Escribe un email válido.",
    privacy: "Usamos tu dirección solo para enviarte esta comparación y un recordatorio, y la borramos a los 30 días.",
    privacyLink: "Política de privacidad",
  },
  fr: {
    title: "Pas encore décidé ? Voici 5 % pour vos problèmes de confiance",
    body: "Laissez votre adresse : on vous envoie le lien et un code de réduction de 5 % sur les frais de service HelloSafe. Un rappel demain, puis silence radio. Aucun appel ni newsletter.",
    done: "Envoyé. Votre boîte mail contient le lien et le code.",
    label: "Adresse e-mail", placeholder: "nom@email.com", button: "Envoyez-moi le code",
    error: "Vérifiez votre adresse e-mail et réessayez.",
    privacy: "Votre adresse sert à envoyer ce lien et un rappel. Elle est supprimée après 30 jours.",
    privacyLink: "Politique de confidentialité",
  },
} as const;

function LeadBox({ lang = "en" }: { lang?: Lang }) {
  const t = LEAD_TEXT[lang];
  const [visible, setVisible] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [email, setEmail] = useState("");

  useEffect(() => {
    const onWidget = (event: Event) => {
      const name = (event as CustomEvent<string>).detail;
      if (name === "sale_confirmed") return setVisible(false);
      if (name !== "quote_viewed" && name !== "offer_clicked") return;
      if (storageGet("dz-lead-bought") || storageGet("dz-lead-sent")) return;
      setVisible(true);
    };
    window.addEventListener("disordia:widget", onWidget);
    return () => window.removeEventListener("disordia:widget", onWidget);
  }, []);

  if (!visible) return null;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return setState("error");
    setState("sending");
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: value, path: window.location.pathname, search: window.location.search }),
      });
      if (!res.ok) throw new Error("lead");
      storageSet("dz-lead-sent", "1");
      storageSet("dz-lead-email", value.toLowerCase());
      setState("done");
    } catch {
      setState("error");
    }
  };

  return (
    <form onSubmit={submit} className="mt-4 rounded-card border border-line bg-card p-5">
      <p className="font-display text-xl">{t.title}</p>
      <p className="mt-1 text-sm leading-relaxed opacity-80">{t.body}</p>
      {state === "done" ? (
        <p className="mt-4 text-sm font-semibold">{t.done}</p>
      ) : (
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <label className="sr-only" htmlFor="lead-email">
            {t.label}
          </label>
          <input
            id="lead-email"
            type="email"
            required
            autoComplete="email"
            maxLength={120}
            placeholder={t.placeholder}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (state === "error") setState("idle");
            }}
            className="min-w-0 flex-1 rounded-full border border-line bg-transparent px-5 py-3 text-sm outline-none"
          />
          <button type="submit" disabled={state === "sending"} className="dz-primary text-sm" data-cta="quote-reminder">
            {t.button}
          </button>
        </div>
      )}
      {state === "error" ? <p className="mt-3 text-sm font-semibold">{t.error}</p> : null}
      <p className="mt-3 text-xs leading-relaxed opacity-60">
        {t.privacy}{" "}
        <a href={lang === "fr" ? "/fr/confidentialite" : "/privacy"} className="underline">
          {t.privacyLink}
        </a>
      </p>
    </form>
  );
}
