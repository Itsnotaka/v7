import type { Metadata } from "next";

import localFont from "next/font/local";

import "./globals.css";

// Latin subset of Inter 4 variable (wght + opsz), 100 KB instead of the 880 KB TTF.
// Declaring the weight range stops the browser from synthesizing bold on 600.
const inter = localFont({
  src: "./fonts/InterVariable-latin.woff2",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CV - Min Chun Fu",
  description: "Product Designer CV",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
