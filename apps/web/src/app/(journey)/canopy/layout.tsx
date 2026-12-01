import type { ReactNode } from "react";

import { GeistMono } from "geist/font/mono";
import { Fraunces } from "next/font/google";

import { Providers } from "~/components/providers";

import "@nyte-ai/ui/ui.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  axes: ["SOFT", "opsz"],
  display: "swap",
});

/**
 * Loads Fraunces and Geist Mono strictly for the /canopy hero route, and the providers its
 * guestbook signs through, which no other public page needs.
 */
export default function CanopyLayout(props: { children: ReactNode }) {
  return (
    <Providers>
      <div className={`${fraunces.variable} ${GeistMono.variable} font-chapter-sans`}>
        {props.children}
      </div>
    </Providers>
  );
}
