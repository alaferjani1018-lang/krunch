import type { OrderStatus } from "@/lib/types";

const ORDER_MAP: Record<OrderStatus, { label: string; cls: string }> = {
  new: { label: "Nuovo", cls: "bg-krunch/15 text-krunch border-krunch/30" },
  preparing: { label: "In preparazione", cls: "bg-warn/15 text-warn border-warn/30" },
  ready: { label: "Pronto", cls: "bg-ok/15 text-ok border-ok/30" },
  delivered: { label: "Consegnato", cls: "bg-white/5 text-muted border-line" },
  cancelled: { label: "Annullato", cls: "bg-bad/10 text-bad border-bad/30" },
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const s = ORDER_MAP[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${s.cls}`}
    >
      {status === "new" && (
        <span className="h-1.5 w-1.5 rounded-full bg-krunch animate-pulse-dot" />
      )}
      {s.label}
    </span>
  );
}

export function OpenBadge({ open }: { open: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium backdrop-blur ${
        open ? "bg-ok/15 text-ok" : "bg-black/50 text-muted"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${open ? "bg-ok" : "bg-faint"}`}
      />
      {open ? "Aperto" : "Chiuso"}
    </span>
  );
}
