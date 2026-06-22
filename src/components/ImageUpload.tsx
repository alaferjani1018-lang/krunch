"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";

export function ImageUpload({
  value,
  onChange,
  label = "Immagine",
}: {
  value: string | null;
  onChange: (url: string) => void;
  label?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function handleFile(file: File) {
    setErr(null);
    setUploading(true);
    try {
      const supabase = createClient();
      const ext = file.name.split(".").pop();
      const path = `${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage
        .from("krunch-images")
        .upload(path, file, { upsert: false });
      if (error) throw error;
      const { data } = supabase.storage
        .from("krunch-images")
        .getPublicUrl(path);
      onChange(data.publicUrl);
    } catch {
      setErr("Upload fallito. Controlla il bucket 'krunch-images'.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <span className="mb-1 block text-xs text-faint">{label}</span>
      <div className="flex items-center gap-3">
        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-line bg-elevated">
          {value && (
            <Image src={value} alt="" fill sizes="64px" className="object-cover" />
          )}
        </div>
        <div className="flex-1 space-y-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
            }}
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="rounded-lg border border-line bg-elevated px-3 py-2 text-xs font-medium hover:border-krunch/50 disabled:opacity-50"
          >
            {uploading ? "Caricamento…" : "Carica file"}
          </button>
          <input
            type="text"
            value={value ?? ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder="…oppure incolla un URL immagine"
            className="w-full rounded-lg border border-line bg-elevated px-3 py-2 text-xs placeholder:text-faint focus:border-krunch/60 focus:outline-none"
          />
        </div>
      </div>
      {err && <p className="mt-1 text-xs text-bad">{err}</p>}
    </div>
  );
}
