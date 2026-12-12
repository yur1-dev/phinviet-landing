import type { Metadata } from "next";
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

export const metadata: Metadata = {
  title: "Phin Việt — Vietnamese Coffee & Culture",
  description:
    "Phin Việt Coffee, San Jose del Monte, Bulacan. Egg coffee, phin-brewed classics, pho and banh mi. Open daily 11AM–11PM.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fraunces.variable}>
      <body>{children}</body>
    </html>
  );
}
