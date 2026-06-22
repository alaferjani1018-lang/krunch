import type { Metadata } from "next";
import { Bricolage_Grotesque, Inter } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const body = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const brand = process.env.NEXT_PUBLIC_BRAND_NAME ?? "Krunch";
const url = process.env.NEXT_PUBLIC_SITE_URL ?? "https://krunch.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(url),
  title: {
    default: `${brand} — Ordina i tuoi piatti preferiti`,
    template: `%s · ${brand}`,
  },
  description:
    "Ordina online dai migliori ristoranti. Consegna a domicilio o ritiro in negozio, in pochi tap.",
  openGraph: {
    title: `${brand} — Ordina i tuoi piatti preferiti`,
    description:
      "Ordina online dai migliori ristoranti. Consegna a domicilio o ritiro in negozio.",
    url,
    siteName: brand,
    type: "website",
    locale: "it_CH",
  },
  twitter: {
    card: "summary_large_image",
    title: `${brand} — Ordina online`,
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="it" className={`${display.variable} ${body.variable}`}>
      <body className="font-sans antialiased bg-base text-ink min-h-screen grain">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
