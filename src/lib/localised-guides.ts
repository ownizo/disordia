import rows from "./content/localised-guides.json";
import type { Post } from "./posts";
import type { PostEs } from "./posts-es";
import type { Intent } from "./intents";
type Localised = Pick<Post, "slug"|"title"|"dek"|"seoTitle"|"paragraphs"|"faqs"|"sources">;
type Row = {key:string;topic:Post["topic"];region:Post["region"];intent:Intent;planning:boolean;en:Localised;es:Localised};
/** Guides written as an English/Spanish pair, with FAQs and sources. */
const data=rows as unknown as Row[];
const date="18 Dec 2026";
export const enLocalised: Omit<Post,"minutes">[]=data.map(r=>({...r.en,region:r.region,topic:r.topic,intent:r.intent,date:r.key==="pre-existing"?"14 Dec 2026":date,...(r.key==="pre-existing"?{updated:date}:{}),planning:r.planning,seoDescription:r.en.dek}));
export const esLocalised: PostEs[]=data.map(r=>({...r.es,enSlug:r.en.slug,region:r.region,topic:r.topic,intent:r.intent,date,planning:r.planning,seoDescription:r.es.dek}));
