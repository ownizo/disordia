import { ArrowRight, Check, Compass, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import type { Lang } from "@/lib/i18n";
import type { Intent } from "@/lib/intents";

// Homepage-only copy: separate from contractual terms and the HelloSafe widget.
const HOME = {
  "en": {
    "title": "Compare & Buy Travel Insurance for Any Age | Disordia",
    "desc": "Compare travel insurance quotes for US residents and travellers worldwide. Backpackers, seniors and nomads: check cover and buy online via HelloSafe.",
    "eyebrow": "Travel insurance. Minus the drama.",
    "h1": "Compare travel insurance. Make the most of your trip.",
    "intro": "See real prices for your age, residence and dates. Compare cover and buy online via HelloSafe. Save the chaos for the trip.",
    "button": "Compare prices & buy",
    "trust": [
      "Free comparison",
      "See prices before sharing contact details",
      "Online purchase via HelloSafe"
    ],
    "form": "Find the right cover for your trip",
    "instructions": "Enter your actual residence, destinations, travel dates and ages. Compare available offers, check the policy documents and buy through HelloSafe when ready.",
    "stepsTitle": "Three steps to insured chaos",
    "steps": [
      [
        "Price your trip",
        "Enter the actual trip details. Your passport knows your age, even if your dating profile doesn’t."
      ],
      [
        "Compare the boring bits",
        "Check medical cover, excess, cancellation and exclusions alongside the price."
      ],
      [
        "Choose and buy online",
        "Read the policy documents and finish checkout through HelloSafe. The insurer issues the policy."
      ]
    ],
    "quick": "What kind of chaos are you planning?",
    "types": [
      "Single trip",
      "Annual multi-trip",
      "Cruise",
      "Digital nomad"
    ],
    "senior": "Get a quote for my age",
    "guide": "Explore senior travel guides →",
    "close": "Ready to go? Get your quote before the trip turns into a claims form."
  },
  "es": {
    "title": "Compara y contrata seguros de viaje | Disordia",
    "desc": "Cotiza seguros de viaje para mochileros, viajeros mayores y nómadas. Compara precios y coberturas para tu residencia y contrata en línea con HelloSafe.",
    "eyebrow": "Seguro de viaje. El drama es opcional.",
    "h1": "Compara seguros de viaje. Disfruta cada aventura.",
    "intro": "Consulta precios reales según tu edad, residencia y fechas. Compara coberturas y contrata en línea con HelloSafe. Deja el caos para el viaje.",
    "button": "Ver precios y contratar",
    "trust": [
      "Comparación gratuita",
      "Precios antes de dejar tus datos de contacto",
      "Contratación en línea vía HelloSafe"
    ],
    "form": "Encuentra la cobertura para tu viaje",
    "instructions": "Indica tu residencia real, los destinos, las fechas y las edades. Compara las ofertas disponibles, revisa las condiciones y contrata con HelloSafe cuando estés listo.",
    "stepsTitle": "Tres pasos para un caos asegurado",
    "steps": [
      [
        "Cotiza tu viaje",
        "Indica tus datos reales de viaje. El pasaporte sabe tu edad, aunque tu perfil de citas no."
      ],
      [
        "Compara la letra pequeña",
        "Revisa gastos médicos, franquicia, cancelación y exclusiones junto con el precio."
      ],
      [
        "Elige y contrata en línea",
        "Consulta la documentación y completa la compra con HelloSafe. La póliza la emite la aseguradora."
      ]
    ],
    "quick": "¿Qué tipo de caos estás planeando?",
    "types": [
      "Un solo viaje",
      "Multiviaje anual",
      "Crucero",
      "Nómadas digitales"
    ],
    "senior": "Cotizar según mi edad",
    "guide": "Guías para viajar sin edad →",
    "close": "¿Listo para salir? Cotiza antes de que el grupo de WhatsApp se vuelva un parte de siniestro."
  },
  "fr": {
    "title": "Comparez et souscrivez une assurance voyage | Disordia",
    "desc": "Devis d’assurance voyage gratuit pour backpackers, seniors et nomades. Comparez les garanties selon votre âge et votre résidence, puis souscrivez via HelloSafe.",
    "eyebrow": "Assurance voyage. Le chaos reste facultatif.",
    "h1": "Comparez votre assurance voyage. Profitez de l’aventure.",
    "intro": "Découvrez les prix selon votre âge, votre résidence et vos dates. Comparez les garanties et souscrivez en ligne via HelloSafe. Gardez le chaos pour le voyage.",
    "button": "Voir les prix et souscrire",
    "trust": [
      "Comparaison gratuite",
      "Prix avant les coordonnées",
      "Souscription en ligne via HelloSafe"
    ],
    "form": "Trouvez la couverture pour votre voyage",
    "instructions": "Indiquez votre résidence réelle, les destinations, les dates et les âges. Comparez les offres, lisez les documents contractuels et souscrivez via HelloSafe quand vous êtes prêt.",
    "stepsTitle": "Trois étapes avant le départ",
    "steps": [
      [
        "Chiffrez votre voyage",
        "Saisissez vos vraies informations. Le passeport connaît votre âge, même si votre profil de rencontre l’ignore."
      ],
      [
        "Comparez les petites lignes",
        "Vérifiez les frais médicaux, la franchise, l’annulation et les exclusions en plus du prix."
      ],
      [
        "Choisissez et souscrivez en ligne",
        "Consultez les documents puis finalisez l’achat via HelloSafe. L’assureur émet le contrat."
      ]
    ],
    "quick": "Quel genre de chaos préparez-vous ?",
    "types": [
      "Voyage unique",
      "Multi-voyages annuel",
      "Croisière",
      "Nomades numériques"
    ],
    "senior": "Obtenir un devis selon mon âge",
    "guide": "Guides pour voyager sans âge →",
    "close": "Prêt à partir ? Comparez avant que le groupe de discussion ne devienne un dossier de sinistre."
  }
};
export const homeSales = (lang: Lang) => HOME[lang];
const types: Intent[] = ["forTourism", "annual", "cruise", "digitalNomad"];
export function HomePurchaseSteps({lang,anchor}:{lang:Lang;anchor:string}) {
  const h=homeSales(lang);
  return <section className="mx-auto mt-10 max-w-6xl px-4 pb-8" aria-labelledby="purchase-steps">
    <h2 className="font-display text-3xl">{h.quick}</h2>
    <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">{types.map((intent,i)=>{
      const route=lang==="en"?"/compare":lang==="fr"?"/fr/comparer":"/es";
      const href=route+`?intent=${intent}`+(lang==="es"?"#comparar":"");
      return <a key={intent} href={href} className="flex items-center justify-between gap-2 rounded-card border border-line bg-card px-4 py-4 font-semibold hover:border-coral">{h.types[i]} <span aria-hidden="true">→</span></a>;
    })}</div>
    <h2 id="purchase-steps" className="mt-10 font-display text-3xl">{h.stepsTitle}</h2>
    <ol className="mt-5 grid gap-4 md:grid-cols-3">{h.steps.map(([title,body],i)=><li key={title} className="rounded-card border border-line bg-card p-5"><h3 className="font-display text-2xl">{i+1}. {title}</h3><p className="mt-2 text-sm text-muted">{body}</p></li>)}</ol>
    <a href={`#${anchor}`} className="mt-5 inline-flex rounded-pill bg-coral px-6 py-3.5 font-semibold text-coral-ink">{h.button}</a>
  </section>;
}

