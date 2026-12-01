import type { ReactNode } from "react";

import { GeistMono } from "geist/font/mono";
import { Fraunces } from "next/font/google";

import "./picker.css";
import "./proto.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  axes: ["SOFT", "opsz"],
  display: "swap",
});

export default function MarkHeroPrototypeLayout(props: { children: ReactNode }) {
  return (
    <div className={`${fraunces.variable} ${GeistMono.variable} font-chapter-sans`}>
      {props.children}
    </div>
  );
}
