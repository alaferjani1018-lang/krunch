import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { Header } from "@/components/Header";
import { CartDrawer } from "@/components/CartDrawer";
import { MenuItem } from "@/components/MenuItem";
import { OpenBadge } from "@/components/StatusBadge";
import { chf } from "@/lib/format";
import type { Restaurant, MenuCategory, Product } from "@/lib/types";

export const revalidate = 60;

async function getData(slug: string) {
  const supabase = createClient();
  const { data: restaurant } = await supabase
    .from("restaurants")
    .select("*")
    .eq("slug", slug)
    .single();
  if (!restaurant) return null;

  const [{ data: categories }, { data: products }] = await Promise.all([
    supabase
      .from("menu_categories")
      .select("*")
      .eq("restaurant_id", restaurant.id)
      .order("sort_order"),
    supabase
      .from("products")
      .select("*")
      .eq("restaurant_id", restaurant.id)
      .order("sort_order"),
  ]);

  return {
    restaurant: restaurant as Restaurant,
    categories: (categories ?? []) as MenuCategory[],
    products: (products ?? []) as Product[],
  };
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const data = await getData(params.slug);
  if (!data) return { title: "Ristorante" };
  return {
    title: data.restaurant.name,
    description: `Ordina da ${data.restaurant.name} · ${data.restaurant.category}. Consegna o ritiro.`,
    openGraph: {
      images: data.restaurant.hero_url ? [data.restaurant.hero_url] : [],
    },
  };
}

export default async function RestaurantPage({
  params,
}: {
  params: { slug: string };
}) {
  const data = await getData(params.slug);
  if (!data) notFound();
  const { restaurant: r, categories, products } = data;

  const uncategorized = products.filter((p) => !p.category_id);

  return (
    <>
      <Header />

      {/* HERO ristorante */}
      <div className="relative h-56 w-full overflow-hidden sm:h-72">
        {r.hero_url && (
          <Image
            src={r.hero_url}
            alt={r.name}
            fill
            sizes="100vw"
            className="object-cover"
            priority
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-base via-base/40 to-transparent" />
        <Link
          href="/"
          className="absolute left-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-black/50 backdrop-blur hover:bg-black/70"
          aria-label="Indietro"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="m15 18-6-6 6-6" />
          </svg>
        </Link>
      </div>

      <div className="mx-auto -mt-12 max-w-3xl px-4 sm:px-6">
        <div className="relative rounded-2xl border border-line bg-surface p-5 shadow-card">
          <div className="mb-2 flex items-center justify-between">
            <OpenBadge open={r.is_open} />
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="#FFC24B">
                <path d="M12 2l2.9 6.3 6.9.7-5.1 4.6 1.4 6.8L12 17.8 5.9 20.4l1.4-6.8L2.2 9l6.9-.7L12 2z" />
              </svg>
              {Number(r.rating).toFixed(1)}
            </span>
          </div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight">
            {r.name}
          </h1>
          <p className="text-muted">{r.category}</p>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Info label="Preparazione" value={`${r.prep_time_min} min`} />
            <Info
              label="Modalità"
              value={[r.delivery && "Consegna", r.pickup && "Ritiro"].filter(Boolean).join(" · ")}
            />
            <Info label="Ordine minimo" value={r.min_order > 0 ? chf(r.min_order) : "—"} />
            <Info label="Consegna" value={r.delivery_fee > 0 ? chf(r.delivery_fee) : "Gratis"} />
          </div>
        </div>
      </div>

      {/* MENU */}
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        {!r.is_open && (
          <div className="mb-6 rounded-xl border border-bad/30 bg-bad/10 px-4 py-3 text-sm text-bad">
            Questo ristorante è attualmente chiuso. Puoi sfogliare il menu ma non
            ordinare.
          </div>
        )}

        {categories.map((cat) => {
          const items = products.filter((p) => p.category_id === cat.id);
          if (items.length === 0) return null;
          return (
            <section key={cat.id} className="mb-9">
              <h2 className="mb-3 font-display text-xl font-bold">{cat.name}</h2>
              <div className="space-y-3">
                {items.map((p) => (
                  <MenuItem
                    key={p.id}
                    product={p}
                    restaurantId={r.id}
                    disabled={!r.is_open}
                  />
                ))}
              </div>
            </section>
          );
        })}

        {uncategorized.length > 0 && (
          <section className="mb-9">
            <h2 className="mb-3 font-display text-xl font-bold">Altro</h2>
            <div className="space-y-3">
              {uncategorized.map((p) => (
                <MenuItem key={p.id} product={p} restaurantId={r.id} disabled={!r.is_open} />
              ))}
            </div>
          </section>
        )}
      </main>

      <CartDrawer />
    </>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-line bg-elevated px-3 py-2">
      <p className="text-xs text-faint">{label}</p>
      <p className="text-sm font-semibold">{value || "—"}</p>
    </div>
  );
}
