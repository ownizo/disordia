import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Ban, Luggage, Stethoscope } from "lucide-react";
import { Shell } from "@/components/shell";
import { WidgetSlot } from "@/components/widget-slot";
import { ExperiencesTeaser } from "@/components/experiences-teaser";
import { FromPrice } from "@/components/compare-nudge";
import { postsEs } from "@/lib/posts-es";
import { useFromAmount } from "@/lib/from-price";
import { alternates, canonical, jsonLd, ORGANIZATION, SITE_URL } from "@/lib/seo";
import { regionLabel, topicLabel } from "@/lib/i18n";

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
    a: "Más o menos. En “Qué hacer” mostramos más de 300.000 tours, entradas, excursiones y traslados al aeropuerto de Viator, una empresa de Tripadvisor. Reservas y pagas en Viator, que gestiona las entradas, los cambios y los reembolsos. Podemos cobrar una comisión. Igual que con el seguro: tu precio no cambia.",
  },
  {
    q: "¿Por qué tantos chistes?",
    a: "Porque leer un condicionado sobrio es un grito de auxilio. Los chistes son nuestros. Los límites, franquicias y exclusiones son lo que diga la póliza, y la póliza siempre gana.",
  },
];

export const Route = createFileRoute("/es/")({
  head: () => ({
    meta: [
      { title: "Seguro de viaje para mochileros comparado + qué hacer · Disordia" },
      {
        name: "description",
        content:
          "Compara seguros de viaje para mochileros de todas las edades, viajeros sénior, solos y nómadas digitales entre más de 40 aseguradoras, y reserva tours, entradas y traslados en todo el mundo. Con los chistes incluidos.",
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

const tribes = [
  { slug: "seguro-de-viaje-mochileros-mayores-60", who: "Mochileros 60+", line: "Tu pasaporte no se ha jubilado. Comprueba las edades admitidas." },
  { slug: "seguro-de-viaje-mochileros", who: "Mochileros", line: "Tu mochila es tu personalidad. Tu límite médico no debería ser una vibra." },
  { slug: "seguro-de-viaje-para-viajar-solo", who: "Viajeros solos", line: "Nadie va a darte la mano. Ni a vigilarte la mochila." },
  { slug: "seguro-nomada-digital-vs-seguro-de-viaje", who: "Nómadas digitales", line: "Tu oficina es una cafetería. Tu póliza se rinde a los 90 días." },
  { slug: "seguro-de-viaje-schengen", who: "Rumbo a Europa", line: "30.000 € de cobertura y un funcionario que sí lee el certificado." },
  { slug: "seguro-de-viaje-festivales", who: "Gente de festival", line: "La tienda de campaña no es un riesgo cubierto. El cubo tampoco." },
  { slug: "eclipse-2027-seguro-de-viaje", who: "Eclipse 2027", line: "Seis minutos de oscuridad y una factura de hotel que dura todo el año." },
];

const promises = [
  { title: "Más de 40 aseguradoras de HelloSafe, una cola que avanza", body: "Todas las pólizas del marketplace de HelloSafe para tu viaje, en una lista. Ordena por precio o por cobertura. Nadie reclina el asiento sobre tu cara." },
  { title: "Sin recargo. Ni uno disimulado.", body: "Pagas el precio de la aseguradora, igual que comprando directamente en HelloSafe. HelloSafe puede pagarnos una comisión. Tu precio no se mueve." },
  { title: "Las columnas aburridas, leídas en voz alta", body: "Límite médico, franquicia, cancelación y equipaje. Los cuatro números que deciden si tu viaje acaba en anécdota o en factura." },
  { title: "Nadie te va a llamar. Nunca.", body: "Sin comerciales, sin 'solo quería saber qué tal' a la hora de cenar, sin pedirte el email antes de ver un precio." },
];

const disasters = [
  { icon: Ban, kicker: "Cancelación", title: "El vuelo se convirtió en una sugerencia", body: "La cobertura se fija en el porqué, no en tus sentimientos. Que la suma cubra lo que ya pagaste por el apartamento con lámpara de araña." },
  { icon: Luggage, kicker: "Equipaje", title: "Tu maleta se tomó un año sabático", body: "El retraso paga la ropa interior. La pérdida total paga un tope. Ninguno paga el reloj que facturaste porque el compartimento parecía lleno." },
  { icon: Stethoscope, kicker: "Hospitales", title: "Azulejos bonitos, factura grosera", body: "El límite médico es el producto. La evacuación es la secuela. La franquicia es la entrada. Lee los tres antes de los fideos." },
];

function HomeEs() {
  const latest = postsEs.slice(0, 6);
  const fromAmount = useFromAmount("es");

  return (
    <Shell lang="es" alternate="/">
      <section className="mx-auto grid max-w-6xl items-end gap-8 px-4 py-12 md:grid-cols-12 md:py-16">
        <div className="md:col-span-7">
          <p className="inline-flex rounded-pill bg-yolk px-3 py-1 text-xs font-semibold uppercase tracking-wide text-yolk-ink">
            No somos una aseguradora. Peor: somos sinceros.
          </p>
          <h1 className="mt-4 font-display text-5xl text-ink md:text-6xl">
            Seguro de viaje y planes para mochileros, nómadas y otros optimistas.
          </h1>
          <p className="mt-4 max-w-xl text-lg text-muted">
            Para gente con una mochila, demasiadas pestañas abiertas y un itinerario que dice “ya veremos”. Disordia pone
            las pólizas en fila como lo haría un amigo, en voz alta y antes de que acabes descalzo en el control de
            seguridad, y luego te encuentra los tours, las entradas y los traslados para llenar los días. Somos una
            plataforma de marketing: la póliza la vende un corredor regulado y la diversión, Viator.
          </p>
          <div className="mt-3 max-w-xl">
            <FromPrice lang="es" />
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="#comparar" className="rounded-pill bg-coral px-5 py-3 text-sm font-semibold text-coral-ink">
              Comparar el caos
            </a>
            <Link to="/experiences" className="rounded-pill bg-ink px-5 py-3 text-sm font-semibold text-paper">
              Buscar qué hacer
            </Link>
            <Link to="/es/blog" className="rounded-pill border border-line bg-card px-5 py-3 text-sm font-semibold">
              Leer los desastres
            </Link>
          </div>
        </div>
        <div className="md:col-span-5">
          <div className="rotate-1 rounded-card border border-ink bg-ink p-5 text-paper shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-yolk">Tu tarjeta de embarque de hoy</p>
            <p className="mt-3 font-display text-3xl">Desde {fromAmount}, si nadie se tuerce nada.</p>
            <ul className="mt-4 space-y-2 text-sm text-paper/80">
              <li>Comparar es gratis. Sin incienso.</li>
              <li>Mismo precio que comprando al corredor.</li>
              <li>La comisión nunca compra un ranking más bonito.</li>
            </ul>
            <Link to="/experiences" className="mt-5 flex items-center justify-between gap-3 border-t border-paper/15 pt-4 text-sm">
              <span>
                <span className="block text-xs font-semibold uppercase tracking-wide text-yolk">Y la parte divertida</span>
                Más de 300.000 tours, entradas y traslados
              </span>
              <ArrowRight className="size-4 shrink-0 text-yolk" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl scroll-mt-20 px-4" id="comparar">
        <h2 className="mb-4 font-display text-3xl">Empieza aquí, antes de la compra de pánico</h2>
        <WidgetSlot lang="es" campaign="es-home" />
      </section>

      <ExperiencesTeaser lang="es" />
      <section className="mx-auto mt-12 max-w-6xl px-4"><div className="rounded-card border border-line bg-card p-6 md:p-8"><h2 className="font-display text-3xl">La mochila no tiene fecha de caducidad</h2><p className="mt-2 max-w-2xl text-muted">Explora guías, cruceros y seguros para viajeros de 60, 70, 80 años y más.</p><a href="/es/viajar-sin-edad" className="mt-4 inline-block rounded-pill bg-coral px-5 py-3 font-semibold text-coral-ink">Viajar sin edad →</a></div></section>

      <section className="mx-auto mt-16 max-w-6xl px-4" aria-labelledby="why">
        <div className="rounded-card border border-ink bg-card p-6 md:p-10">
          <p className="text-xs font-semibold uppercase tracking-wide text-coral">El discurso, sin voz de anuncio</p>
          <h2 id="why" className="mt-2 max-w-3xl font-display text-4xl md:text-5xl">
            Leemos la letra pequeña en voz alta para que tú puedas leer la carta del restaurante.
          </h2>
          <ul className="mt-8 grid gap-4 md:grid-cols-2">
            {promises.map((item, i) => (
              <li key={item.title} className="flex gap-4 rounded-card bg-paper p-5">
                <span className="font-display text-3xl leading-none text-coral" aria-hidden="true">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-display text-2xl">{item.title}</h3>
                  <p className="mt-2 text-sm text-muted">{item.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto mt-16 max-w-6xl px-4" aria-labelledby="tribes">
        <h2 id="tribes" className="font-display text-3xl">Elige tu sabor de caos</h2>
        <p className="mt-2 max-w-2xl text-muted">Viajes distintos, formas distintas de acabar en una clínica extranjera. Empieza por la tuya.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tribes.map((t) => (
            <Link
              key={t.slug}
              to="/es/blog/$slug"
              params={{ slug: t.slug }}
              className="group rounded-card border border-line bg-card p-5 transition hover:-rotate-1 hover:border-ink"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-coral">{t.who}</p>
              <h3 className="mt-2 font-display text-2xl">{t.line}</h3>
              <p className="mt-3 inline-flex items-center gap-1 text-sm font-semibold">
                Leer las notas de supervivencia <ArrowRight className="size-4 transition group-hover:translate-x-1" />
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-16 max-w-6xl px-4">
        <h2 className="font-display text-3xl">Tres maneras en que un viaje presenta una queja</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {disasters.map((item) => (
            <article key={item.title} className="rounded-card border border-line bg-card p-5">
              <item.icon className="size-6 text-coral" aria-hidden="true" />
              <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-coral">{item.kicker}</p>
              <h3 className="mt-1 font-display text-2xl">{item.title}</h3>
              <p className="mt-2 text-sm text-muted">{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-16 max-w-6xl px-4">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-3xl">Guías que la gente busca de verdad, escritas por alguien que ha sufrido</h2>
          <Link to="/es/blog" className="hidden items-center gap-1 text-sm font-semibold md:inline-flex">
            Todas las guías <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {latest.map((post) => (
            <Link
              key={post.slug}
              to="/es/blog/$slug"
              params={{ slug: post.slug }}
              className="flex flex-col rounded-card border border-line bg-card p-5 hover:border-ink"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-coral">
                {regionLabel(post.region, "es")} · {topicLabel(post.topic, "es")}
              </p>
              <h3 className="mt-2 font-display text-2xl">{post.title}</h3>
              <p className="mt-2 flex-1 text-sm text-muted">{post.dek}</p>
              <p className="mt-4 text-xs text-muted">{post.minutes} min de sarcasmo</p>
            </Link>
          ))}
        </div>
      </section>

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

      <section className="mx-auto mt-16 max-w-6xl px-4">
        <div className="rounded-card bg-coral px-6 py-10 text-coral-ink md:px-10">
          <h2 className="max-w-xl font-display text-4xl">Compara antes de que el grupo de WhatsApp se convierta en un parte de siniestro. Y luego, a disfrutar.</h2>
          <p className="mt-3 max-w-lg text-sm text-coral-ink/90">
            Gratis, sin compromiso y sin prometer que la aerolínea se porte bien. La póliza la emite la aseguradora y
            HelloSafe gestiona el pago. Los tours, entradas y traslados se reservan en Viator.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="#comparar" className="inline-flex rounded-pill bg-ink px-5 py-3 text-sm font-semibold text-paper">
              Abrir el comparador
            </a>
            <Link to="/experiences" className="inline-flex rounded-pill bg-paper px-5 py-3 text-sm font-semibold text-ink">
              Buscar qué hacer
            </Link>
          </div>
        </div>
      </section>
    </Shell>
  );
}

