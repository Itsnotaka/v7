import type { Metadata } from "next";
import type { ReactNode } from "react";

import { hand } from "./_lib/fonts";
import { name } from "./_lib/site";

export const metadata: Metadata = {
  title: {
    absolute: `${name} — Product Designer`,
    template: `%s — ${name}`,
  },
};

export default function Layout({ children }: { children: ReactNode }) {
  return <div className={`${hand.variable} contents`}>{children}</div>;
}
