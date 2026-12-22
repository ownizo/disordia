import { createFileRoute } from "@tanstack/react-router";
import { canonical, pageGraph } from "@/lib/seo";
import { Shell } from "@/components/shell";

export const Route = createFileRoute("/privacy")({
  head: () => ({ meta: [{ title: "Privacy Policy · Disordia" }, { name: "description", content: "How disordia.com handles personal data, cookies and analytics, in plain language: what we collect, why, how long we keep it and your rights." }], links: [canonical("/privacy")], scripts: [pageGraph("WebPage", "/privacy", "Privacy Policy", "How disordia.com handles personal data, cookies and analytics.")] }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <Shell>
      <article className="mx-auto max-w-3xl px-4 py-12">
        <p className="text-xs font-semibold uppercase tracking-wide text-coral">Privacy</p>
        <h1 className="mt-2 font-display text-5xl">We want less of your life than the airline does.</h1>
        <p className="mt-4 text-sm text-muted">Last updated 22 December 2026. Operated by Ownizo, Unipessoal Lda. (“Disordia”, “we”).</p>
        <div className="mt-8 space-y-4 text-sm leading-relaxed text-ink/90">
          <p>
            This notice covers disordia.com and the pages on it. It is written in plain language on purpose.
            The jokes elsewhere on the site do not shrink your rights.
          </p>
          <h2 className="pt-4 font-display text-2xl">Who we are</h2>
          <p>
            Disordia is a marketing and information site. We do not sell insurance. When you compare or buy a
            policy, that journey is provided by HelloSafe SAS. Their privacy notice applies to information you
            give them — trip details inside their widget, payment data, and the policy itself. We do not sit
            in the middle of that checkout. When you book a tour, ticket or transfer, you do it on Viator, which handles
            your booking and payment details under its own privacy notice.
          </p>
          <h2 className="pt-4 font-display text-2xl">What we collect</h2>
          <p>
            If you only read the site, we collect the usual server and analytics basics: browser type, pages
            viewed, rough location derived from IP, and referring URL. We use that to see which guides are
            useful and to keep the site upright. We do not ask you to open an account.
          </p>
          <p>
            When you ask for insurance prices, we send your trip details (country of residence, destinations, dates,
            ages, trip type and, for cancellation cover, trip cost) to HelloSafe to get live offers. We keep them under a random
            code, without your name or email, for about 6 hours, then delete them. Everything you type at checkout
            goes to HelloSafe, not into a Disordia database.
          </p>
          <p>
            When you look for activities, we send your search, dates and group size to Viator, without your name. The
            links to Viator carry our partner number and the page you came from, so that Viator can credit the booking to us.
          </p>
          <p>
            After you have seen a price, and only if you have not bought, you can leave your email address under
            the comparison. We then send you two emails and no others: straight away, the link back to that
            comparison and a HelloSafe promo code (5% off HelloSafe’s service fee); and 24 hours later, one
            reminder, unless a purchase was seen in your browser. We store the address, the page and a link back
            to it, and delete them after 30 days or as soon as you use the unsubscribe link in either email. No
            newsletter, no marketing, no phone calls. Emails are sent through Resend.
          </p>
          <p>
            If you email us, we keep the thread long enough to answer and to handle any legal gripe. Don’t
            send medical records to a comedy website. Send those to the insurer.
          </p>
          <h2 className="pt-4 font-display text-2xl">Cookies</h2>
          <p>
            Essential cookies remember things the site needs to function. If we add analytics or advertising
            cookies, we will ask where the law says we must, and you can refuse the optional ones without
            losing the guides. Your chosen currency and dismissed notices are kept in
            your own browser. HelloSafe’s checkout and Viator’s website set their own cookies when you use them.
          </p>
          <h2 className="pt-4 font-display text-2xl">Sharing</h2>
          <p>
            We use infrastructure providers to host the site. We share data with HelloSafe when you choose to
            use their comparison and checkout, and with Viator when you search for activities. We do not sell personal information. We disclose it if the law,
            a court, or a regulator requires it.
          </p>
          <h2 className="pt-4 font-display text-2xl">How long, and your rights</h2>
          <p>
            Analytics are kept in aggregated or short-lived form. A quote-reminder address is kept for 30 days at most. Emails are kept while the conversation is
            alive and for a limited period after, unless we need them longer to defend a claim. Depending on
            where you live, you may have rights to access, correct, delete, or restrict your personal data, and
            to complain to a supervisory authority. To exercise a right, write to <a href="mailto:info@disordia.com" className="font-semibold underline">info@disordia.com</a>.
            We may need to confirm you are you, which is ironic and also required.
          </p>
          <h2 className="pt-4 font-display text-2xl">Who is responsible for your data</h2>
          <p>
            Ownizo, Unipessoal Lda., NIPC 517169029, Av. do Atlântico 16, Esc. 5.07, 1990-019 Lisboa, Portugal.
            Email: <a href="mailto:info@disordia.com" className="font-semibold underline">info@disordia.com</a>.
          </p>
          <h2 className="pt-4 font-display text-2xl">Children</h2>
          <p>
            The site talks about family travel. It is not directed at children, and we do not knowingly collect
            their data. Parents: don’t type a child’s medical history into a marketing form.
          </p>
          <h2 className="pt-4 font-display text-2xl">Changes</h2>
          <p>
            If we change this notice, we will update the date. Continued use after that is use of the new
            notice. The tone may stay ridiculous. The commitments above do not.
          </p>
        </div>
      </article>
    </Shell>
  );
}

