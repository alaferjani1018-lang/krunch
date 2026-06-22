import type { MetadataRoute } from "next";

const url = process.env.NEXT_PUBLIC_SITE_URL ?? "https://krunch.vercel.app";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/admin" },
    sitemap: `${url}/sitemap.xml`,
  };
}
