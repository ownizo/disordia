import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { WidgetSlot } from "@/components/widget-slot";
import { ExperiencesTeaser } from "@/components/experiences-teaser";
import { FromPrice } from "@/components/compare-nudge";
import { ExperienceHighlights } from "@/components/experience-editorial";
import { HomeSalesHero, HomeQuotePanel, homeSales } from "@/components/home-purchase";
import { alternates, canonical, jsonLd, ORGANIZATION, SITE_URL } from "@/lib/seo";

const faqs = [
  {
    q: "Is Disordia an insurance company?",
    a: "No. We are a comparison site with opinions. Policies are sold by HELLO SAFE SAS, an insurance broker registered in France (ORIAS 21008038), and your contract is with the insurer named on the offer. We just make the line-up less boring.",
  },
  {
    q: "Do I pay more because I came through you?",
    a: "No. You pay the insurer's price, the same as buying on HelloSafe. HelloSafe may pay us a commission when you buy. It does not change your price, and it does not buy anyone a better spot in the list.",
  },
  {
    q: "Who do I call when the trip goes sideways?",
    a: "The assistance number on your policy documents. Not us. We are excellent at sarcasm and useless in an emergency room.",
  },
  {
    q: "Can I compare if I don't live in the US?",
    a: "Yes. The comparison starts with the country we think you are in, and you can change it. HelloSafe quotes travellers from many countries; if yours is not on the list, the form says so before you get emotionally attached.",
  },
  {
    q: "Does travel insurance cover my phone and laptop?",
    a: "Sometimes, up to a limit that is usually smaller than your laptop's ego. Read the single-item limit, the unattended-bag rule and whether work equipment is excluded. Keep the receipts: insurers love receipts more than you love your laptop.",
  },
  {
    q: "I'm a digital nomad. Is normal travel insurance enough?",
    a: "Often not. Many trip policies cap each trip at 30 to 90 days and assume you are going home. Nomad and long-stay policies exist for open-ended travel. Compare them on trip length, renewals from abroad and cover in your home country.",
  },
  {
    q: "Do you sell tours and activities too?",
    a: "Yes. Things to do on Disordia shows over 300,000 tours, tickets, day trips and airport transfers from Viator, a Tripadvisor company. You book and pay on Viator, which handles tickets, changes and refunds. We may earn a commission. Same deal as the insurance: your price does not change.",
  },
  {
    q: "Why all the jokes?",
    a: "Because reading a policy wording sober is a cry for help. The jokes are ours. The limits, excesses and exclusions are whatever the policy says, and the policy always wins.",
  },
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
    links: [canonical("/"), ...alternates("/", "/es", "/fr")],
    scripts: [
      jsonLd({
        "@context": "https://schema.org",
        "@graph": [
          ORGANIZATION,
          { "@type": "WebSite", "@id": `${SITE_URL}/#site`, url: SITE_URL, name: "Disordia", publisher: { "@id": `${SITE_URL}/#org` }, inLanguage: "en" },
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

