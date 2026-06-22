"use client";

import Image from "next/image";
import { useCart } from "@/context/CartContext";
import { chf } from "@/lib/format";
import type { Product } from "@/lib/types";

export function MenuItem({
  product,
  restaurantId,
  disabled,
}: {
  product: Product;
  restaurantId: string;
  disabled?: boolean;
}) {
  const { add } = useCart();
  const off = disabled || !product.is_available;

  return (
    <div className="flex gap-4 rounded-2xl border border-line bg-surface p-3 transition hover:border-line/80">
      <div className="min-w-0 flex-1">
        <h4 className="font-semibold leading-tight">{product.name}</h4>
        {product.description && (
          <p className="mt-1 line-clamp-2 text-sm text-muted">{product.description}</p>
        )}
        <p className="mt-2 font-display font-bold text-krunch">{chf(product.price)}</p>
      </div>

      <div className="relative shrink-0">
        <div className="relative h-24 w-24 overflow-hidden rounded-xl bg-elevated">
          {product.image_url && (
            <Image
              src={product.image_url}
              alt={product.name}
              fill
              sizes="96px"
              className="object-cover"
            />
          )}
        </div>
        <button
          onClick={() => add(product, restaurantId)}
          disabled={off}
          className="absolute -bottom-2 -right-2 grid h-9 w-9 place-items-center rounded-full bg-krunch text-base shadow-glow transition hover:bg-krunch-hover disabled:cursor-not-allowed disabled:bg-elevated disabled:text-faint disabled:shadow-none"
          aria-label={`Aggiungi ${product.name} al carrello`}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </button>
      </div>
    </div>
  );
}
