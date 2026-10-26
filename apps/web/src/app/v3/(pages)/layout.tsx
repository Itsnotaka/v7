import type { ReactNode } from "react";

import { Suspense } from "react";

import { PagesNav, PagesNavList } from "~/app/v3/_components/pages-nav";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-v3-canvas text-v3-fg">
      <Suspense fallback={<PagesNavList pathname={null} />}>
        <PagesNav />
      </Suspense>
      <main className="mx-auto w-full max-w-3xl px-6 pt-12 pb-24 md:pt-16">{children}</main>
    </div>
  );
}
