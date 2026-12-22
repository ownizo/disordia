import { ArrowRight, Bus, Compass, Ticket, Utensils } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { AffiliateNotice } from "@/components/affiliate-notice";
import { placePage } from "@/lib/city-guides";

const T = {
  en: {
    kicker: "Travel experiences · Viator",
    title: "Your next adventure is waiting.",
    body: "Over 300,000 tours, tickets, day trips, food walks and airport transfers in 2,500+ destinations, powered by Viator. Check availability, price and cancellation terms before booking on Viator.",
    cta: "Find & book experiences",
    cats: [
      { icon: Bus, t: "Airport transfers", b: "A driver holding your name beats 4% battery at 2am.", q: "airport transfer" },
      { icon: Utensils, t: "Food tours", b: "Eat like a local, minus the 48-hour consequences.", q: "food tour" },
      { icon: Compass, t: "Day trips", b: "The famous thing two hours away, without the bus poetry.", q: "day trip" },
      { icon: Ticket, t: "Skip-the-line tickets", b: "Queues build character. You have enough.", q: "skip the line tickets" },
    ],
    places: "Popular right now:",
  },
  es: {
    kicker: "Experiencias de viaje · Viator",
    title: "Tu próxima aventura te espera.",
    body: "Más de 300.000 tours, entradas, excursiones, rutas gastronómicas y traslados al aeropuerto en más de 2.500 destinos, con Viator. Comprueba disponibilidad, precio y condiciones de cancelación antes de reservar en Viator.",
    cta: "Buscar y reservar actividades",
    cats: [
      { icon: Bus, t: "Traslados al aeropuerto", b: "Un conductor con tu nombre gana a un 4% de batería a las 2 de la mañana.", q: "airport transfer" },
      { icon: Utensils, t: "Tours gastronómicos", b: "Come como un local, sin las consecuencias de 48 horas.", q: "food tour" },
      { icon: Compass, t: "Excursiones de un día", b: "Lo famoso a dos horas, sin descifrar horarios de autobús.", q: "day trip" },
      { icon: Ticket, t: "Entradas sin colas", b: "Las colas forjan el carácter. Ya tienes bastante.", q: "skip the line tickets" },
    ],
    places: "Lo más buscado:",
  },
  fr: {
    kicker: "Activités de voyage · Viator",
    title: "Votre prochaine aventure vous attend.",
    body: "Plus de 300 000 visites, billets, excursions et transferts en partenariat avec Viator. Vérifiez les conditions d'annulation et d'accessibilité avant de réserver ; Viator gère la réservation et le paiement.",
    cta: "Trouver et réserver des activités", places: "Envies du moment :",
    cats: [
      { icon: Bus, t: "Transferts aéroport", b: "Un chauffeur plutôt que 4 % de batterie à deux heures du matin.", q: "airport transfer" },
      { icon: Utensils, t: "Visites gourmandes", b: "Mangez local, racontez international.", q: "food tour" },
      { icon: Compass, t: "Excursions", b: "Le monument à deux heures, sans le roman des horaires de bus.", q: "day trip" },
      { icon: Ticket, t: "Billets coupe-file", b: "Vous avez déjà assez fait la queue dans votre vie.", q: "skip the line tickets" },
    ],
  },
} as const;

const experiencePath = {en:"/experiences",es:"/es/experiencias",fr:"/fr/activites"} as const;
const PLACES = ["Lisbon", "Barcelona", "Bangkok", "Bali", "Mexico City", "Cusco", "Tokyo", "Marrakech"];

export function ExperiencesTeaser({ lang = "en" }: { lang?: Lang }) {
  const t = T[lang];
  return (
    <section className="mx-auto mt-8 max-w-6xl px-4" aria-labelledby="experiences">
      <AffiliateNotice lang={lang} className="mb-5" />
      <div className="rounded-card bg-ink p-6 text-paper md:p-10">
        <p className="text-xs font-semibold uppercase tracking-wide text-yolk">{t.kicker}</p>
        <h2 id="experiences" className="mt-2 max-w-3xl font-display text-4xl md:text-5xl">
          {t.title}
        </h2>
        <p className="mt-4 max-w-2xl text-lg text-paper/80">{t.body}</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {t.cats.map((c) => (
            <a
              key={c.q}
              href={c.q==="airport transfer"?({en:"/transfers",es:"/es/traslados",fr:"/fr/transferts"}[lang]):experiencePath[lang]+"?q="+encodeURIComponent(c.q)}
              className="group rounded-card border border-paper/25 bg-paper/10 p-5 transition hover:border-yolk"
            >
              <c.icon className="size-6 text-yolk" aria-hidden="true" />
              <h3 className="mt-3 font-display text-2xl">{c.t}</h3>
              <p className="mt-2 text-sm text-paper/90">{c.b}</p><ArrowRight className="mt-4 size-5 text-yolk" aria-hidden="true"/>
            </a>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-paper/60">{t.places}</span>
          {PLACES.map((p) => (
            <a key={p} href={(lang==="en"&&placePage[p])||experiencePath[lang]+"?q="+encodeURIComponent(p)} className="rounded-pill border border-paper/25 px-3 py-1 text-paper/85 hover:border-yolk hover:text-yolk">
              {p}
            </a>
          ))}
        </div>
        <a href={experiencePath[lang]} className="dz-primary mt-8 w-full sm:w-auto" data-cta="experiences-teaser">
          {t.cta} <ArrowRight className="size-4" />
        </a>
      </div>
    </section>
  );
}

