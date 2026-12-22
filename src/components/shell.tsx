import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { useVisitorCountry } from "@/lib/geo-client";
import { homeSales } from "@/components/home-purchase";
import { articleSalesLabel } from "@/components/compare-nudge";
import { SPANISH_COUNTRIES, type Lang } from "@/lib/i18n";

const T = {
  en: { home: "/", cta: "Get a quote", ctaTo: "/compare", logoAlt: "Disordia, experiences and transfers", open: "Open menu", close: "Close menu",
    nav: [["/experiences","Experiences"],["/transfers","Transfers"],["/compare","Travel insurance"],["/blog","Guides"]],
    about: "Find tours, tickets and transfers booked through Viator, with optional travel insurance comparison. We are not an insurer and not your claims department. Policies are sold by HelloSafe, a regulated broker. The jokes are ours. The contract is not.",
    wander: "Wander", boring: "The boring bits", legal: "Operated by Ownizo, Unipessoal Lda. (NIPC 517169029, Lisbon, Portugal). Disordia is a marketing site and does not act as an insurance intermediary. Comparison and purchase run on HelloSafe SAS, ORIAS no. 21008038. You pay the insurer’s price. We may be paid a commission by HelloSafe. That does not buy a better place in the list. Experiences are booked on Viator, which may also pay us a commission.",
    details: [["/about","Who we are"],["/methodology","How we compare"],["/authors/hugo-goncalves","Who writes this"]], privacy: "Privacy", terms:"Terms", privacyTo:"/privacy", termsTo:"/terms" },
  es: { home: "/es", cta: "Cotizar seguro", ctaTo: "/es#comparar", logoAlt: "Disordia, experiencias y traslados", open: "Abrir menú", close: "Cerrar menú",
    nav: [["/es/experiencias","Experiencias"],["/es/traslados","Traslados"],["/es#comparar","Seguros"],["/es/blog","Guías"]],
    about: "Experiencias, entradas y traslados reservados con Viator, con comparación opcional de seguros de viaje. No somos una aseguradora ni tu departamento de siniestros. Las pólizas las vende HelloSafe, un corredor regulado. Los chistes son nuestros. El contrato, no.",
    wander: "Explora", boring: "La parte aburrida", legal: "Gestionado por Ownizo, Unipessoal Lda. (NIPC 517169029, Lisboa, Portugal). Disordia es un sitio de marketing y no actúa como intermediario de seguros. La comparación y la compra se hacen en HelloSafe SAS, ORIAS n.º 21008038. Pagas el precio de la aseguradora. HelloSafe puede pagarnos una comisión. Eso no compra un mejor puesto en la lista. Las actividades se reservan en Viator; podemos recibir una comisión.",
    details: [["/about","Quiénes somos"],["/methodology","Cómo comparamos (EN)"],["/authors/hugo-goncalves","Quién escribe esto"]],privacy:"Privacidad (EN)",terms:"Condiciones (EN)",privacyTo:"/privacy",termsTo:"/terms" },
  fr: { home: "/fr", cta: "Obtenir un devis", ctaTo: "/fr#comparer", logoAlt: "Disordia, activités et transferts", open: "Ouvrir le menu", close:"Fermer le menu",
    nav: [["/fr/activites","Activités"],["/fr/transferts","Transferts"],["/fr#comparer","Assurance voyage"],["/fr/blog","Guides"]],
    about: "Activités, billets et transferts réservés via Viator, avec comparaison facultative d’assurance voyage. Nous ne sommes ni assureur ni service de sinistres. HelloSafe, courtier réglementé, vend les contrats. Les blagues sont à nous ; la police, non.",
    wander: "Vadrouiller", boring: "La paperasse", legal: "Disordia est exploité par Ownizo, Unipessoal Lda. (NIPC 517169029, Lisbonne, Portugal). Plateforme de marketing, Disordia n’agit pas comme intermédiaire d’assurances. La comparaison et l’achat sont fournis par HelloSafe SAS, ORIAS 21008038. Nous pouvons percevoir une commission de HelloSafe sans modifier le prix ni le classement. Les activités sont réservées auprès de Viator, qui peut aussi nous verser une commission.",
    details: [["/fr/a-propos","Qui sommes-nous"],["/fr/assurance-voyage","Les profils de voyageurs"],["/fr/outils-voyage","Les outils anti-galère"],["/fr/methodologie","Comment on compare"],["/fr/auteurs/hugo-goncalves","Qui écrit tout ça"],["/fr/assistants-ia","Assistants IA"]], privacy:"Confidentialité",terms:"Conditions",privacyTo:"/fr/confidentialite",termsTo:"/fr/conditions-generales" },
} as const;
const LANGS = ["en","es","fr"] as const;
const LABELS = {en:"English",es:"Español",fr:"Français"};

