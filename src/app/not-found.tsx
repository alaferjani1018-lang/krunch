import Link from "next/link";
import { Logo } from "@/components/Logo";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center px-4 text-center">
      <div>
        <Logo className="text-3xl" />
        <h1 className="mt-6 font-display text-2xl font-bold">Pagina non trovata</h1>
        <p className="mt-2 text-muted">Questo contenuto non esiste o è stato spostato.</p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-xl bg-krunch px-5 py-2.5 text-sm font-semibold text-base hover:bg-krunch-hover"
        >
          Torna alla home
        </Link>
      </div>
    </main>
  );
}
