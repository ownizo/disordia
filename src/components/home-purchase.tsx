import type { Lang } from "@/lib/i18n";
import type { Intent } from "@/lib/intents";

// Homepage-only copy: separate from contractual terms and the HelloSafe widget.
const HOME = {
  "en": {
    "title": "Compare & Buy Travel Insurance for Any Age | Disordia",
    "desc": "Compare travel insurance quotes for US residents and travellers worldwide. Backpackers, seniors and nomads: check cover and buy online via HelloSafe.",
    "eyebrow": "Travel insurance. Minus the drama.",
    "h1": "Travel insurance for backpackers, seniors and other optimists.",
    "intro": "From the US or wherever you actually live, get a free quote for your real trip. Compare cover, price and the small print, then buy online through HelloSafe. Save the chaos for the trip.",
    "button": "Get my travel insurance quote",
    "trust": [
      "Free comparison",
      "See prices before sharing contact details",
      "Online purchase via HelloSafe"
    ],
    "form": "Get a quote. Before the panic purchase.",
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
    "h1": "Seguro de viaje para mochileros, mayores y otros optimistas.",
    "intro": "Desde España, México o donde realmente vivas, cotiza tu viaje gratis. Compara precios, coberturas y letra pequeña, y contrata en línea con HelloSafe. Deja el caos para el viaje.",
    "button": "Cotizar mi seguro de viaje",
    "trust": [
      "Comparación gratuita",
      "Precios antes de dejar tus datos de contacto",
      "Contratación en línea vía HelloSafe"
    ],
    "form": "Cotiza aquí, antes de la compra de pánico.",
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
    "h1": "Assurance voyage pour backpackers, seniors et autres optimistes.",
    "intro": "Depuis la France ou votre véritable pays de résidence, obtenez un devis gratuit. Comparez prix, garanties et petites lignes, puis souscrivez en ligne via HelloSafe. Gardez le chaos pour le voyage.",
    "button": "Obtenir mon devis voyage",
    "trust": [
      "Comparaison gratuite",
      "Prix avant les coordonnées",
      "Souscription en ligne via HelloSafe"
    ],
    "form": "Votre devis, avant l’achat de panique.",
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
  return <section className="mx-auto mt-10 max-w-6xl px-4" aria-labelledby="purchase-steps">
    <h2 className="font-display text-3xl">{h.quick}</h2>
    <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">{types.map((intent,i)=>{
      const route=lang==="en"?"/compare":lang==="fr"?"/fr/comparer":"/es";
      const href=route+`?intent=${intent}`+(lang==="es"?"#comparar":"");
      return <a key={intent} href={href} className="flex items-center justify-between gap-2 rounded-card border border-line bg-card px-4 py-4 font-semibold hover:border-coral">{h.types[i]} <span aria-hidden="true">→</span></a>;
    })}</div>
    <h2 id="purchase-steps" className="mt-10 font-display text-3xl">{h.stepsTitle}</h2>
    <ol className="mt-5 grid gap-4 md:grid-cols-3">{h.steps.map(([title,body],i)=><li key={title} className="rounded-card bg-yolk/40 p-5"><h3 className="font-display text-2xl">{i+1}. {title}</h3><p className="mt-2 text-sm text-muted">{body}</p></li>)}</ol>
    <a href={`#${anchor}`} className="mt-5 inline-flex rounded-pill bg-coral px-6 py-3.5 font-semibold text-coral-ink">{h.button}</a>
  </section>;
}
