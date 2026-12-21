import { createFileRoute } from "@tanstack/react-router";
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
    q: "¿Disordia es una aseguradora?",
    a: "No. Somos un comparador con opiniones. Las pólizas las vende HELLO SAFE SAS, corredor de seguros registrado en Francia (ORIAS 21008038), y tu contrato es con la aseguradora que aparece en la oferta. Nosotros solo hacemos la lista menos aburrida.",
  },
  {
    q: "¿Pago más por venir a través de vosotros?",
    a: "No. Pagas el precio de la aseguradora, el mismo que en HelloSafe. HelloSafe puede pagarnos una comisión cuando compras. No cambia tu precio ni compra a nadie un mejor puesto en la lista.",
  },
  {
    q: "¿Puedo comparar si vivo en México, Argentina, Colombia o España?",
    a: "Sí. El comparador empieza con el país en el que creemos que estás y puedes cambiarlo. HelloSafe cotiza para viajeros de muchos países; si el tuyo no está en la lista, el formulario te lo dice antes de que te encariñes.",
  },
  {
    q: "Necesito visado Schengen. ¿Me sirve?",
    a: "Si la póliza cubre al menos 30.000 € de gastos médicos y repatriación, en todo el espacio Schengen y para todas las fechas del viaje, sí. Revisa el certificado antes de la cita del consulado. Tenemos una guía para eso.",
  },
  {
    q: "¿A quién llamo cuando el viaje se tuerce?",
    a: "Al número de asistencia de tu póliza. A nosotros no. Somos excelentes en sarcasmo e inútiles en urgencias.",
  },
  {
    q: "¿También vendéis tours y actividades?",
    a: "Sí. En “Qué hacer” mostramos más de 300.000 tours, entradas, excursiones y traslados al aeropuerto de Viator, una empresa de Tripadvisor. Reservas y pagas en Viator, que gestiona las entradas, los cambios y los reembolsos. Podemos cobrar una comisión. Igual que con el seguro: tu precio no cambia.",
  },
  {
    q: "¿Por qué tantos chistes?",
    a: "Porque leer un condicionado sobrio es un grito de auxilio. Los chistes son nuestros. Los límites, franquicias y exclusiones son lo que diga la póliza, y la póliza siempre gana.",
  },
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
    links: [canonical("/es"), ...alternates("/", "/es", "/fr")],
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

