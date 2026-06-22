import Link from "next/link";
import Image from "next/image";
import type { Restaurant } from "@/lib/types";
import { chf } from "@/lib/format";
import { OpenBadge } from "./StatusBadge";

export function RestaurantCard({ r }: { r: Restaurant }) {
  return (
    <Link
      href={`/restaurant/${r.slug}`}
      className="group block overflow-hidden rounded-2xl border border-line bg-surface shadow-card transition duration-300 hover:-translate-y-1 hover:border-krunch/40 hover:shadow-glow"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-elevated">
        {r.cover_url && (
          <Image
            src={r.cover_url}
            alt={r.name}
            fill
            sizes="(max-width:768px) 100vw, 33vw"
            className={`object-cover transition duration-500 group-hover:scale-105 ${
              r.is_open ? "" : "grayscale"
            }`}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
        <div className="absolute left-3 top-3">
          <OpenBadge open={r.is_open} />
        </div>
        <div className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-xs font-semibold backdrop-blur">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="#FFC24B">
            <path d="M12 2l2.9 6.3 6.9.7-5.1 4.6 1.4 6.8L12 17.8 5.9 20.4l1.4-6.8L2.2 9l6.9-.7L12 2z" />
          </svg>
          {Number(r.rating).toFixed(1)}
        </div>
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-lg font-bold leading-tight">
            {r.name}
          </h3>
        </div>
        <p className="mt-0.5 text-sm text-muted">{r.category}</p>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
          <span className="inline-flex items-center gap-1">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
            {r.prep_time_min}–{r.prep_time_min + 10} min
          </span>
          <span className="text-faint">•</span>
          <span>
            {r.delivery_fee > 0 ? `Consegna ${chf(r.delivery_fee)}` : "Consegna gratis"}
          </span>
          {r.min_order > 0 && (
            <>
              <span className="text-faint">•</span>
              <span>Min. {chf(r.min_order)}</span>
            </>
          )}
        </div>
      </div>
    </Link>
  );
}
