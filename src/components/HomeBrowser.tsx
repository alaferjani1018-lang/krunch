"use client";

import { useMemo, useState } from "react";
import type { Restaurant } from "@/lib/types";
import { RestaurantCard } from "./RestaurantCard";

export function HomeBrowser({ restaurants }: { restaurants: Restaurant[] }) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState("Tutti");

  const categories = useMemo(() => {
    const set = new Set(restaurants.map((r) => r.category));
    return ["Tutti", ...Array.from(set)];
  }, [restaurants]);

  const filtered = useMemo(() => {
    return restaurants.filter((r) => {
      const matchCat = active === "Tutti" || r.category === active;
      const matchQuery =
        !query ||
        r.name.toLowerCase().includes(query.toLowerCase()) ||
        r.category.toLowerCase().includes(query.toLowerCase());
      return matchCat && matchQuery;
    });
  }, [restaurants, active, query]);

  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-6">
      {/* Barra di ricerca */}
      <div className="relative mx-auto max-w-xl">
        <svg
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-faint"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cerca un ristorante o una cucina…"
          className="w-full rounded-full border border-line bg-surface py-3.5 pl-12 pr-4 text-sm text-ink placeholder:text-faint focus:border-krunch/60 focus:outline-none"
        />
      </div>

      {/* Filtri categoria */}
      <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto pb-1">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setActive(c)}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition ${
              active === c
                ? "border-krunch bg-krunch text-base"
                : "border-line bg-surface text-muted hover:border-krunch/40 hover:text-ink"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Griglia ristoranti */}
      <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((r, i) => (
          <div
            key={r.id}
            className="animate-fade-up"
            style={{ animationDelay: `${i * 40}ms` }}
          >
            <RestaurantCard r={r} />
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="py-16 text-center text-muted">
          Nessun ristorante trovato. Prova un altro termine.
        </p>
      )}
    </section>
  );
}
