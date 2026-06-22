"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Logo } from "@/components/Logo";

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function login() {
    setError(null);
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setError("Email o password non corretti.");
      setLoading(false);
      return;
    }
    router.push("/admin");
    router.refresh();
  }

  return (
    <main className="grid min-h-screen place-items-center px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <Logo className="text-3xl" />
          <p className="mt-2 text-sm text-muted">Pannello amministratore</p>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-6 shadow-card">
          <div className="space-y-3">
            <label className="block">
              <span className="mb-1 block text-xs text-faint">Email</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && login()}
                className="w-full rounded-lg border border-line bg-elevated px-3 py-2.5 text-sm focus:border-krunch/60 focus:outline-none"
                placeholder="tu@krunch.ch"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-faint">Password</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && login()}
                className="w-full rounded-lg border border-line bg-elevated px-3 py-2.5 text-sm focus:border-krunch/60 focus:outline-none"
                placeholder="••••••••"
              />
            </label>
          </div>

          {error && (
            <p className="mt-3 rounded-lg border border-bad/30 bg-bad/10 px-3 py-2 text-sm text-bad">
              {error}
            </p>
          )}

          <button
            onClick={login}
            disabled={loading}
            className="mt-5 w-full rounded-xl bg-krunch py-3 font-semibold text-base transition hover:bg-krunch-hover disabled:opacity-50"
          >
            {loading ? "Accesso…" : "Accedi"}
          </button>
        </div>
      </div>
    </main>
  );
}
