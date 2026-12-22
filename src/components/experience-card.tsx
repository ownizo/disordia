import { Link } from "@tanstack/react-router";
import { ArrowRight, Clock, Star } from "lucide-react";
import { money, rememberCard, type ExperienceCard } from "@/lib/experiences";

/** Viator listing card. `from` is the page that sent the visitor (city-category), kept for commission reports. */
export function Card({ item, from }: { item: ExperienceCard; from?: string }) {
  const price = money(item.price, item.currency);
  const before = item.priceBefore && item.price && item.priceBefore > item.price ? money(item.priceBefore, item.currency) : null;
  return (
    <Link
      to="/experiences/$code"
      params={{ code: item.code }}
      search={from ? { from } : {}}
      onClick={() => rememberCard(item)}
      data-cta="experience-card"
      data-from={from}
      className="group flex flex-col overflow-hidden rounded-card border border-line bg-card transition hover:-translate-y-0.5 hover:shadow-lg"
    >
      <div className="relative aspect-[4/3] bg-line">
        {item.image ? (
          <img src={item.image} alt="" loading="lazy" className="size-full object-cover" />
        ) : null}
        {item.flags.includes("LIKELY_TO_SELL_OUT") ? (
          <span className="absolute top-3 left-3 rounded-pill bg-yolk px-2.5 py-1 text-xs font-semibold text-yolk-ink">Likely to sell out</span>
        ) : item.flags.includes("SPECIAL_OFFER") ? (
          <span className="absolute top-3 left-3 rounded-pill bg-coral px-2.5 py-1 text-xs font-semibold text-coral-ink">Deal</span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-2 font-sans text-base font-semibold leading-snug tracking-normal group-hover:text-coral">{item.title}</h3>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
          {item.rating ? (
            <span className="flex items-center gap-1 text-ink">
              <Star className="size-3.5 fill-yolk text-yolk" aria-hidden />
              {item.rating.toFixed(1)} <span className="text-muted">({item.reviews.toLocaleString("en")})</span>
            </span>
          ) : null}
          {item.duration ? (
            <span className="flex items-center gap-1">
              <Clock className="size-3.5" aria-hidden />
              {item.duration}
            </span>
          ) : null}
        </div>
        {item.flags.includes("FREE_CANCELLATION") ? <p className="mt-2 text-xs font-medium text-emerald-700">Free cancellation</p> : null}
        <div className="mt-auto pt-3">
          {price ? (
            <p className="text-sm text-muted">
              from {before ? <s className="mr-1">{before}</s> : null}
              <span className="text-lg font-semibold text-ink">{price}</span>
            </p>
          ) : (
            <p className="text-sm text-muted">See prices</p>
          )}
        </div>
        <span className="dz-product-action mt-3">Check availability <ArrowRight className="size-4" aria-hidden="true"/></span>
      </div>
    </Link>
  );
}
