import type {Post} from "@/lib/posts";
import {RichText} from "@/components/rich-text";
export function SeniorExtras({post,lang}:{post:Post;lang:"en"|"es"}){
 if(!post.senior)return null;
 const es=lang==="es";
 return <section className="mt-10 space-y-6">
   {!!post.faqs?.length&&<div><h2 className="font-display text-2xl">{es?"Las preguntas incómodas (y sus respuestas)":"The awkward questions (and actual answers)"}</h2><div className="mt-4 divide-y divide-line rounded-card border border-line bg-card">{post.faqs.map(f=><details key={f.q} className="p-4"><summary className="cursor-pointer font-semibold">{f.q}</summary><p className="mt-3 text-sm leading-relaxed"><RichText text={f.a}/></p></details>)}</div></div>}
   {!!post.sources?.length&&<div><h2 className="font-display text-2xl">{es?"Las fuentes, sin chistes":"The sources, without the punchlines"}</h2><ul className="mt-3 list-disc space-y-2 pl-5 text-sm">{post.sources.map((s,i)=><li key={s.url+i}><a href={s.url} target="_blank" rel="noopener noreferrer" className="font-semibold underline">{s.title}</a></li>)}</ul><p className="mt-2 text-xs text-muted">{es?"Algunas referencias oficiales están en francés. Consulta las autoridades de tu país de residencia y el condicionado vigente.":"Some source material is in French. Check your own residence authorities and current policy terms."}</p></div>}
   <p className="text-sm text-muted">{es?"Información general, no asesoramiento médico ni jurídico, ni garantía de admisión o cobertura.":"General information, not medical or legal advice, or a guarantee of eligibility or cover."}</p>
   <a href={es?"/es/viajar-sin-edad":"/senior-travel"} className="inline-block rounded-pill border border-line px-5 py-3 font-semibold hover:border-coral">{es?"Más viajes sin edad →":"More ageless adventures →"}</a>
 </section>;
}
