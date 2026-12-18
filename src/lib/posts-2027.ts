import { enSeniorLocalised } from "@/lib/senior-locales";
import { enSeniors } from "@/lib/content/en-seniors";
import type { Post } from "@/lib/posts";
import { enEvents } from "@/lib/content/en-events";
import { enAnswers } from "@/lib/content/en-answers";
import { enMisc } from "@/lib/content/en-misc";

// Guides added on 16 Dec 2026: eclipse, festivals and events of 2027, "Does it cover…?"
// answers, brand comparisons and trend pieces. Listed first so the blog shows them first.
export const posts2027: Array<Omit<Post, "minutes">> = [...enSeniors, ...enSeniorLocalised, ...enEvents, ...enMisc, ...enAnswers];

