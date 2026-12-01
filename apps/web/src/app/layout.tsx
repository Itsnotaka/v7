import type { Metadata } from "next";
import type * as React from "react";

import { Analytics } from "@vercel/analytics/next";
import localFont from "next/font/local";

import "../styles/theme.css";

const title = "Daniel — Product Designer";
const description =
  "Product Designer pursuing MS in Computer Engineering at NYU. Building thoughtful interfaces and systems.";

export const metadata: Metadata = {
  title: { default: title, template: "%s | Daniel" },
  description,
  metadataBase: new URL("https://nameisdaniel.com"),
  openGraph: { title, description, type: "website" },
  twitter: { card: "summary_large_image" },
};

const sans = localFont({
  src: [
    {
      path: "../../public/fonts/InterVariable.woff2",
      style: "normal",
      weight: "100 900",
    },
  ],
  variable: "--font-inter",
  display: "swap",
});

const geistMono = localFont({
  src: [
    { path: "../../public/fonts/GeistMono-Variable.woff2", style: "normal", weight: "100 900" },
  ],
  variable: "--font-geist-mono",
  display: "swap",
  preload: false,
});

const mono = localFont({
  src: [
    {
      path: "../../public/fonts/BerkeleyMono-Regular.woff2",
      style: "normal",
      weight: "400",
    },
    {
      path: "../../public/fonts/BerkeleyMono-Oblique.woff2",
      style: "italic",
      weight: "400",
    },
    {
      path: "../../public/fonts/BerkeleyMono-Bold.woff2",
      style: "normal",
      weight: "700",
    },
    {
      path: "../../public/fonts/BerkeleyMono-Bold-Oblique.woff2",
      style: "italic",
      weight: "700",
    },
  ],
  variable: "--font-berkeley-mono",
  display: "swap",
  preload: false,
});

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { DevDials } =
    process.env.NODE_ENV === "development"
      ? await import("~/components/dev-dials")
      : { DevDials: () => null };

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${sans.variable} ${mono.variable} ${geistMono.variable}`}
    >
      <body className="antialiased">
        <div className="isolate">{children}</div>
        <DevDials />
        <Analytics />
      </body>
    </html>
  );
}
