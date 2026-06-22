"use client";

import Link from "next/link";
import { Logo } from "./Logo";
import { useCart } from "@/context/CartContext";

export function Header() {
  const { count, setOpen } = useCart();
  return (
    <header className="sticky top-0 z-40 border-b border-line/60 bg-base/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" aria-label="Home Krunch">
          <Logo />
        </Link>

        <button
          onClick={() => setOpen(true)}
          className="relative flex items-center gap-2 rounded-full border border-line bg-elevated px-4 py-2 text-sm font-medium text-ink transition hover:border-krunch/50 hover:bg-elevated/70"
          aria-label="Apri carrello"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="9" cy="21" r="1" />
            <circle cx="20" cy="21" r="1" />
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
          </svg>
          Carrello
          {count > 0 && (
            <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-krunch px-1 text-[11px] font-bold text-base">
              {count}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
