import type { Intent } from "@/lib/intents";
import chunk0 from "./content/fr-buying-1.json";
import chunk1 from "./content/fr-buying-2.json";
import chunk2 from "./content/fr-cancellation-1.json";
import chunk3 from "./content/fr-claims-1.json";
import chunk4 from "./content/fr-claims-2.json";
import chunk5 from "./content/fr-destinations-1.json";
import chunk6 from "./content/fr-destinations-2.json";
import chunk7 from "./content/fr-destinations-3.json";
import chunk8 from "./content/fr-destinations-4.json";
import chunk9 from "./content/fr-destinations-5.json";
import chunk10 from "./content/fr-destinations-6.json";
import chunk11 from "./content/fr-essentials-1.json";
import chunk12 from "./content/fr-essentials-2.json";
import chunk13 from "./content/fr-markets-1.json";
import chunk14 from "./content/fr-medical-1.json";
import chunk15 from "./content/fr-products-1.json";
import chunk16 from "./content/fr-trip-types-1.json";
import chunk17 from "./content/fr-trip-types-2.json";
import chunk18 from "./content/fr-trip-types-3.json";
import chunk19 from "./content/fr-trip-types-4.json";
import chunk20 from "./content/fr-trip-types-5.json";
import chunk21 from "./content/fr-visas-1.json";
import chunk22 from "./content/fr-visas-2.json";
export type FrPost = {
  slug:string; key:string; path:string; kind:"guide"|"product"; title:string; dek:string;
  seoTitle:string; seoDescription:string; category:string; date:string; sourceDate?:string; sourceUpdated?:string; minutes:number;
  body:string; faqs:{q:string;a:string}[]; sources:{title:string;url:string}[]; related:string[];
  intent:Intent; planning:boolean; senior:boolean; region:string; answer?:string; cta?:string; destinations?:string[];
  picks?:{title:string;intro?:string;disclaimer?:string;groups:{market:string;items:{name:string;insurer:string;badge?:string;points:string[]}[];note?:string}[]};
};
export const postsFr:FrPost[] = [
  ...chunk0,
  ...chunk1,
  ...chunk2,
  ...chunk3,
  ...chunk4,
  ...chunk5,
  ...chunk6,
  ...chunk7,
  ...chunk8,
  ...chunk9,
  ...chunk10,
  ...chunk11,
  ...chunk12,
  ...chunk13,
  ...chunk14,
  ...chunk15,
  ...chunk16,
  ...chunk17,
  ...chunk18,
  ...chunk19,
  ...chunk20,
  ...chunk21,
  ...chunk22
] as FrPost[];
export const guidesFr=postsFr.filter(p=>p.kind==="guide");
export const productsFr=postsFr.filter(p=>p.kind==="product");
export const byPathFr=(path:string)=>postsFr.find(p=>p.path===path);
export const byKeyFr=(key:string)=>postsFr.find(p=>p.key===key);
export const seniorFr=postsFr.filter(p=>p.senior||p.planning||p.key==="pre-existing");
export const relatedFr=(post:FrPost)=>[...new Set([...post.related,...postsFr.filter(p=>p.category===post.category&&p.path!==post.path).map(p=>p.path)])].map(byPathFr).filter((p):p is FrPost=>Boolean(p)).slice(0,5);
