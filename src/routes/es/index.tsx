import { createFileRoute } from "@tanstack/react-router";
import { CityGuideLinks } from "@/components/city-guide";
import { Shell } from "@/components/shell";
import { WidgetSlot } from "@/components/widget-slot";
import { ExperiencesTeaser } from "@/components/experiences-teaser";
import { FromPrice } from "@/components/compare-nudge";
import { ExperienceHighlights } from "@/components/experience-editorial";
import { HomeSalesHero, HomeQuotePanel, homeSales } from "@/components/home-purchase";
import { isIntent, type Intent } from "@/lib/intents";
import { alternates, canonical, jsonLd, ORGANIZATION, SITE_URL } from "@/lib/seo";

const faqs = [
  {
    "q": "¿Cómo reservo una experiencia?",
    "a": "Busca destino o actividad, compara precios y detalles, elige fechas y finaliza la reserva con Viator. Viator gestiona pagos, entradas, cambios y reembolsos. Podemos recibir una comisión."
  },
  {
    "q": "¿Puedo reservar traslados al aeropuerto?",
    "a": "Sí. Busca aeropuerto o ciudad en Traslados. Comprueba dirección, equipaje, plazas, coste total y espera antes de reservar."
  },
  {
    "q": "¿Es definitivo el precio mostrado?",
    "a": "Son precios desde y pueden cambiar según fechas, grupo u opciones. Confirma el total y los incluidos en el pago."
  },
  {
    "q": "¿Puedo cancelar o cambiar la actividad?",
    "a": "Depende del producto. Lee las condiciones y la confirmación; para gestiones de tu reserva contacta con Viator."
  },
  {
    "q": "¿El seguro está incluido?",
    "a": "No lo des por hecho. Puedes comparar un seguro por separado con HelloSafe. Revisa que cubra las actividades y fechas concretas."
  },
  {
    "q": "¿Disordia es una aseguradora?",
    "a": "No. Es una plataforma de marketing e información. HelloSafe SAS, corredor inscrito en Francia (ORIAS 21008038), comercializa las pólizas. El contrato es con la aseguradora indicada. Podemos percibir una comisión."
  }
];

export const Route = createFileRoute("/es/")({
  validateSearch: (search: Record<string, unknown>): { intent?: Intent } => ({ intent: isIntent(search.intent) ? search.intent : undefined }),
  head: () => ({
    meta: [
      { title: homeSales("es").title },
      {
        name: "description",
        content:
          homeSales("es").desc,
      },
    ],
    links: [canonical("/es"), ...alternates("/", "/es")],
    scripts: [
      jsonLd({
        "@context": "https://schema.org",
        "@graph": [
          ORGANIZATION,
          { "@type": "WebPage", "@id": `${SITE_URL}/es#page`, url: `${SITE_URL}/es`, name: "Disordia en español", inLanguage: "es", isPartOf: { "@id": `${SITE_URL}/#site` } },
          {
            "@type": "FAQPage",
            inLanguage: "es",
            mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
          },
        ],
      }),
    ],
  }),
  component: HomeEs,
});

function HomeEs() {


  const { intent } = Route.useSearch();

  return (
    <Shell lang="es" alternate="/" primaryAction={{href:"/es/experiencias",label:"Buscar experiencias"}}>
      <HomeSalesHero lang="es" anchor="comparar"/>
      <ExperiencesTeaser lang="es" />
      <CityGuideLinks lang="es" className="mx-auto mt-10 max-w-6xl px-4" />
      <ExperienceHighlights lang="es"/>
      <HomeQuotePanel lang="es" anchor="comparar">
        <WidgetSlot lang="es" intent={intent ?? "forTourism"} campaign="es-home" />
        <div className="mt-3"><FromPrice lang="es"/></div>
      </HomeQuotePanel>


      
      <section className="mx-auto mt-16 max-w-3xl px-4" aria-labelledby="faq">
        <h2 id="faq" className="font-display text-3xl">Preguntas que la gente hace y luego se arrepiente</h2>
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

    </Shell>
  );
}

