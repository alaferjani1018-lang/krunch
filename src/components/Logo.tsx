export function Logo({ className = "" }: { className?: string }) {
  const brand = process.env.NEXT_PUBLIC_BRAND_NAME ?? "Krunch";
  return (
    <span
      className={`font-display font-extrabold tracking-tight text-2xl ${className}`}
    >
      {brand.slice(0, -1)}
      <span className="text-krunch">{brand.slice(-1)}</span>
      <span className="text-krunch">.</span>
    </span>
  );
}
