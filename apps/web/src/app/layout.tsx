import type { Metadata } from "next";

import { Analytics } from "@vercel/analytics/next";
import localFont from "next/font/local";

import { cn } from "~/lib/cn";
import "~/styles/theme.css";

const title = "hi it's daniel";
const description =
  "Interaction designer pursuing an MS in Computer Engineering at NYU. Building thoughtful interfaces and systems.";

export const metadata: Metadata = {
  title: { default: title, template: "%s | Daniel" },
  description,
  metadataBase: new URL("https://nameisdaniel.com"),
  openGraph: { title, description, type: "website" },
  twitter: { card: "summary_large_image" },
};

const inter = localFont({
  src: "../../public/fonts/InterVariable.woff2",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap",
});

const geistMono = localFont({
  src: "../../public/fonts/GeistMono-Variable.woff2",
  weight: "100 900",
  variable: "--font-geist-mono",
  display: "swap",
  preload: false,
});

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={cn(inter.variable, geistMono.variable)}>
      <body>
        <div className="relative isolate">{children}</div>
        <Analytics />
      </body>
    </html>
  );
}
