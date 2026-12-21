# Disordia Atlas

Hosted MCP for tours, tickets, activities and airport transfers from Viator, with optional travel insurance comparison via HelloSafe. Disordia does not sell the policy (HelloSafe does) or the tours (Viator does).

Registry name: `com.disordia/atlas`.

## Hosted (for any agent)

`https://disordia.com/mcp` — Streamable HTTP, no sign-in, no keys needed.
Tools: `search_experiences`, `get_experience` (Viator tours, tickets, day trips and airport transfers), then `quote_trip`, `create_purchase_link`, `coach_cards`, `coach_bilan` for optional insurance. Follow the user’s request: insurance-only requests remain supported. Prices and availability must come from live results. Booking and payment take place on Viator or HelloSafe, not Disordia.
Code: `src/routes/mcp.ts` and `src/lib/mcp/server.server.ts`. The Atlas keys and `VIATOR_API_KEY` stay in the Netlify environment.

## Local (owner only)

`mcp/server.mjs` is the stdio version with the owner's own keys. It adds `atlas_status` and `list_sales`, which show account data and are never exposed on the hosted endpoint.

## Setup

```bash
git clone https://github.com/ownizo/disordia.git
cd disordia
export ATLAS_KEY_ID="your key id"
export ATLAS_SIGNING_SECRET="your signing secret"
node mcp/server.mjs
```

Optional: `ATLAS_LINK_CODE`, a HelloSafe link code that exists in the account, on purchase links.

## Tools

- `atlas_status` — key mode, scopes and today's quota. No prices.
- `quote_trip` — read-only catalogue prices and a `sessionId`.
- `create_purchase_link` — a real tracked checkout. Call it only when someone will open the link.
- `list_sales` — sales credited to the link code.
- `coach_cards` — bank cards the coach can compare.
- `coach_bilan` — card-cover gaps for a trip. Not a policy and not medical advice.

## Client config

Working directory is the repository root.

```json
{
  "mcpServers": {
    "disordia-atlas": {
      "command": "node",
      "args": ["mcp/server.mjs"],
      "env": {
        "ATLAS_KEY_ID": "",
        "ATLAS_SIGNING_SECRET": ""
      }
    }
  }
}
```
