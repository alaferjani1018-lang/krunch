"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { createClient } from "@/lib/supabase/client";
import { chf } from "@/lib/format";
import { Header } from "@/components/Header";
import type { OrderMode, Restaurant } from "@/lib/types";

const TIME_SLOTS = [
  "12:00", "12:30", "13:00", "13:30",
  "19:00", "19:30", "20:00", "20:30", "21:00",
];

export default function CheckoutPage() {
  const router = useRouter();
  const { restaurantId, lines, subtotal, clear } = useCart();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);

  const [mode, setMode] = useState<OrderMode>("delivery");
  const [day, setDay] = useState("today");
  const [time, setTime] = useState(TIME_SLOTS[4]);
  const [form, setForm] = useState({
    customer_name: "",
    customer_phone: "",
    address: "",
    notes: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!restaurantId) return;
    const supabase = createClient();
    supabase
      .from("restaurants")
      .select("*")
      .eq("id", restaurantId)
      .single()
      .then(({ data }) => {
        if (data) {
          setRestaurant(data as Restaurant);
          // imposta modalità di default in base alla disponibilità
          if (!data.delivery && data.pickup) setMode("pickup");
        }
      });
  }, [restaurantId]);

  if (lines.length === 0) {
    return (
      <>
        <Header />
        <div className="mx-auto max-w-md px-4 py-24 text-center">
          <p className="text-muted">Il carrello è vuoto.</p>
          <Link href="/" className="mt-3 inline-block font-medium text-krunch hover:underline">
            Torna ai ristoranti
          </Link>
        </div>
      </>
    );
  }

  const deliveryFee =
    mode === "delivery" && restaurant ? Number(restaurant.delivery_fee) : 0;
  const total = subtotal + deliveryFee;
  const belowMin = restaurant ? subtotal < Number(restaurant.min_order) : false;

  async function submit() {
    setError(null);
    if (!form.customer_name.trim() || !form.customer_phone.trim()) {
      setError("Inserisci nome e telefono.");
      return;
    }
    if (mode === "delivery" && !form.address.trim()) {
      setError("Inserisci l'indirizzo di consegna.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          restaurant_id: restaurantId,
          mode,
          slot_day: day,
          slot_time: time,
          ...form,
          lines,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Errore nell'invio dell'ordine.");
        setLoading(false);
        return;
      }
      clear();
      router.push(`/order/${json.id}`);
    } catch {
      setError("Errore di rete. Riprova.");
      setLoading(false);
    }
  }

  const canDelivery = restaurant?.delivery ?? true;
  const canPickup = restaurant?.pickup ?? true;

  return (
    <>
      <Header />
      <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
        <Link href="/" className="text-sm text-muted hover:text-ink">
          ← Continua a ordinare
        </Link>
        <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight">
          Completa l&apos;ordine
        </h1>

        {/* Modalità */}
        <div className="mt-6">
          <p className="mb-2 text-sm font-semibold text-muted">Come lo vuoi?</p>
          <div className="grid grid-cols-2 gap-3">
            <ModeButton
              active={mode === "delivery"}
              disabled={!canDelivery}
              onClick={() => setMode("delivery")}
              title="Consegna"
              sub={deliveryFee > 0 ? chf(restaurant!.delivery_fee) : "Gratis"}
            />
            <ModeButton
              active={mode === "pickup"}
              disabled={!canPickup}
              onClick={() => setMode("pickup")}
              title="Ritiro"
              sub={restaurant?.address ?? "In negozio"}
            />
          </div>
        </div>

        {/* Fascia oraria */}
        <div className="mt-6">
          <p className="mb-2 text-sm font-semibold text-muted">Quando?</p>
          <div className="mb-3 flex gap-2">
            {[
              { k: "today", l: "Oggi" },
              { k: "tomorrow", l: "Domani" },
            ].map((d) => (
              <button
                key={d.k}
                onClick={() => setDay(d.k)}
                className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                  day === d.k
                    ? "border-krunch bg-krunch text-base"
                    : "border-line bg-surface text-muted hover:text-ink"
                }`}
              >
                {d.l}
              </button>
            ))}
          </div>
          <div className="no-scrollbar flex gap-2 overflow-x-auto">
            {TIME_SLOTS.map((t) => (
              <button
                key={t}
                onClick={() => setTime(t)}
                className={`shrink-0 rounded-lg border px-3 py-2 text-sm transition ${
                  time === t
                    ? "border-krunch bg-krunch/15 text-krunch"
                    : "border-line bg-surface text-muted hover:text-ink"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Dati cliente */}
        <div className="mt-6 space-y-3">
          <p className="text-sm font-semibold text-muted">I tuoi dati</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field
              label="Nome e cognome"
              value={form.customer_name}
              onChange={(v) => setForm({ ...form, customer_name: v })}
              placeholder="Mario Rossi"
            />
            <Field
              label="Telefono"
              value={form.customer_phone}
              onChange={(v) => setForm({ ...form, customer_phone: v })}
              placeholder="+41 79 123 45 67"
              type="tel"
            />
          </div>
          {mode === "delivery" && (
            <Field
              label="Indirizzo di consegna"
              value={form.address}
              onChange={(v) => setForm({ ...form, address: v })}
              placeholder="Rue du Marché 12, 1204 Genève"
            />
          )}
          <Field
            label="Note (opzionale)"
            value={form.notes}
            onChange={(v) => setForm({ ...form, notes: v })}
            placeholder={mode === "delivery" ? "Citofono, piano, indicazioni per il rider…" : "Allergie, richieste particolari…"}
          />
        </div>

        {/* Riepilogo */}
        <div className="mt-6 rounded-2xl border border-line bg-surface p-5">
          <h2 className="mb-3 font-display text-lg font-bold">Riepilogo</h2>
          <ul className="space-y-2 text-sm">
            {lines.map((l) => (
              <li key={l.product_id} className="flex justify-between">
                <span className="text-muted">
                  {l.quantity}× {l.name}
                </span>
                <span>{chf(l.price * l.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="my-3 border-t border-line" />
          <Row label="Subtotale" value={chf(subtotal)} />
          {mode === "delivery" && <Row label="Consegna" value={chf(deliveryFee)} />}
          <div className="mt-2 flex justify-between">
            <span className="font-semibold">Totale</span>
            <span className="font-display text-xl font-bold text-krunch">{chf(total)}</span>
          </div>
          {belowMin && restaurant && (
            <p className="mt-3 rounded-lg bg-warn/10 px-3 py-2 text-xs text-warn">
              Ordine minimo {chf(restaurant.min_order)}. Aggiungi ancora{" "}
              {chf(Number(restaurant.min_order) - subtotal)}.
            </p>
          )}
        </div>

        {error && (
          <p className="mt-4 rounded-lg border border-bad/30 bg-bad/10 px-3 py-2 text-sm text-bad">
            {error}
          </p>
        )}

        <button
          onClick={submit}
          disabled={loading || belowMin}
          className="mt-5 w-full rounded-xl bg-krunch py-4 text-center font-semibold text-base transition hover:bg-krunch-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Invio in corso…" : `Conferma ordine · ${chf(total)}`}
        </button>
        <p className="mt-3 text-center text-xs text-faint">
          Pagamento al ritiro/consegna. I pagamenti online (SumUp) arrivano nella prossima versione.
        </p>
      </main>
    </>
  );
}

function ModeButton({
  active,
  disabled,
  onClick,
  title,
  sub,
}: {
  active: boolean;
  disabled?: boolean;
  onClick: () => void;
  title: string;
  sub: string;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`rounded-xl border p-4 text-left transition disabled:cursor-not-allowed disabled:opacity-40 ${
        active
          ? "border-krunch bg-krunch/10"
          : "border-line bg-surface hover:border-krunch/40"
      }`}
    >
      <p className="font-semibold">{title}</p>
      <p className="truncate text-xs text-muted">{sub}</p>
    </button>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs text-faint">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-line bg-elevated px-3 py-2.5 text-sm text-ink placeholder:text-faint focus:border-krunch/60 focus:outline-none"
      />
    </label>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-muted">{label}</span>
      <span>{value}</span>
    </div>
  );
}
