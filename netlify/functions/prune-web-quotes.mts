import { getStore } from "@netlify/blobs";

// Deletes website quote sessions (trip parameters and offer ids, no personal data) older than 6 hours.
// Store written by src/lib/atlas/web-quotes.server.ts. Runs hourly.
const TTL_MS = 6 * 60 * 60 * 1000;

export default async () => {
  const store = getStore({ name: "disordia-web-quotes", consistency: "strong" });
  const { blobs } = await store.list();
  let deleted = 0;
  for (const { key } of blobs) {
    const s = (await store.get(key, { type: "json" }).catch(() => null)) as { createdAt?: number } | null;
    if (!s?.createdAt || Date.now() - s.createdAt > TTL_MS) {
      await store.delete(key);
      deleted++;
    }
  }
  console.log(`[prune-web-quotes] checked ${blobs.length}, deleted ${deleted}`);
};

export const config = { schedule: "@hourly" };