const HERO_EXPERIENCES = {
  en: { title: "Make the trip unforgettable.", text: "Tours, tickets, day trips & transfers. Find live offers and book with Viator.", button: "Find & book experiences", to: "/experiences", label: "Destination or activity", placeholder: "e.g. Tokyo, food tour", go: "Find experiences" },
  es: { title: "Que el viaje sea inolvidable.", text: "Tours, entradas, excursiones y traslados. Consulta ofertas y reserva con Viator.", button: "Buscar y reservar actividades", to: "/experiences", label: "Destino o actividad", placeholder: "Ej. Tokio, tour gastronómico", go: "Buscar actividades" },
  fr: { title: "Rendez le voyage inoubliable.", text: "Visites, billets, excursions et transferts. Découvrez les offres et réservez avec Viator.", button: "Trouver et réserver des activités", to: "/fr/activites", label: "Destination ou activité", placeholder: "Ex. Tokyo, visite gourmande", go: "Rechercher" },
} as const;

export function HomeSalesHero({lang,anchor}:{lang:Lang;anchor:string}) {
  const h=homeSales(lang), exp=HERO_EXPERIENCES[lang];
  return <section className="mx-auto max-w-6xl px-4 pt-4 sm:pt-6">
    <div className="dz-home-hero grid items-center gap-6 p-5 sm:p-8 lg:grid-cols-[1.65fr_1fr] lg:gap-10 lg:p-10">
      <div>
        <p className="flex items-center gap-2 text-sm font-bold text-yolk"><ShieldCheck className="size-5 shrink-0" aria-hidden="true"/>{h.eyebrow}</p>
        <h1 className="mt-3 max-w-3xl font-display">{h.h1}</h1>
        <p className="mt-3 max-w-xl text-base text-white/90 sm:text-lg">{h.intro}</p>
        <a href={`#${anchor}`} className="dz-primary mt-5 w-full sm:w-auto" data-cta="home-quote">{h.button}<ArrowRight className="size-5 shrink-0" aria-hidden="true"/></a>
        <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm text-white/90">{h.trust.map(item=><li key={item} className="flex items-start gap-1.5"><Check className="mt-0.5 size-4 shrink-0 text-yolk" aria-hidden="true"/>{item}</li>)}</ul>
      </div>
      <div className="rounded-2xl border border-white/25 bg-white/10 p-4 sm:p-6">
        <div className="flex items-center gap-2"><Compass className="size-6 shrink-0 text-yolk" aria-hidden="true"/><h2 className="font-display text-xl sm:text-2xl">{exp.title}</h2></div>
        <p className="mt-2 text-sm text-white/85">{exp.text}</p>
        <form action={exp.to} method="get" className="mt-4 hidden gap-2 lg:grid" role="search">
          <label htmlFor="home-experience-search" className="text-sm font-semibold">{exp.label}</label>
          <input id="home-experience-search" name="q" className="min-w-0 rounded-xl bg-white px-4 py-3 text-ink" placeholder={exp.placeholder} minLength={2} maxLength={80} required/>
          <button type="submit" className="dz-secondary" data-cta="home-experience-search">{exp.go}<ArrowRight className="size-4" aria-hidden="true"/></button>
        </form>
        <a href={exp.to} className="dz-secondary mt-3 lg:mt-4 lg:border-transparent lg:underline lg:underline-offset-4" data-cta="home-experiences">{exp.button}<ArrowRight className="size-4 shrink-0" aria-hidden="true"/></a>
      </div>
    </div>
  </section>;
}

export function HomeQuotePanel({lang,anchor,children}:{lang:Lang;anchor:string;children:ReactNode}) {
  const h=homeSales(lang);
  return <section id={anchor} className="mx-auto mt-4 max-w-6xl scroll-mt-24 px-4" aria-labelledby="home-quote-title">
    <div className="dz-quote-panel p-4 sm:p-6">
      <h2 id="home-quote-title" className="font-display text-2xl sm:text-3xl">{h.form}</h2>
      <p className="mb-4 mt-2 max-w-3xl text-sm text-muted sm:text-base">{h.instructions}</p>
      {children}
    </div>
  </section>;
}
