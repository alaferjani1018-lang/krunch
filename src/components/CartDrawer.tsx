"use client";

import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/context/CartContext";
import { chf } from "@/lib/format";

export function CartDrawer() {
  const { open, setOpen, lines, inc, dec, remove, subtotal, count } = useCart();

  return (
    <>
      {/* Overlay */}
      <div
        onClick={() => setOpen(false)}
        className={`fixed inset-0 z-50 bg-black/60 backdrop-blur-sm transition-opacity ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        aria-hidden={!open}
      />

      {/* Pannello */}
      <aside
        className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col border-l border-line bg-surface transition-transform duration-300 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
        role="dialog"
        aria-label="Carrello"
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-display text-lg font-bold">
            Il tuo carrello{count > 0 && <span className="text-muted"> · {count}</span>}
          </h2>
          <button
            onClick={() => setOpen(false)}
            className="rounded-full p-1.5 text-muted hover:bg-elevated hover:text-ink"
            aria-label="Chiudi"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {lines.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="text-muted">Il carrello è vuoto.</p>
              <button
                onClick={() => setOpen(false)}
                className="mt-3 text-sm font-medium text-krunch hover:underline"
              >
                Scopri i ristoranti
              </button>
            </div>
          ) : (
            <ul className="space-y-3">
              {lines.map((l) => (
                <li
                  key={l.product_id}
                  className="flex gap-3 rounded-xl border border-line bg-elevated p-3"
                >
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-surface">
                    {l.image_url && (
                      <Image src={l.image_url} alt={l.name} fill className="object-cover" sizes="64px" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{l.name}</p>
                    <p className="text-sm text-krunch">{chf(l.price)}</p>
                    <div className="mt-1.5 flex items-center gap-2">
                      <button
                        onClick={() => dec(l.product_id)}
                        className="grid h-7 w-7 place-items-center rounded-md border border-line text-ink hover:border-krunch/50"
                        aria-label="Diminuisci"
                      >
                        −
                      </button>
                      <span className="w-5 text-center text-sm font-medium">{l.quantity}</span>
                      <button
                        onClick={() => inc(l.product_id)}
                        className="grid h-7 w-7 place-items-center rounded-md border border-line text-ink hover:border-krunch/50"
                        aria-label="Aumenta"
                      >
                        +
                      </button>
                      <button
                        onClick={() => remove(l.product_id)}
                        className="ml-auto text-xs text-faint hover:text-bad"
                      >
                        Rimuovi
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {lines.length > 0 && (
          <div className="border-t border-line px-5 py-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-muted">Subtotale</span>
              <span className="font-display text-xl font-bold">{chf(subtotal)}</span>
            </div>
            <Link
              href="/checkout"
              onClick={() => setOpen(false)}
              className="block w-full rounded-xl bg-krunch py-3.5 text-center font-semibold text-base transition hover:bg-krunch-hover"
            >
              Vai al checkout
            </Link>
          </div>
        )}
      </aside>
    </>
  );
}
