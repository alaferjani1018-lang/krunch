import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { CartLine, OrderMode } from "@/lib/types";

interface Payload {
  restaurant_id: string;
  mode: OrderMode;
  customer_name: string;
  customer_phone: string;
  address?: string;
  notes?: string;
  slot_day: string;
  slot_time: string;
  lines: CartLine[];
}

export async function POST(req: Request) {
  const body = (await req.json()) as Payload;

  // Validazioni essenziali
  if (!body.restaurant_id || !body.lines?.length) {
    return NextResponse.json({ error: "Carrello vuoto." }, { status: 400 });
  }
  if (!body.customer_name?.trim() || !body.customer_phone?.trim()) {
    return NextResponse.json(
      { error: "Nome e telefono sono obbligatori." },
      { status: 400 }
    );
  }
  if (body.mode === "delivery" && !body.address?.trim()) {
    return NextResponse.json(
      { error: "Indirizzo obbligatorio per la consegna." },
      { status: 400 }
    );
  }

  const supabase = createClient();

  // Ricalcolo importi lato server (mai fidarsi del client sui prezzi)
  const { data: products } = await supabase
    .from("products")
    .select("id, price, name")
    .in(
      "id",
      body.lines.map((l) => l.product_id)
    );

  const priceMap = new Map(
    (products ?? []).map((p) => [p.id, { price: Number(p.price), name: p.name }])
  );

  let subtotal = 0;
  const items = body.lines.map((l) => {
    const ref = priceMap.get(l.product_id);
    const unit = ref?.price ?? l.price;
    subtotal += unit * l.quantity;
    return {
      product_id: l.product_id,
      name: ref?.name ?? l.name,
      unit_price: unit,
      quantity: l.quantity,
    };
  });

  const { data: restaurant } = await supabase
    .from("restaurants")
    .select("delivery_fee, min_order, is_open")
    .eq("id", body.restaurant_id)
    .single();

  if (!restaurant?.is_open) {
    return NextResponse.json(
      { error: "Il ristorante è chiuso." },
      { status: 400 }
    );
  }
  if (subtotal < Number(restaurant.min_order)) {
    return NextResponse.json(
      { error: `Ordine minimo non raggiunto.` },
      { status: 400 }
    );
  }

  const deliveryFee =
    body.mode === "delivery" ? Number(restaurant.delivery_fee) : 0;
  const total = subtotal + deliveryFee;

  // Inserimento ordine
  const { data: order, error } = await supabase
    .from("orders")
    .insert({
      restaurant_id: body.restaurant_id,
      mode: body.mode,
      customer_name: body.customer_name.trim(),
      customer_phone: body.customer_phone.trim(),
      address: body.mode === "delivery" ? body.address?.trim() : null,
      notes: body.notes?.trim() || null,
      slot_day: body.slot_day,
      slot_time: body.slot_time,
      subtotal,
      delivery_fee: deliveryFee,
      total,
    })
    .select("id")
    .single();

  if (error || !order) {
    return NextResponse.json(
      { error: "Impossibile creare l'ordine." },
      { status: 500 }
    );
  }

  // Inserimento righe
  const { error: itemsError } = await supabase
    .from("order_items")
    .insert(items.map((it) => ({ ...it, order_id: order.id })));

  if (itemsError) {
    return NextResponse.json(
      { error: "Ordine creato ma righe non salvate." },
      { status: 500 }
    );
  }

  return NextResponse.json({ id: order.id });
}
