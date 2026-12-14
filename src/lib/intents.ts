// Trip types the HelloSafe widget accepts as data-intent (others are dropped by widget.js).
export const INTENTS = [
  "forTourism",
  "schengenArea",
  "annual",
  "studyInternship",
  "whv",
  "cruise",
  "digitalNomad",
  "expat",
  "groupTravel",
  "humanitarian",
  "auPair",
  "cancellation",
] as const;
export type Intent = (typeof INTENTS)[number];
export const isIntent = (v: unknown): v is Intent => typeof v === "string" && (INTENTS as readonly string[]).includes(v);
