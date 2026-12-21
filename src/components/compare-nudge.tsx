import { useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { fromPrice, useFromAmount } from "@/lib/from-price";
import { dateLabel, type Lang } from "@/lib/i18n";

export function FromPrice({ tone = "ink", lang = "en" }: { tone?: "ink" | "paper"; lang?: Lang }) {
  const muted = tone === "paper" ? "text-paper/70" : "text-muted";
  const amount = useFromAmount(lang);
  if (lang === "fr") return <p className={`text-sm ${muted}`}>Dès <span className="font-semibold">{amount}</span> pour un court séjour. C'est l'entrée, pas l'addition finale. Tarif public de départ HelloSafe, {dateLabel(fromPrice.asOf, "fr")}. Le comparateur chiffre votre vrai voyage.</p>;
  if (lang === "es") {
    return (
      <p className={`text-sm ${muted}`}>
        Desde <span className="font-semibold">{amount}</span> para una estancia corta. Eso es el vestíbulo, no tu planta.{" "}
        Precio de partida público de HelloSafe, {dateLabel(fromPrice.asOf, "es")}. El comparador cotiza el viaje que escribas de verdad.
      </p>
    );
  }
  return (
    <p className={`text-sm ${muted}`}>
      From <span className="font-semibold">{amount}</span> for {fromPrice.trip}. That is the lobby, not your floor.{" "}
      {fromPrice.source}, {fromPrice.asOf}. The widget prices the trip you actually type.
    </p>
  );
}

const SALES = {
  en: { title: "Compare travel insurance before you go.", description: "Compare the available prices, medical cover and exclusions for your own journey, then buy online through HelloSafe if a plan suits you.", button: "See prices & buy online", reassurance: "Free comparison · No obligation" },
  es: { title: "Compara seguros antes de viajar.", description: "Compara precios, cobertura médica y exclusiones para tu viaje. Si un plan te conviene, contrata en línea a través de HelloSafe.", button: "Ver precios y contratar", reassurance: "Comparación gratis · Sin compromiso" },
  fr: { title: "Comparez votre assurance avant le départ.", description: "Comparez les prix, les garanties médicales et les exclusions pour votre voyage, puis souscrivez en ligne via HelloSafe si une offre vous convient.", button: "Voir les prix et souscrire", reassurance: "Comparatif gratuit · Sans engagement" },
};
export const articleSalesLabel = (lang: Lang) => SALES[lang].button;
const EXPERIENCE = {en:{label:"Find tours & tickets with Viator →",href:"/experiences"}, es:{label:"Encuentra tours y entradas con Viator →",href:"/es/experiencias"}, fr:{label:"Trouver des visites et billets sur Viator →",href:"/fr/activites"}};
const quoteHref = (lang: Lang, anchor?: string) => anchor ? `#${anchor}` : lang === "fr" ? "/fr#comparer" : lang === "es" ? "/es#comparar" : "/compare";

/** Native links keep the existing campaign and prefilled on-page widget intact. */
export function InlineCompare({ anchor, lang = "en", position = "body" }: { anchor?: string; lang?: Lang; position?: "top"|"body"|"final"|"listing" }) {
  const c = SALES[lang];
  return <aside data-article-sales={position} className="my-5 rounded-card border-2 border-ink bg-ink p-5 text-paper sm:p-6">
    <div className="flex flex-wrap items-center gap-4">
      <div className="min-w-0 flex-[1_1_16rem]"><p className="font-display text-xl text-paper sm:text-2xl">{c.title}</p><p className="mt-2 text-sm leading-relaxed text-paper/85">{c.description}</p></div>
      <a href={quoteHref(lang, anchor)} className="article-sales-button w-full sm:w-auto" data-cta={`article-${position}`}>{c.button}</a>
    </div>
    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm text-paper/90"><p>{c.reassurance}</p>{position==="final"&&<a data-cta="article-experiences" className="font-semibold underline underline-offset-4 hover:text-yolk" href={EXPERIENCE[lang].href}>{EXPERIENCE[lang].label}</a>}</div>
  </aside>;
}

export function CompareBar({ anchor, lang = "en" }: { anchor?: string; lang?: Lang }) {
  const [visible, setVisible] = useState(false);
  const path = useRouterState({select: s => s.location.pathname});
  useEffect(() => {
    let inView = false, used = false;
    const widget = document.getElementById("hellosafe-widget");
    const update = () => setVisible(window.scrollY > 180 && !inView && !used);
    const observer = widget && typeof IntersectionObserver !== "undefined" ? new IntersectionObserver(([entry]) => {inView = entry.isIntersecting; update();}) : null;
    if (widget && observer) observer.observe(widget);
    const onWidget = (e:Event) => {if (["quote_viewed","offer_clicked","sale_confirmed"].includes((e as CustomEvent).detail)) {used = true; update();}};
    const onBlur = () => {if (widget && document.activeElement?.tagName === "IFRAME" && widget.contains(document.activeElement)) {used=true; update();}};
    addEventListener("scroll",update,{passive:true});
    addEventListener("disordia:widget",onWidget);
    addEventListener("blur",onBlur);
    update();
    return () => {observer?.disconnect(); removeEventListener("scroll",update); removeEventListener("disordia:widget",onWidget); removeEventListener("blur",onBlur);};
  }, [path, anchor]);
  useEffect(()=>{if(!visible)return; document.body.classList.add("dz-sticky-active"); return ()=>document.body.classList.remove("dz-sticky-active");},[visible]);
  if (!visible) return null;
  const c=SALES[lang];
  return <div data-article-sticky className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-ink px-4 pt-3 pb-[calc(.75rem+env(safe-area-inset-bottom))] text-paper shadow-lg">
    <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
      <p className="hidden text-sm font-semibold sm:block">{c.reassurance}</p>
      <a href={quoteHref(lang,anchor)} data-cta="article-sticky" className="article-sales-button w-full sm:w-auto">{c.button}</a>
    </div>
  </div>;
}
