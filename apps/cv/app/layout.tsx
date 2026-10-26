import type { Metadata } from "next";

import localFont from "next/font/local";

import "./globals.css";

const inter = localFont({ src: "./fonts/InterVariable.ttf" });

export const metadata: Metadata = {
  title: "CV - Min Chun Fu",
  description: "Product Designer CV",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={inter.className}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
