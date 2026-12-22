import { createFileRoute } from "@tanstack/react-router";
import { alternates, canonical } from "@/lib/seo";
import { Shell } from "@/components/shell";

export const Route = createFileRoute("/terms")({
  head: () => ({ meta: [{ title: "Terms of Use · Disordia" }, { name: "description", content: "The terms of use of disordia.com, a travel experiences and travel insurance marketing site operated by Ownizo, Unipessoal Lda." }], links: [canonical("/terms"), ...alternates("/terms", undefined, "/fr/conditions-generales")] }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <Shell alternatives={{fr:"/fr/conditions-generales"}}>
      <article className="mx-auto max-w-3xl px-4 py-12">
        <p className="text-xs font-semibold uppercase tracking-wide text-coral">Terms</p>
        <h1 className="mt-2 font-display text-5xl">The rules, before the chaos.</h1>
        <p className="mt-4 text-sm text-muted">Last updated 22 December 2026.</p>
        <div className="mt-8 space-y-4 text-sm leading-relaxed text-ink/90">
          <p>
            These terms govern your use of disordia.com, operated by Ownizo, Unipessoal Lda. (“Disordia”).
            By using the site you agree to them. If you hate them, the door is the logo, and it still works.
          </p>
          <h2 className="pt-4 font-display text-2xl">What this site is</h2>
          <p>
            Disordia is a marketing and information platform. It is not an insurer, not an insurance agent, and
            not an insurance intermediary. Nothing on the site is an offer of insurance from us, a recommendation
            that a specific policy is right for you, or advice about your health, your visa, or your airline.
          </p>
          <p>
            Travel insurance compared or bought through the embedded journey is arranged by HelloSafe SAS, ORIAS
            no. 21008038. The contract is between you and the insurer named in the offer. Claims, complaints
            about a policy, and refunds of premium are for HelloSafe and that insurer. We cannot cancel a policy
            we never issued.
          </p>
          <p>
            Tours, tickets, activities and transfers shown on Disordia come from Viator, a Tripadvisor company, and are run
            by the operator named in each listing. You book and pay on Viator, which handles payment, tickets, changes,
            cancellations and refunds under its own terms. We are not the organiser, the seller or the guide with the flag.
          </p>
          <h2 className="pt-4 font-display text-2xl">Money</h2>
          <p>
            Ownizo takes part in the affiliate programmes of Viator and HelloSafe. If you book an activity on Viator through
            our links, Viator may pay us a commission. It does not increase the price you pay.
          </p>
          <p>
            Comparing on Disordia is free. If you buy, you pay the insurer’s premium via HelloSafe’s checkout.
            Ownizo may receive a commission from HelloSafe for a purchase that starts here. Commission does not
            increase the price versus buying through HelloSafe, and it is not a fee we add at the door.
          </p>
          <h2 className="pt-4 font-display text-2xl">The jokes</h2>
          <p>
            Guides are satire and general commentary. They are not a policy summary you can rely on at a border
            or in a clinic. Covers, exclusions, excesses, age limits, and territorial limits change and are
            defined only in the insurer’s documents. If a punchline and a schedule of benefits disagree, believe
            the schedule. You are responsible for answering application questions accurately, including ages and
            medical history.
          </p>
          <h2 className="pt-4 font-display text-2xl">Acceptable use</h2>
          <p>
            Do not break the site, scrape it in a way that knocks it over, impersonate us, or use the content to
            pretend you are an insurer. You may share links. You may not copy the guides wholesale and call them
            your own brand of chaos.
          </p>
          <h2 className="pt-4 font-display text-2xl">Liability</h2>
          <p>
            The site is provided as available. We work to keep information useful and the widget in one piece.
            We do not guarantee uninterrupted access, a particular premium, or that a policy will respond to a
            claim. To the extent the law allows, Ownizo is not liable for indirect or consequential loss, or for
            acts and omissions of Viator, an activity operator, HelloSafe, an insurer, an airline, a hospital, or your suitcase. Nothing here
            excludes liability that cannot legally be excluded, including for death or personal injury caused by
            negligence, or for fraud.
          </p>
          <h2 className="pt-4 font-display text-2xl">Intellectual property</h2>
          <p>
            The Disordia name, the crooked suitcase mark, and the text on this site belong to Ownizo or its
            licensors. Insurer names and the Viator and HelloSafe names belong to their owners. Mention is for comparison and
            commentary, not a claim that they endorse our sense of humour.
          </p>
          <h2 className="pt-4 font-display text-2xl">Law</h2>
          <p>
            These terms are governed by the laws of Portugal, without depriving you of mandatory consumer
            protections in the country where you live. Courts of Lisbon have jurisdiction, except where consumer
            law gives you a closer forum.
          </p>
          <h2 className="pt-4 font-display text-2xl">Contact</h2>
          <p>
            Ownizo, Unipessoal Lda. — for website matters only, write to <a href="mailto:info@disordia.com" className="font-semibold underline">info@disordia.com</a>. For a policy,
            start with the documents HelloSafe or the insurer sent you. For an activity, start with your Viator booking confirmation.
          </p>
        </div>
      </article>
    </Shell>
  );
}

