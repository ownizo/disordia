// Publishes mcp/server.json to the official MCP registry during the Netlify
// production build. Never fails the build: every problem is logged and skipped.
// Needs MCP_REGISTRY_PRIVATE_KEY (hex Ed25519 seed; secret, builds scope) whose
// public key is served at /.well-known/mcp-registry-auth.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const log = (msg) => console.log(`[mcp-registry] ${msg}`);
const redact = (s) => String(s ?? "").replace(/[0-9a-f]{64}/gi, "<redacted>");

async function main() {
  const key = process.env.MCP_REGISTRY_PRIVATE_KEY?.trim();
  if (process.env.CONTEXT !== "production") return log("not a production build, skipped");
  if (!key) return log("MCP_REGISTRY_PRIVATE_KEY not set, skipped");

  const server = JSON.parse(readFileSync("mcp/server.json", "utf8"));
  const listing = await fetch(
    `https://registry.modelcontextprotocol.io/v0/servers?search=${encodeURIComponent(server.name)}`,
  )
    .then((r) => r.json())
    .catch(() => null);
  const published = (listing?.servers ?? []).some((s) => {
    const entry = s.server ?? s;
    return entry.name === server.name && entry.version === server.version;
  });
  if (published) return log(`${server.name}@${server.version} already published`);

  // The registry checks the proof on the live site, so wait until this deploy's proof is served.
  const proof = readFileSync("public/.well-known/mcp-registry-auth", "utf8").trim();
  const live = await fetch("https://disordia.com/.well-known/mcp-registry-auth", { cache: "no-store" })
    .then((r) => r.text())
    .catch(() => "");
  if (live.trim() !== proof) return log("domain proof not live yet; the next production build will publish");

  const dir = mkdtempSync(join(tmpdir(), "mcp-publisher-"));
  const tgz = join(dir, "p.tar.gz");
  const res = await fetch(
    "https://github.com/modelcontextprotocol/registry/releases/latest/download/mcp-publisher_linux_amd64.tar.gz",
  );
  if (!res.ok) return log(`publisher download failed (${res.status})`);
  writeFileSync(tgz, Buffer.from(await res.arrayBuffer()));
  execFileSync("tar", ["-xzf", tgz, "-C", dir]);
  const bin = join(dir, "mcp-publisher");

  execFileSync(bin, ["login", "http", "--domain", "disordia.com", "--private-key", key], { stdio: "pipe" });
  const out = execFileSync(bin, ["publish"], { cwd: "mcp", encoding: "utf8", stdio: "pipe" });
  log(`published ${server.name}@${server.version}: ${redact(out).replace(/\s+/g, " ").slice(0, 300)}`);
}

main().catch((err) => log(`failed: ${redact(err?.stderr?.toString() || err?.message).slice(0, 400)}`));
