import type { Metadata } from "next";
import type { ReactNode } from "react";

import { name } from "~/app/v3/_lib/site";

export const metadata: Metadata = {
  title: {
    absolute: `${name} — Deck`,
    template: `%s · ${name}`,
  },
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div data-v4 className="contents">
      {children}
    </div>
  );
}