export function Shell({children,lang="en",alternate,alternatives,homeQuoteAnchor,articleQuoteAnchor,primaryAction}: {children:ReactNode;lang?:Lang;alternate?:string;alternatives?:Partial<Record<Lang,string>>;homeQuoteAnchor?:string;articleQuoteAnchor?:string;primaryAction?:{href:string;label:string}}) {
  const [open,setOpen]=useState(false);
  const t=T[lang];
  const [stickySpace,setStickySpace]=useState(false);
  const quoteHref=primaryAction?.href??(articleQuoteAnchor?`#${articleQuoteAnchor}`:homeQuoteAnchor?`#${homeQuoteAnchor}`:t.ctaTo);
  const quoteLabel=primaryAction?.label??(articleQuoteAnchor?articleSalesLabel(lang):homeQuoteAnchor?homeSales(lang).button:t.cta);
  const hrefs: Record<Lang,string>={en:"/",es:"/es",fr:"/fr",...(alternate ? {[lang==="en"?"es":"en"]:alternate}:{}),...alternatives};
  const switches = LANGS.filter(l=>l!==lang).map(l=><a key={l} href={hrefs[l]} lang={l} hrefLang={l} title={LABELS[l]} className="rounded-full border border-line px-2 py-1 text-xs font-semibold hover:text-coral">{l.toUpperCase()}</a>);
  return <div className={`min-h-screen bg-paper text-ink ${stickySpace?"pb-24 lg:pb-0":""}`}>
    <LanguageNudge lang={lang} hrefs={hrefs}/>
    <header className="sticky top-0 z-20 border-b border-line bg-card/95 shadow-sm backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <a href={t.home} className="flex items-center"><img src="/disordia-logo.svg" alt={t.logoAlt} width={168} height={53} className="h-auto w-[8.75rem] max-w-[42vw] sm:w-[10.5rem]"/></a>
        <nav className="hidden items-center gap-4 lg:flex">
          {t.nav.map(([to,label])=><a href={to} key={to} className="text-sm font-medium text-ink/80 hover:text-coral">{label}</a>)}
          <div className="flex items-center gap-1">{switches}</div>
          <a href={quoteHref} className="dz-primary text-sm" data-cta={primaryAction?"header-experience":"header-quote"}>{quoteLabel}</a>
        </nav>
        <div className="flex items-center gap-2 lg:hidden">{switches}<button type="button" className="grid size-11 place-items-center rounded-full border border-line" aria-label={open?t.close:t.open} aria-expanded={open} onClick={()=>setOpen(!open)}>{open?<X className="size-5"/>:<Menu className="size-5"/>}</button></div>
      </div>
      {open&&<nav className="flex flex-col gap-1 border-t border-line px-4 py-3 lg:hidden">{t.nav.map(([to,label])=><a key={to} href={to} onClick={()=>setOpen(false)} className="rounded-card px-3 py-3 text-sm font-semibold hover:bg-card">{label}</a>)}<a href={quoteHref} onClick={()=>setOpen(false)} className="dz-primary text-sm" data-cta={primaryAction?"menu-experience":"menu-quote"}>{quoteLabel}</a></nav>}
    </header>
    <main>{children}</main>
    {homeQuoteAnchor && <HomeMobileQuote anchor={homeQuoteAnchor} label={quoteLabel} onVisible={setStickySpace}/> }
    <footer className="mt-16 border-t border-line bg-ink text-paper">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-4">
        <div className="md:col-span-2"><img src="/disordia-logo.svg" alt="Disordia" width={160} height={50} loading="lazy" className="h-auto w-40 invert"/><p className="mt-3 max-w-md text-sm text-paper/80">{t.about}</p></div>
        <div className="flex flex-col gap-2 text-sm"><span className="font-semibold text-yolk">{t.wander}</span>{[...t.nav,...t.details].map(([to,label])=><a href={to} key={to} className="text-paper/80 hover:text-paper">{label}</a>)}{LANGS.filter(l=>l!==lang).map(l=><a key={l} href={T[l].home} lang={l} hrefLang={l} className="text-paper/80">{LABELS[l]}</a>)}</div>
        <div className="flex flex-col gap-2 text-sm"><span className="font-semibold text-yolk">{t.boring}</span><a href={t.privacyTo} className="text-paper/80">{t.privacy}</a><a href={t.termsTo} className="text-paper/80">{t.terms}</a>{lang==="fr"&&<><a href="/fr/mentions-legales" className="text-paper/80">Mentions légales</a><a href="/fr/cookies" className="text-paper/80">Cookies</a></>}<a href="mailto:info@disordia.com" className="text-paper/80">info@disordia.com</a></div>
      </div><p className="mx-auto max-w-6xl px-4 pb-8 text-xs text-paper/60">{t.legal}</p>
    </footer>
  </div>;
}
function HomeMobileQuote({anchor,label,onVisible}:{anchor:string;label:string;onVisible:(visible:boolean)=>void}) {
  const [visible,setVisible]=useState(false);
  useEffect(()=>{
    const widget=document.getElementById("hellosafe-widget");
    if(!widget)return;
    let inView=false,used=false;
    const update=()=>setVisible(window.scrollY>320&&!inView&&!used);
    const observer=typeof IntersectionObserver!=="undefined"?new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;update();}):null;
    observer?.observe(widget);
    const onWidget=(e:Event)=>{if(["quote_viewed","offer_clicked","sale_confirmed"].includes((e as CustomEvent).detail)){used=true;update();}};
    const onBlur=()=>{if(document.activeElement?.tagName==="IFRAME"&&widget.contains(document.activeElement)){used=true;update();}};
    window.addEventListener("scroll",update,{passive:true});
    window.addEventListener("disordia:widget",onWidget);
    window.addEventListener("blur",onBlur);
    update();
    return ()=>{observer?.disconnect();window.removeEventListener("scroll",update);window.removeEventListener("disordia:widget",onWidget);window.removeEventListener("blur",onBlur);};
  },[anchor]);
  useEffect(()=>{onVisible(visible);return ()=>onVisible(false);},[visible,onVisible]);
  if(!visible)return null;
  return <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-sm lg:hidden"><a href={`#${anchor}`} className="dz-primary w-full" data-cta="home-mobile-quote">{label}</a></div>;
}
const FRENCH_COUNTRIES=new Set(["FR","BE","MC","LU","SN","CI","BJ","BF","ML","NE","TG","GN","GA","CG","CD","DJ","MG","TD"]);
function LanguageNudge({lang,hrefs}:{lang:Lang;hrefs:Record<Lang,string>}) {
  const country=useVisitorCountry();
  const [dismissed,setDismissed]=useState(true);
  useEffect(()=>{try{setDismissed(sessionStorage.getItem("dz-lang-nudge-dismissed")==="1");}catch{setDismissed(false);}},[]);
  if(!country||dismissed) return null;
  const preferred=FRENCH_COUNTRIES.has(country)?"fr":SPANISH_COUNTRIES.has(country)?"es":"en";
  if(preferred===lang) return null;
  const label={en:"Prefer English? Same chaos, different language.",es:"¿Prefieres español? El mismo caos, otros chistes.",fr:"Vous préférez le français ? Même chaos, autres blagues."}[preferred];
  return <div className="bg-yolk text-yolk-ink" lang={preferred}><div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2 text-sm"><a href={hrefs[preferred]} hrefLang={preferred} className="font-semibold underline">{label}</a><button type="button" aria-label={T[preferred].close} onClick={()=>{setDismissed(true);try{sessionStorage.setItem("dz-lang-nudge-dismissed","1");}catch{/* storage unavailable */}}} className="grid size-8 shrink-0 place-items-center rounded-full"><X className="size-4"/></button></div></div>;
}
