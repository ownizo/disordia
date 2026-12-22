import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { WidgetSlot } from "@/components/widget-slot";
import { ExperiencesTeaser } from "@/components/experiences-teaser";
import { HomeCities } from "@/components/city-guide";
import { FromPrice } from "@/components/compare-nudge";
import { ExperienceHighlights } from "@/components/experience-editorial";
import { HomeSalesHero, HomeQuotePanel, homeSales } from "@/components/home-purchase";
import { alternates, canonical, jsonLd, SITE_URL } from "@/lib/seo";

const faqs = [
  {
    "q": "How do I book an experience?",
    "a": "Search your destination or activity, compare prices and details, then select dates and finish booking on Viator. Viator handles payment, tickets, changes and refunds. We may earn a commission."
  },
  {
    "q": "Can I book airport transfers?",
    "a": "Yes. Search your airport or city under Transfers. Check pickup and drop-off, luggage and passenger limits, total price and waiting policy before booking."
  },
  {
    "q": "Is a displayed price the final price?",
    "a": "Prices are starting prices and may vary with dates, group size or options. Verify the total and what is included at checkout."
  },
  {
    "q": "Can I cancel or change my activity?",
    "a": "Cancellation and change terms vary by product. Read the listing and booking confirmation; use Viator for booking support."
  },
  {
    "q": "Does my activity booking include travel insurance?",
    "a": "Do not assume it does. Travel insurance can be compared separately through HelloSafe. Check that the exact activities and travel dates are covered."
  },
  {
    "q": "Is Disordia an insurance company?",
    "a": "No. Disordia is a marketing and information platform. Insurance policies are sold by HelloSafe SAS, a broker registered in France (ORIAS 21008038). The contract is with the insurer named in the offer. We may earn a commission."
  }
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: homeSales("en").title },
      {
        name: "description",
        content:
          homeSales("en").desc,
      },
    ],
    links: [canonical("/"), ...alternates("/", "/es")],
    scripts: [
      jsonLd({
        "@context": "https://schema.org",
        "@graph": [
          { "@type": "WebPage", "@id": `${SITE_URL}/#page`, url: `${SITE_URL}/`, name: homeSales("en").title, description: homeSales("en").desc, inLanguage: "en", isPartOf: { "@id": `${SITE_URL}/#site` }, about: { "@id": `${SITE_URL}/#org` } },
          {
            "@type": "FAQPage",
            mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
          },
        ],
      }),
    ],
  }),
  component: Home,
});

function Home() {



  return (
    <Shell alternate="/es" primaryAction={{href:"/experiences",label:"Find experiences"}}>
      <HomeSalesHero lang="en" anchor="compare"/>
      <HomeCities lang="en" />
      <ExperiencesTeaser />
      <ExperienceHighlights lang="en"/>
      <HomeQuotePanel lang="en" anchor="compare">
        <WidgetSlot campaign="home" />
        <div className="mt-3"><FromPrice /></div>
      </HomeQuotePanel>


      
      <section className="mx-auto mt-16 max-w-3xl px-4" aria-labelledby="faq">
        <h2 id="faq" className="font-display text-3xl">Questions people ask, then regret asking</h2>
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

