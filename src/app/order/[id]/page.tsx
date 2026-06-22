import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Logo } from "@/components/Logo";
import { chf } from "@/lib/format";

export const dynamic = "force-dynamic";

interface Confirmation {
  order_number: number;
  mode: "delivery" | "pickup";
  customer_name: string;
  slot_day: string;
  slot_time: string;
  subtotal: number;
  delivery_fee: number;
  total: number;
  restaurant: string | null;
  items: { name: string; quantity: number; unit_price: number }[];
}

export default async function OrderPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = createClient();
  const { data } = await supabase.rpc("get_order_confirmation", {
    oid: params.id,
  });
  if (!data) notFound();
  const o = data as Confirmation;

  return (
    <main className="mx-auto flex min-h-screen max-w-lg flex-col items-center px-4 py-12 sm:px-6">
      <Link href="/" className="mb-10">
        <Logo />
      </Link>

      <div className="w-full rounded-2xl border border-line bg-surface p-7 text-center shadow-card">
        <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-ok/15">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#38D39F" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </div>
        <h1 className="font-display text-2xl font-extrabold">Ordine ricevuto!</h1>
        <p className="mt-1 text-muted">
          Grazie {o.customer_name.split(" ")[0]}, lo stiamo preparando.
        </p>

        <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-krunch/30 bg-krunch/10 px-4 py-1.5 text-sm font-semibold text-krunch">
          Ordine #{o.order_number}
        </div>

        <div className="mt-6 space-y-1 rounded-xl border border-line bg-elevated p-4 text-left text-sm">
          <Line label="Ristorante" value={o.restaurant ?? "—"} />
          <Line label="Modalità" value={o.mode === "delivery" ? "Consegna a domicilio" : "Ritiro in negozio"} />
          <Line label="Orario" value={`${o.slot_day === "today" ? "Oggi" : "Domani"} alle ${o.slot_time}`} />
        </div>

        <div className="mt-4 rounded-xl border border-line bg-elevated p-4 text-left">
          <ul className="space-y-1.5 text-sm">
            {o.items.map((it, i) => (
              <li key={i} className="flex justify-between">
                <span className="text-muted">
                  {it.quantity}× {it.name}
                </span>
                <span>{chf(it.unit_price * it.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="my-3 border-t border-line" />
          <div className="flex justify-between text-sm text-muted">
            <span>Subtotale</span>
            <span>{chf(o.subtotal)}</span>
          </div>
          {o.delivery_fee > 0 && (
            <div className="flex justify-between text-sm text-muted">
              <span>Consegna</span>
              <span>{chf(o.delivery_fee)}</span>
            </div>
          )}
          <div className="mt-2 flex justify-between">
            <span className="font-semibold">Totale</span>
            <span className="font-display text-lg font-bold text-krunch">{chf(o.total)}</span>
          </div>
        </div>

        <Link
          href="/"
          className="mt-6 inline-block rounded-xl border border-line bg-elevated px-5 py-2.5 text-sm font-medium transition hover:border-krunch/50"
        >
          Torna alla home
        </Link>
      </div>
    </main>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-faint">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
