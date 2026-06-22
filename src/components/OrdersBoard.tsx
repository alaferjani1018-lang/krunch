"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { chf, timeAgo } from "@/lib/format";
import { OrderStatusBadge } from "@/components/StatusBadge";
import type { Order, OrderStatus } from "@/lib/types";

const COLUMNS: { key: OrderStatus; label: string }[] = [
  { key: "new", label: "Nuovi" },
  { key: "preparing", label: "In preparazione" },
  { key: "ready", label: "Pronti" },
  { key: "delivered", label: "Consegnati" },
];

const NEXT: Partial<Record<OrderStatus, OrderStatus>> = {
  new: "preparing",
  preparing: "ready",
  ready: "delivered",
};

const NEXT_LABEL: Partial<Record<OrderStatus, string>> = {
  new: "Accetta →",
  preparing: "Pronto →",
  ready: "Consegnato →",
};

export function OrdersBoard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const supabase = createClient();

    async function load() {
      const { data } = await supabase
        .from("orders")
        .select("*, order_items(*), restaurants(name)")
        .order("created_at", { ascending: false })
        .limit(100);
      setOrders((data ?? []) as Order[]);
      setLoading(false);
    }
    load();

    // Realtime: nuovi ordini + aggiornamenti stato
    const channel = supabase
      .channel("orders-board")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "orders" },
        async (payload) => {
          const { data } = await supabase
            .from("orders")
            .select("*, order_items(*), restaurants(name)")
            .eq("id", (payload.new as Order).id)
            .single();
          if (data) {
            setOrders((prev) => [data as Order, ...prev]);
            setToast(`Nuovo ordine #${(data as Order).order_number}!`);
            audioRef.current?.play().catch(() => {});
            setTimeout(() => setToast(null), 5000);
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "orders" },
        (payload) => {
          setOrders((prev) =>
            prev.map((o) =>
              o.id === (payload.new as Order).id
                ? { ...o, status: (payload.new as Order).status }
                : o
            )
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  async function setStatus(id: string, status: OrderStatus) {
    const supabase = createClient();
    // ottimistico
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status } : o))
    );
    await supabase.from("orders").update({ status }).eq("id", id);
  }

  if (loading) {
    return <p className="py-20 text-center text-muted">Caricamento ordini…</p>;
  }

  return (
    <div>
      {/* beep notifica (data URI, breve) */}
      <audio ref={audioRef} preload="auto">
        <source
          src="data:audio/wav;base64,UklGRl9vAAABXAVBVZQRAAAAAAAAA"
          type="audio/wav"
        />
      </audio>

      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-fade-up rounded-xl border border-krunch/40 bg-krunch/15 px-5 py-3 font-semibold text-krunch shadow-glow">
          🔔 {toast}
        </div>
      )}

      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold">Ordini</h1>
          <p className="text-sm text-muted">
            In tempo reale · {orders.filter((o) => o.status === "new").length} nuovi
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
        {COLUMNS.map((col) => {
          const list = orders.filter((o) => o.status === col.key);
          return (
            <div key={col.key} className="rounded-2xl border border-line bg-surface/50 p-3">
              <div className="mb-3 flex items-center justify-between px-1">
                <h2 className="text-sm font-semibold text-muted">{col.label}</h2>
                <span className="rounded-full bg-elevated px-2 py-0.5 text-xs text-muted">
                  {list.length}
                </span>
              </div>
              <div className="space-y-3">
                {list.map((o) => (
                  <OrderCard key={o.id} order={o} onAdvance={setStatus} />
                ))}
                {list.length === 0 && (
                  <p className="px-1 py-6 text-center text-xs text-faint">Vuoto</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function OrderCard({
  order: o,
  onAdvance,
}: {
  order: Order;
  onAdvance: (id: string, s: OrderStatus) => void;
}) {
  const [open, setOpen] = useState(false);
  const next = NEXT[o.status];

  return (
    <div className="rounded-xl border border-line bg-elevated p-3.5 shadow-card">
      <div className="flex items-start justify-between">
        <div>
          <p className="font-display font-bold">#{o.order_number}</p>
          <p className="text-xs text-faint">{timeAgo(o.created_at)}</p>
        </div>
        <OrderStatusBadge status={o.status} />
      </div>

      <div className="mt-2 text-sm">
        <p className="font-medium">{o.customer_name}</p>
        <p className="text-muted">{o.customer_phone}</p>
        <p className="mt-1 inline-flex items-center gap-1 text-xs text-muted">
          {o.mode === "delivery" ? "🛵 Consegna" : "🏪 Ritiro"} ·{" "}
          {o.slot_day === "today" ? "Oggi" : "Domani"} {o.slot_time}
        </p>
        {o.mode === "delivery" && o.address && (
          <p className="mt-1 text-xs text-muted">{o.address}</p>
        )}
      </div>

      <button
        onClick={() => setOpen((v) => !v)}
        className="mt-2 text-xs text-krunch hover:underline"
      >
        {open ? "Nascondi" : `${o.order_items?.length ?? 0} articoli`}
      </button>
      {open && (
        <ul className="mt-1 space-y-0.5 text-xs text-muted">
          {o.order_items?.map((it) => (
            <li key={it.id} className="flex justify-between">
              <span>{it.quantity}× {it.name}</span>
              <span>{chf(it.unit_price * it.quantity)}</span>
            </li>
          ))}
          {o.notes && <li className="pt-1 italic text-faint">“{o.notes}”</li>}
        </ul>
      )}

      <div className="mt-3 flex items-center justify-between">
        <span className="font-display font-bold text-krunch">{chf(o.total)}</span>
        <div className="flex gap-1.5">
          {o.status !== "delivered" && o.status !== "cancelled" && (
            <button
              onClick={() => onAdvance(o.id, "cancelled")}
              className="rounded-lg border border-line px-2 py-1.5 text-xs text-faint hover:border-bad/40 hover:text-bad"
            >
              Annulla
            </button>
          )}
          {next && (
            <button
              onClick={() => onAdvance(o.id, next)}
              className="rounded-lg bg-krunch px-3 py-1.5 text-xs font-semibold text-base hover:bg-krunch-hover"
            >
              {NEXT_LABEL[o.status]}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
