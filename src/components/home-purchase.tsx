import { ArrowRight, Bus, Compass, ShieldCheck } from "lucide-react";
import { useState, type ReactNode } from "react";
import type { Lang } from "@/lib/i18n";
import type { Intent } from "@/lib/intents";

// Homepage-only copy: separate from contractual terms and the HelloSafe widget.
const HOME = {
  "en": {
    "title": "Tours, Activities & Airport Transfers | Disordia",
    "desc": "Find tours, food experiences, adventure activities, tickets and airport transfers worldwide. Book via Viator and compare optional travel insurance with HelloSafe.",
    "eyebrow": "Travel insurance. Minus the drama.",
    "h1": "Compare travel insurance. Make the most of your trip.",
    "intro": "See real prices for your age, residence and dates. Compare cover and buy online via HelloSafe. Save the chaos for the trip.",
    "button": "Compare prices & buy",
    "trust": [
      "Free comparison",
      "See prices before sharing contact details",
      "Online purchase via HelloSafe"
    ],
    "form": "Optional: compare travel insurance",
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
    "title": "Tours, actividades y traslados al aeropuerto | Disordia",
    "desc": "Encuentra experiencias, excursiones, entradas y traslados al aeropuerto. Reserva con Viator y compara seguros de viaje opcionales con HelloSafe.",
    "eyebrow": "Seguro de viaje. El drama es opcional.",
    "h1": "Compara seguros de viaje. Disfruta cada aventura.",
    "intro": "Consulta precios reales según tu edad, residencia y fechas. Compara coberturas y contrata en línea con HelloSafe. Deja el caos para el viaje.",
    "button": "Ver precios y contratar",
    "trust": [
      "Comparación gratuita",
      "Precios antes de dejar tus datos de contacto",
      "Contratación en línea vía HelloSafe"
    ],
    "form": "Opcional: compara seguros de viaje",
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
    "title": "Activités, excursions et transferts aéroport | Disordia",
    "desc": "Trouvez des visites, des excursions, des billets et des transferts aéroport. Réservez via Viator et comparez en option l’assurance voyage avec HelloSafe.",
    "eyebrow": "Assurance voyage. Le chaos reste facultatif.",
    "h1": "Comparez votre assurance voyage. Profitez de l’aventure.",
    "intro": "Découvrez les prix selon votre âge, votre résidence et vos dates. Comparez les garanties et souscrivez en ligne via HelloSafe. Gardez le chaos pour le voyage.",
    "button": "Voir les prix et souscrire",
    "trust": [
      "Comparaison gratuite",
      "Prix avant les coordonnées",
      "Souscription en ligne via HelloSafe"
    ],
    "form": "Facultatif : compare ton assurance voyage",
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
  "en": {
    "h1": "Book experiences worth the trip.",
    "intro": "Street food, bucket-list adventures, spontaneous day trips and a ride from the airport. Make the group chat happen.",
    "to": "/experiences",
    "label": "Destination",
    "placeholder": "e.g. Bangkok, Lisbon, Tokyo",
    "go": "Find experiences",
    "transfer": "Find airport transfers",
    "activity": "Experiences",
    "transport": "Airport transfers",
    "insurance": "Already booked? Compare travel insurance"
  },
  "es": {
    "h1": "Reserva experiencias que merezcan el viaje.",
    "intro": "Comida callejera, aventuras, excursiones improvisadas y un traslado desde el aeropuerto. Que el grupo de WhatsApp se haga realidad.",
    "to": "/es/experiencias",
    "label": "Destino",
    "placeholder": "Ej. Bangkok, Lisboa, Tokio",
    "go": "Buscar experiencias",
    "transfer": "Buscar traslados",
    "activity": "Experiencias",
    "transport": "Traslados al aeropuerto",
    "insurance": "¿Ya tienes plan? Compara seguros de viaje"
  },
  "fr": {
    "h1": "Réserve des expériences qui valent le voyage.",
    "intro": "Street food, aventures à cocher, excursions improvisées et trajet depuis l’aéroport. Transforme enfin le groupe de discussion en voyage.",
    "to": "/fr/activites",
    "label": "Destination",
    "placeholder": "Ex. Bangkok, Lisbonne, Tokyo",
    "go": "Trouver des activités",
    "transfer": "Trouver des transferts",
    "activity": "Activités",
    "transport": "Transferts aéroport",
    "insurance": "Déjà réservé ? Compare ton assurance voyage"
  }
} as const;

export function HomeSalesHero({lang,anchor}:{lang:Lang;anchor:string}) {
  const exp=HERO_EXPERIENCES[lang];
  const [mode,setMode]=useState<"experience"|"transfer">("experience");
  const [destination,setDestination]=useState("");
  return <section className="mx-auto max-w-6xl px-4 pt-4 sm:pt-6">
    <div className="dz-home-hero grid items-center gap-8 p-5 sm:p-8 lg:grid-cols-[1.4fr_1fr] lg:p-10">
      <div>
        <h1 className="max-w-3xl font-display">{exp.h1}</h1>
        <p className="mt-3 max-w-xl text-base text-white/90 sm:text-lg">{exp.intro}</p>
        <a href={`#${anchor}`} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-white underline underline-offset-4" data-cta="home-quote"><ShieldCheck className="size-4" aria-hidden="true"/>{exp.insurance}</a>
      </div>
      <div className="rounded-2xl bg-card p-4 text-ink sm:p-6">
        <div className="mb-4 grid grid-cols-2 gap-2" role="group" aria-label={exp.activity+" / "+exp.transport}>
          <button type="button" aria-pressed={mode==="experience"} onClick={()=>setMode("experience")} className={`rounded-xl border px-3 py-3 text-sm font-semibold ${mode==="experience"?"border-ink bg-ink text-paper":"border-line bg-paper"}`}><Compass className="mx-auto mb-1 size-5" aria-hidden="true"/>{exp.activity}</button>
          <button type="button" aria-pressed={mode==="transfer"} onClick={()=>setMode("transfer")} className={`rounded-xl border px-3 py-3 text-sm font-semibold ${mode==="transfer"?"border-ink bg-ink text-paper":"border-line bg-paper"}`}><Bus className="mx-auto mb-1 size-5" aria-hidden="true"/>{exp.transport}</button>
        </div>
        <form action={exp.to} method="get" className="grid gap-3" role="search" onSubmit={e=>{e.preventDefault();const q=destination.trim();if(q.length>=2)window.location.assign(exp.to+"?q="+encodeURIComponent(mode==="transfer"?"airport transfer "+q:q));}}>
          <label htmlFor="home-experience-search" className="text-sm font-semibold">{exp.label}</label>
          <input id="home-experience-search" name="q" value={destination} onChange={e=>setDestination(e.target.value)} className="min-w-0 rounded-xl border border-line bg-paper px-4 py-3 text-ink" placeholder={exp.placeholder} minLength={2} maxLength={60} required/>
          <button type="submit" className="dz-primary w-full" data-cta={mode==="transfer"?"home-transfer-search":"home-experience-search"}>{mode==="transfer"?exp.transfer:exp.go}<ArrowRight className="size-5" aria-hidden="true"/></button>
        </form>
        <a href={mode==="transfer"?({en:"/transfers",es:"/es/traslados",fr:"/fr/transferts"}[lang]):exp.to} className="mt-4 flex justify-center text-sm font-semibold text-ink underline" data-cta="home-experiences">{lang==="en"?"Browse all ":lang==="es"?"Ver todas las ":"Voir toutes les "}{mode==="transfer"?(lang==="en"?"transfers":lang==="es"?"opciones de traslado":"options de transfert"):exp.activity.toLowerCase()}</a>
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
