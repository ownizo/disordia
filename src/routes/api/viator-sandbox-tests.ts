import { createFileRoute } from "@tanstack/react-router";
import { env } from "@/lib/env.server";

// Temporary diagnostic: 10 calls against the Viator SANDBOX with VIATOR_SANDBOX_API_KEY (never shown).
// Sandbox only: no live booking is made from here. Guarded by a one-off token.
const TOKEN = "4zlI-6WJCnKkD5oKL9nU_tzk";
const BASE = "https://api.sandbox.viator.com/partner";
type Result = { n: number; name: string; method: string; path: string; status: number; ms: number; ok: boolean; summary: unknown };

async function run(url: URL): Promise<Response> {
    const token = TOKEN;
    const out = (body: unknown, status = 200) =>
        new Response(JSON.stringify(body, null, 2), {
            status,
            headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' }
        });
    if (!token || url.searchParams.get('t') !== token) return out({ error: 'forbidden' }, 403);
    const rawKey = env('VIATOR_SANDBOX_API_KEY');
    const key = rawKey?.trim().replace(/^['"]|['"]$/g, '');
    if (!key) return out({ error: 'VIATOR_SANDBOX_API_KEY not available to functions' }, 503);

    const results: Result[] = [];
    async function call(n: number, name: string, method: 'GET' | 'POST', path: string, body?: unknown, summarize?: (j: any) => unknown) {
        const t0 = Date.now();
        let status = 0;
        let j: any = null;
        let text = '';
        try {
            const res = await fetch(`${BASE}${path}`, {
                method,
                headers: {
                    'exp-api-key': key!,
                    Accept: 'application/json;version=2.0',
                    'Accept-Language': 'en-GB',
                    ...(body ? { 'Content-Type': 'application/json' } : {})
                },
                body: body ? JSON.stringify(body) : undefined,
                signal: AbortSignal.timeout(120_000)
            });
            status = res.status;
            text = await res.text();
            try {
                j = JSON.parse(text);
            } catch {
                j = null;
            }
        } catch (e) {
            text = String(e);
        }
        const ok = status >= 200 && status < 300;
        let summary: unknown;
        try {
            summary = ok && summarize ? summarize(j) : j ?? text.slice(0, 400);
        } catch (e) {
            summary = `summary failed: ${String(e)}`;
        }
        results.push({ n, name, method, path, status, ms: Date.now() - t0, ok, summary });
        return ok ? j : null;
    }

    // 1. Destinations
    const dest = await call(1, 'Destinations', 'GET', '/destinations', undefined, (j) => ({ destinations: j?.destinations?.length ?? j?.totalCount }));
    const lisbon = dest?.destinations?.find((d: any) => d.name === 'Lisbon')?.destinationId ?? 538;

    // 2. Product search
    const search = await call(2, 'Product search', 'POST', '/products/search', { filtering: { destination: String(lisbon) }, currency: 'EUR', pagination: { start: 1, count: 10 } }, (j) => ({
        totalCount: j?.totalCount,
        first: j?.products?.slice(0, 3).map((p: any) => `${p.productCode} · ${p.title}`)
    }));
    const codes: string[] = (search?.products ?? []).map((p: any) => p.productCode);

    // 3–5. Product, schedules, availability check: find a product with a bookable slot
    let code = codes[0] ?? '5383GOURMET';
    let slot: { option?: string; time?: string; date: string; paxMix: { ageBand: string; numberOfTravelers: number }[] } | null = null;
    let product: any = null;
    for (const c of [code, ...codes.slice(1, 4)]) {
        product = await fetch(`${BASE}/products/${c}`, { headers: { 'exp-api-key': key, Accept: 'application/json;version=2.0', 'Accept-Language': 'en-GB' } })
            .then((r) => (r.ok ? r.json() : null))
            .catch(() => null);
        if (product) {
            code = c;
            break;
        }
    }
    await call(3, 'Product details', 'GET', `/products/${code}`, undefined, (j) => ({
        productCode: j?.productCode,
        title: j?.title,
        status: j?.status,
        ageBands: j?.pricingInfo?.ageBands?.map((a: any) => `${a.ageBand} ${a.startAge}-${a.endAge}`),
        options: j?.productOptions?.length ?? 0,
        bookingConfirmation: j?.bookingConfirmationSettings?.confirmationType
    }));
    const band = (product?.pricingInfo?.ageBands ?? []).find((a: any) => a.ageBand === 'ADULT' || a.ageBand === 'TRAVELER')?.ageBand ?? 'ADULT';
    const paxMix = [{ ageBand: band, numberOfTravelers: 2 }];

    await call(4, 'Availability schedules', 'GET', `/availability/schedules/${code}`, undefined, (j) => ({
        currency: j?.currency,
        fromPrice: j?.summary?.fromPrice,
        items: j?.bookableItems?.length
    }));

    const day = new Date(Date.now() + 21 * 86400_000).toISOString().slice(0, 10);
    const check = await call(5, 'Availability check (2 travellers, +21 days)', 'POST', '/availability/check', { productCode: code, travelDate: day, currency: 'EUR', paxMix }, (j) => ({
        currency: j?.currency,
        items: j?.bookableItems?.slice(0, 4).map((b: any) => ({ option: b.productOptionCode, start: b.startTime, available: b.available, total: b.totalPrice?.price?.recommendedRetailPrice }))
    }));
    const free = check?.bookableItems?.find((b: any) => b.available);
    if (free) slot = { option: free.productOptionCode, time: free.startTime, date: day, paxMix };

    // 6. Reviews
    await call(6, 'Reviews', 'POST', '/reviews/product', { productCode: code, provider: 'ALL', count: 3, start: 1, showMachineTranslated: true, reviewsForNonPrimaryLocale: true, ratings: [1, 2, 3, 4, 5], sortBy: 'MOST_RECENT' }, (j) => ({
        totalReviews: j?.totalReviewsSummary?.totalReviews,
        returned: j?.reviews?.length
    }));

    // 7. Exchange rates
    await call(7, 'Exchange rates', 'POST', '/exchange-rates', { sourceCurrencies: ['EUR'], targetCurrencies: ['USD', 'GBP'] }, (j) => j?.rates?.map((r: any) => `${r.sourceCurrency}->${r.targetCurrency} ${r.rate}`));

    // 8. Booking questions (needed at checkout)
    await call(8, 'Booking questions', 'GET', '/products/booking-questions', undefined, (j) => ({ questions: j?.bookingQuestions?.length }));

    // 9. Cancellation reasons (booking endpoint family)
    await call(9, 'Cancel reasons (booking access)', 'GET', '/bookings/cancel-reasons', undefined, (j) => ({ reasons: j?.reasons?.map((r: any) => r.cancellationReasonCode) }));

    // 10. Cart hold (Full + Booking access only), Viator payment form
    const ref = `VY-SBX-${Date.now().toString(36)}`;
    await call(
        10,
        'Cart hold (Full + Booking access only)',
        'POST',
        '/bookings/cart/hold',
        {
            currency: 'EUR',
            partnerCartRef: `${ref}-C`,
            items: [
                {
                    partnerBookingRef: `${ref}-1`,
                    productCode: code,
                    ...(slot?.option ? { productOptionCode: slot.option } : {}),
                    ...(slot?.time ? { startTime: slot.time } : {}),
                    travelDate: slot?.date ?? day,
                    paxMix
                }
            ],
            paymentDataSubmissionMode: 'VIATOR_FORM',
            hostingUrl: 'https://voyelis.com'
        },
        (j) => ({
            cartRef: j?.cartRef,
            totalHoldPrice: j?.totalHeldPrice ?? j?.totalPrice,
            items: j?.items?.map((i: any) => ({ status: i.status, availabilityHold: i.bookingHoldInfo?.availability?.status, pricingHold: i.bookingHoldInfo?.pricing?.status })),
            paymentSessionToken: j?.paymentSessionToken ? 'received' : 'missing'
        })
    );

    const passed = results.filter((r) => r.ok).length;
    const keyShape = { length: rawKey?.length, trimmedLength: key?.length, looksLikeUuid: /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(key ?? ''), sameAsProductionKey: key === env('VIATOR_API_KEY')?.trim(), last4: key?.slice(-4) };
    return out({ environment: 'sandbox', keyShape, ranAt: new Date().toISOString(), product: code, passed, total: results.length, results });
}

export const Route = createFileRoute("/api/viator-sandbox-tests")({
  server: { handlers: { GET: async ({ request }) => run(new URL(request.url)) } },
});
