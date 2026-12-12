import type { Metadata, Viewport } from "next";
import { Fraunces } from "next/font/google";
import "./globals.css";

// One typeface for the whole site.
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin", "latin-ext", "vietnamese"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  display: "swap",
});

const title = "Phin Việt Coffee — A little taste of Vietnam";
const description =
  "Vietnamese coffee, pho and banh mi in San Jose del Monte, Bulacan. Browse the menu and order. Open daily 11AM–11PM.";

export const metadata: Metadata = {
  // Set NEXT_PUBLIC_SITE_URL to your real domain once you have one.
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ??
      (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000"),
  ),
  title,
  description,
  applicationName: "Phin Việt Coffee",
  keywords: ["Phin Việt", "Vietnamese coffee", "phin coffee", "pho", "banh mi", "San Jose del Monte", "Bulacan"],
  openGraph: {
    type: "website",
    siteName: "Phin Việt Coffee",
    title,
    description,
    locale: "en_PH",
  },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = { themeColor: "#f7f1e5" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fraunces.variable}>
      <body>{children}</body>
    </html>
  );
}
