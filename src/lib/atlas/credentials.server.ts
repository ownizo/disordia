function required(name: string): string {
  return process.env[name]?.trim() ?? "";
}

/** Server-only. Set on Netlify. Never hardcode. Never import from a client component. */
export const atlasKeyId = required("ATLAS_KEY_ID");
export const atlasSigningSecret = required("ATLAS_SIGNING_SECRET");
export const atlasWebhookSecret = required("ATLAS_WEBHOOK_SECRET");
