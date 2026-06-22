"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { ImageUpload } from "./ImageUpload";
import { chf } from "@/lib/format";
import type { Restaurant, MenuCategory, Product } from "@/lib/types";

type Tab = "restaurant" | "menu";

export function MenuManager() {
  const supabase = createClient();
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("menu");
  const [loading, setLoading] = useState(true);

  async function loadRestaurants() {
    const { data } = await supabase
      .from("restaurants")
      .select("*")
      .order("sort_order");
    const list = (data ?? []) as Restaurant[];
    setRestaurants(list);
    if (!selectedId && list.length) setSelectedId(list[0].id);
    setLoading(false);
  }

  useEffect(() => {
    loadRestaurants();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selected = restaurants.find((r) => r.id === selectedId) ?? null;

  async function addRestaurant() {
    const name = prompt("Nome del nuovo ristorante:");
    if (!name) return;
    const slug = name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const { data } = await supabase
      .from("restaurants")
      .insert({ name, slug, sort_order: restaurants.length + 1 })
      .select("*")
      .single();
    if (data) {
      setRestaurants((p) => [...p, data as Restaurant]);
      setSelectedId((data as Restaurant).id);
      setTab("restaurant");
    }
  }

  if (loading) return <p className="py-20 text-center text-muted">Caricamento…</p>;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-2xl font-extrabold">Menu & Ristoranti</h1>
        <button
          onClick={addRestaurant}
          className="rounded-xl bg-krunch px-4 py-2.5 text-sm font-semibold text-base hover:bg-krunch-hover"
        >
          + Nuovo ristorante
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_1fr]">
        {/* Lista ristoranti */}
        <aside className="space-y-2">
          {restaurants.map((r) => (
            <button
              key={r.id}
              onClick={() => setSelectedId(r.id)}
              className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left text-sm transition ${
                selectedId === r.id
                  ? "border-krunch/50 bg-krunch/10"
                  : "border-line bg-surface hover:border-line/80"
              }`}
            >
              <span className="font-medium">{r.name}</span>
              <span
                className={`h-2 w-2 rounded-full ${r.is_open ? "bg-ok" : "bg-faint"}`}
              />
            </button>
          ))}
        </aside>

        {/* Dettaglio */}
        <div>
          {selected && (
            <>
              <div className="mb-5 flex gap-2">
                <TabButton active={tab === "menu"} onClick={() => setTab("menu")}>
                  Menu
                </TabButton>
                <TabButton
                  active={tab === "restaurant"}
                  onClick={() => setTab("restaurant")}
                >
                  Dettagli ristorante
                </TabButton>
              </div>

              {tab === "restaurant" ? (
                <RestaurantEditor
                  restaurant={selected}
                  onSaved={loadRestaurants}
                  onDeleted={() => {
                    setSelectedId(null);
                    loadRestaurants();
                  }}
                />
              ) : (
                <MenuEditor restaurantId={selected.id} />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
        active ? "bg-elevated text-ink" : "text-muted hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}

/* ---------------- Editor ristorante ---------------- */
function RestaurantEditor({
  restaurant,
  onSaved,
  onDeleted,
}: {
  restaurant: Restaurant;
  onSaved: () => void;
  onDeleted: () => void;
}) {
  const supabase = createClient();
  const [r, setR] = useState<Restaurant>(restaurant);
  const [saving, setSaving] = useState(false);
  const [ok, setOk] = useState(false);

  useEffect(() => setR(restaurant), [restaurant]);

  function set<K extends keyof Restaurant>(k: K, v: Restaurant[K]) {
    setR((prev) => ({ ...prev, [k]: v }));
  }

  async function save() {
    setSaving(true);
    const { id, ...rest } = r;
    await supabase.from("restaurants").update(rest).eq("id", id);
    setSaving(false);
    setOk(true);
    setTimeout(() => setOk(false), 2000);
    onSaved();
  }

  async function remove() {
    if (!confirm(`Eliminare "${r.name}" e tutto il suo menu?`)) return;
    await supabase.from("restaurants").delete().eq("id", r.id);
    onDeleted();
  }

  return (
    <div className="space-y-4 rounded-2xl border border-line bg-surface p-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Text label="Nome" value={r.name} onChange={(v) => set("name", v)} />
        <Text label="Categoria" value={r.category} onChange={(v) => set("category", v)} />
        <Text label="Slug (URL)" value={r.slug} onChange={(v) => set("slug", v)} />
        <Text label="Indirizzo" value={r.address ?? ""} onChange={(v) => set("address", v)} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <ImageUpload
          label="Immagine copertina (lista)"
          value={r.cover_url}
          onChange={(v) => set("cover_url", v)}
        />
        <ImageUpload
          label="Immagine hero (scheda)"
          value={r.hero_url}
          onChange={(v) => set("hero_url", v)}
        />
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Num label="Valutazione" value={r.rating} step={0.1} onChange={(v) => set("rating", v)} />
        <Num label="Prep. (min)" value={r.prep_time_min} onChange={(v) => set("prep_time_min", v)} />
        <Num label="Ordine min." value={r.min_order} step={0.5} onChange={(v) => set("min_order", v)} />
        <Num label="Consegna" value={r.delivery_fee} step={0.5} onChange={(v) => set("delivery_fee", v)} />
      </div>

      <div className="flex flex-wrap gap-4">
        <Toggle label="Aperto" checked={r.is_open} onChange={(v) => set("is_open", v)} />
        <Toggle label="Consegna" checked={r.delivery} onChange={(v) => set("delivery", v)} />
        <Toggle label="Ritiro" checked={r.pickup} onChange={(v) => set("pickup", v)} />
      </div>

      <div className="flex items-center justify-between border-t border-line pt-4">
        <button onClick={remove} className="text-sm text-faint hover:text-bad">
          Elimina ristorante
        </button>
        <button
          onClick={save}
          disabled={saving}
          className="rounded-xl bg-krunch px-5 py-2.5 text-sm font-semibold text-base hover:bg-krunch-hover disabled:opacity-50"
        >
          {saving ? "Salvataggio…" : ok ? "Salvato ✓" : "Salva modifiche"}
        </button>
      </div>
    </div>
  );
}

/* ---------------- Editor menu (categorie + prodotti) ---------------- */
function MenuEditor({ restaurantId }: { restaurantId: string }) {
  const supabase = createClient();
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [editing, setEditing] = useState<Product | null>(null);

  async function load() {
    const [{ data: cats }, { data: prods }] = await Promise.all([
      supabase.from("menu_categories").select("*").eq("restaurant_id", restaurantId).order("sort_order"),
      supabase.from("products").select("*").eq("restaurant_id", restaurantId).order("sort_order"),
    ]);
    setCategories((cats ?? []) as MenuCategory[]);
    setProducts((prods ?? []) as Product[]);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restaurantId]);

  async function addCategory() {
    const name = prompt("Nome categoria (es. Burgers, Pizze, Bevande):");
    if (!name) return;
    await supabase.from("menu_categories").insert({
      restaurant_id: restaurantId,
      name,
      sort_order: categories.length + 1,
    });
    load();
  }

  async function deleteCategory(id: string) {
    if (!confirm("Eliminare la categoria? I prodotti resteranno senza categoria.")) return;
    await supabase.from("menu_categories").delete().eq("id", id);
    load();
  }

  function newProduct() {
    setEditing({
      id: "",
      restaurant_id: restaurantId,
      category_id: categories[0]?.id ?? null,
      name: "",
      description: "",
      price: 0,
      image_url: null,
      is_available: true,
      sort_order: products.length + 1,
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={newProduct}
          className="rounded-xl bg-krunch px-4 py-2 text-sm font-semibold text-base hover:bg-krunch-hover"
        >
          + Prodotto
        </button>
        <button
          onClick={addCategory}
          className="rounded-xl border border-line bg-surface px-4 py-2 text-sm font-medium hover:border-krunch/50"
        >
          + Categoria
        </button>
        {categories.map((c) => (
          <span
            key={c.id}
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1 text-xs"
          >
            {c.name}
            <button
              onClick={() => deleteCategory(c.id)}
              className="text-faint hover:text-bad"
              aria-label={`Elimina ${c.name}`}
            >
              ×
            </button>
          </span>
        ))}
      </div>

      <div className="space-y-2">
        {products.map((p) => (
          <div
            key={p.id}
            className="flex items-center gap-3 rounded-xl border border-line bg-surface p-3"
          >
            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-elevated">
              {p.image_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.image_url} alt="" className="h-full w-full object-cover" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">
                {p.name}{" "}
                {!p.is_available && (
                  <span className="text-xs text-faint">(non disponibile)</span>
                )}
              </p>
              <p className="truncate text-xs text-muted">
                {categories.find((c) => c.id === p.category_id)?.name ?? "Senza categoria"}
              </p>
            </div>
            <span className="font-display font-bold text-krunch">{chf(p.price)}</span>
            <button
              onClick={() => setEditing(p)}
              className="rounded-lg border border-line px-3 py-1.5 text-xs hover:border-krunch/50"
            >
              Modifica
            </button>
          </div>
        ))}
        {products.length === 0 && (
          <p className="rounded-xl border border-dashed border-line py-10 text-center text-sm text-muted">
            Nessun prodotto. Aggiungine uno per iniziare.
          </p>
        )}
      </div>

      {editing && (
        <ProductModal
          product={editing}
          categories={categories}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}
    </div>
  );
}

function ProductModal({
  product,
  categories,
  onClose,
  onSaved,
}: {
  product: Product;
  categories: MenuCategory[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const supabase = createClient();
  const [p, setP] = useState<Product>(product);
  const [saving, setSaving] = useState(false);

  function set<K extends keyof Product>(k: K, v: Product[K]) {
    setP((prev) => ({ ...prev, [k]: v }));
  }

  async function save() {
    if (!p.name.trim()) return;
    setSaving(true);
    if (p.id) {
      const { id, ...rest } = p;
      await supabase.from("products").update(rest).eq("id", id);
    } else {
      const { id, ...rest } = p;
      await supabase.from("products").insert(rest);
    }
    setSaving(false);
    onSaved();
  }

  async function remove() {
    if (!p.id) return onClose();
    if (!confirm("Eliminare questo prodotto?")) return;
    await supabase.from("products").delete().eq("id", p.id);
    onSaved();
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md space-y-4 rounded-2xl border border-line bg-surface p-6 shadow-card">
        <h3 className="font-display text-lg font-bold">
          {p.id ? "Modifica prodotto" : "Nuovo prodotto"}
        </h3>

        <Text label="Nome" value={p.name} onChange={(v) => set("name", v)} />
        <label className="block">
          <span className="mb-1 block text-xs text-faint">Descrizione</span>
          <textarea
            value={p.description ?? ""}
            onChange={(e) => set("description", e.target.value)}
            rows={2}
            className="w-full rounded-lg border border-line bg-elevated px-3 py-2 text-sm focus:border-krunch/60 focus:outline-none"
          />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <Num label="Prezzo (CHF)" value={p.price} step={0.5} onChange={(v) => set("price", v)} />
          <label className="block">
            <span className="mb-1 block text-xs text-faint">Categoria</span>
            <select
              value={p.category_id ?? ""}
              onChange={(e) => set("category_id", e.target.value || null)}
              className="w-full rounded-lg border border-line bg-elevated px-3 py-2.5 text-sm focus:border-krunch/60 focus:outline-none"
            >
              <option value="">Senza categoria</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <ImageUpload label="Foto prodotto" value={p.image_url} onChange={(v) => set("image_url", v)} />

        <Toggle
          label="Disponibile"
          checked={p.is_available}
          onChange={(v) => set("is_available", v)}
        />

        <div className="flex items-center justify-between border-t border-line pt-4">
          <button onClick={remove} className="text-sm text-faint hover:text-bad">
            {p.id ? "Elimina" : "Annulla"}
          </button>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="rounded-xl border border-line px-4 py-2 text-sm hover:border-line/80"
            >
              Chiudi
            </button>
            <button
              onClick={save}
              disabled={saving}
              className="rounded-xl bg-krunch px-5 py-2 text-sm font-semibold text-base hover:bg-krunch-hover disabled:opacity-50"
            >
              {saving ? "Salvataggio…" : "Salva"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- piccoli input riutilizzabili ---------------- */
function Text({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs text-faint">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-line bg-elevated px-3 py-2.5 text-sm focus:border-krunch/60 focus:outline-none"
      />
    </label>
  );
}

function Num({
  label,
  value,
  step = 1,
  onChange,
}: {
  label: string;
  value: number;
  step?: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs text-faint">{label}</span>
      <input
        type="number"
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        className="w-full rounded-lg border border-line bg-elevated px-3 py-2.5 text-sm focus:border-krunch/60 focus:outline-none"
      />
    </label>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="inline-flex items-center gap-2 text-sm"
    >
      <span
        className={`relative h-6 w-11 rounded-full transition ${
          checked ? "bg-krunch" : "bg-line"
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition ${
            checked ? "left-[22px]" : "left-0.5"
          }`}
        />
      </span>
      {label}
    </button>
  );
}
