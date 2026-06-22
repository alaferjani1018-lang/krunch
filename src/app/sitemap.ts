import type { MetadataRoute } from "next";
import { createClient } from "@/lib/supabase/server";

const url = process.env.NEXT_PUBLIC_SITE_URL ?? "https://krunch.vercel.app";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = createClient();
  const { data } = await supabase.from("restaurants").select("slug");

  const restaurantUrls = (data ?? []).map((r) => ({
    url: `${url}/restaurant/${r.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  return [
    { url, lastModified: new Date(), changeFrequency: "daily", priority: 1 },
    ...restaurantUrls,
  ];
}
