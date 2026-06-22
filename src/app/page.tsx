import { createClient } from "@/lib/supabase/server";
import { Header } from "@/components/Header";
import { HomeBrowser } from "@/components/HomeBrowser";
import { CartDrawer } from "@/components/CartDrawer";
import type { Restaurant } from "@/lib/types";

export const revalidate = 60;

export default async function HomePage() {
  const supabase = createClient();
  const { data } = await supabase
    .from("restaurants")
    .select("*")
    .order("is_open", { ascending: false })
    .order("sort_order", { ascending: true });

  const restaurants = (data ?? []) as Restaurant[];
  const brand = process.env.NEXT_PUBLIC_BRAND_NAME ?? "Krunch";

  return (
    <>
      <Header />

      {/* HERO */}
      <section className="relative overflow-hidden border-b border-line/60">
        <div
          className="absolute inset-0 -z-10 opacity-60"
          style={{
            background:
              "radial-gradient(60% 80% at 80% -10%, rgba(255,122,26,0.18), transparent 60%), radial-gradient(50% 60% at 0% 0%, rgba(255,122,26,0.10), transparent 55%)",
          }}
        />
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-xs text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-krunch animate-pulse-dot" />
            Consegna a Ginevra · ritiro disponibile
          </p>
          <h1 className="max-w-2xl font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
            Fame? <span className="text-krunch">{brand}</span> te la risolve in
            pochi tap.
          </h1>
          <p className="mt-4 max-w-xl text-base text-muted sm:text-lg">
            Scegli il ristorante, componi l&apos;ordine, e ricevilo a casa o
            ritiralo quando vuoi. Senza account, senza complicazioni.
          </p>
        </div>
      </section>

      <main className="py-10">
        <h2 className="mx-auto mb-5 max-w-6xl px-4 font-display text-xl font-bold sm:px-6">
          Ristoranti disponibili
        </h2>
        <HomeBrowser restaurants={restaurants} />
      </main>

      <footer className="border-t border-line/60 py-8 text-center text-sm text-faint">
        © {new Date().getFullYear()} {brand}. Tutti i diritti riservati.
      </footer>

      <CartDrawer />
    </>
  );
}
