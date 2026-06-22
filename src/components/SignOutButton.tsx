"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function SignOutButton() {
  const router = useRouter();
  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  }
  return (
    <button
      onClick={signOut}
      className="rounded-full border border-line bg-elevated px-4 py-2 text-sm text-muted transition hover:border-bad/40 hover:text-bad"
    >
      Esci
    </button>
  );
}
