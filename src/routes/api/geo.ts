import { createFileRoute } from "@tanstack/react-router";

// Visitor country for the HelloSafe widget (country of residence prefill).
// Netlify adds the geolocation to every request; nothing is stored or logged.
export function countryFromHeaders(headers: Headers): string | null {
  const direct = headers.get("x-country") ?? headers.get("x-vercel-ip-country") ?? headers.get("cf-ipcountry");
  if (direct && /^[A-Za-z]{2}$/.test(direct)) return direct.toUpperCase();
  const nfGeo = headers.get("x-nf-geo");
  if (nfGeo) {
    try {
      const geo = JSON.parse(Buffer.from(nfGeo, "base64").toString("utf8")) as { country?: { code?: string } };
      const code = geo.country?.code;
      if (code && /^[A-Za-z]{2}$/.test(code)) return code.toUpperCase();
    } catch {
      // ignore malformed header
    }
  }
  return null;
}

export const Route = createFileRoute("/api/geo")({
  server: {
    handlers: {
      GET: async ({ request }) =>
        Response.json(
          { country: countryFromHeaders(request.headers) },
          { headers: { "Cache-Control": "private, no-store", Vary: "*" } },
        ),
    },
  },
});
