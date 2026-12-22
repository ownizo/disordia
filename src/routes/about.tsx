import { createFileRoute, Link } from "@tanstack/react-router";
import { alternates, canonical, pageGraph } from "@/lib/seo";
import { Shell } from "@/components/shell";

export const Route = createFileRoute("/about")({
  head: () => ({ meta: [{ title: "About Disordia: Experiences, Transfers & Insurance" }, { name: "description", content: "Disordia is a travel experiences and optional insurance marketing platform run by Ownizo. HelloSafe SAS (ORIAS 21008038) sells the policies." }], links: [canonical("/about"), ...alternates("/about", undefined, "/fr/a-propos")], scripts: [pageGraph("AboutPage", "/about", "About Disordia", "Disordia is a travel experiences and optional insurance marketing platform run by Ownizo. HelloSafe SAS sells the policies.")] }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <Shell alternatives={{fr:"/fr/a-propos"}}>
      <article className="mx-auto max-w-3xl px-4 py-12">
        <p className="text-xs font-semibold uppercase tracking-wide text-coral">The small print, said out loud</p>
        <h1 className="mt-2 font-display text-5xl">Experiences worth leaving the group chat for.</h1>
        <div className="mt-6 space-y-4 text-base text-ink/90">
          <p>
            Disordia is a digital marketing and information platform for independent travel, run by Ownizo, Unipessoal Lda. We help friends, solo travellers, backpackers and young adults find tours, food experiences, day trips and airport transfers. Search the Viator catalogue and book directly on Viator, which handles payment, tickets, changes and refunds. Travel insurance comparison via HelloSafe is an optional additional service.
          </p>
          <p>
            We are not an insurance company. We are not an insurance intermediary. We do not bind policies, hold
            your premium, or handle claims. If something goes wrong on the trip, you call the assistance number
            on the documents the insurer sent you — not a website named after disorder.
          </p>
          <p>
            The policies shown are sold by HelloSafe SAS, an insurance broker registered in France with ORIAS
            no. 21008038. Purchase, payment, and their customer service happen on the HelloSafe journey. Your
            contract is with the insurer named in the offer.
          </p>
          <p>
            Ownizo takes part in the affiliate programmes of Viator (experiences and activities) and HelloSafe (travel
            insurance). We may be paid a commission by Viator when you book an activity through our links, and by HelloSafe when a policy is bought via Disordia. That payment does
            not change the price you pay versus booking with them directly, and it does not buy a sponsored slot
            at the top of the list. Sort by price or by cover. The insurance panel is HelloSafe’s, the activity catalogue is Viator’s.
          </p>
          <p>
            The humour is a tone, not a disclaimer you can wave in a claims department. Benefits, exclusions,
            excesses, and territorial limits are whatever the policy schedule says on the day you buy. If a joke
            and a clause disagree, the clause wins, which is frankly rude and also the law.
          </p>
          <p>
            Editorial review is the responsibility of{" "}
            <Link to="/authors/hugo-goncalves" className="font-semibold underline">Hugo Gonçalves</Link>, who spent
            more than twenty years in tourism before moving into insurance. His role here is editorial. How offers
            are sourced and sorted, and how individual guide review is recorded, is on our{" "}
            <Link to="/methodology" className="font-semibold underline">methodology page</Link>.
          </p>
          <p>
            Questions about a policy you already bought go to HelloSafe or the insurer. Questions about this
            website go to <a href="mailto:info@disordia.com" className="font-semibold underline">info@disordia.com</a>.
            Ownizo, Unipessoal Lda., NIPC 517169029, Av. do Atlântico 16, Esc. 5.07, 1990-019 Lisboa, Portugal.
          </p>
        </div>
        <Link to="/experiences" className="mt-8 inline-flex rounded-pill bg-coral px-5 py-3 text-sm font-semibold text-coral-ink">
          Find things to do
        </Link>
      </article>
    </Shell>
  );
}

