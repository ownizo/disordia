import { createFileRoute } from "@tanstack/react-router";
import { handleRpc, SERVER_INFO } from "@/lib/mcp/server.server";

// Remote MCP endpoint: https://disordia.com/mcp (Streamable HTTP, stateless).
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, Authorization, Mcp-Session-Id, Mcp-Protocol-Version",
  "Access-Control-Expose-Headers": "Mcp-Session-Id",
};
const MAX_BODY = 64 * 1024;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...CORS },
  });

export const Route = createFileRoute("/mcp")({
  server: {
    handlers: {
      OPTIONS: async () => new Response(null, { status: 204, headers: CORS }),
      // No server-to-client stream: this server only answers requests.
      GET: async ({ request }) => {
        if ((request.headers.get("accept") ?? "").includes("text/event-stream")) {
          return new Response(null, { status: 405, headers: { Allow: "POST", ...CORS } });
        }
        return json({
          ...SERVER_INFO,
          transport: "streamable-http",
          endpoint: "https://disordia.com/mcp",
          docs: "https://github.com/ownizo/disordia/blob/main/mcp/README.md",
        });
      },
      DELETE: async () => new Response(null, { status: 405, headers: { Allow: "POST", ...CORS } }),
      POST: async ({ request }) => {
        const raw = await request.text();
        if (raw.length > MAX_BODY) return json({ jsonrpc: "2.0", id: null, error: { code: -32600, message: "Request too large" } }, 413);
        let body: unknown;
        try {
          body = JSON.parse(raw);
        } catch {
          return json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, 400);
        }
        if (Array.isArray(body)) {
          const replies = (await Promise.all(body.slice(0, 20).map((m) => handleRpc(m)))).filter(Boolean);
          return replies.length ? json(replies) : new Response(null, { status: 202, headers: CORS });
        }
        const reply = await handleRpc(body as Parameters<typeof handleRpc>[0]);
        return reply ? json(reply) : new Response(null, { status: 202, headers: CORS });
      },
    },
  },
});
