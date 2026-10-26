import type { Metadata } from "next";

import { Prism } from "~/components/prism";

export const metadata: Metadata = {
  title: "Mist",
  description: "An interactive reflection revealed by touch.",
};

export default function Page() {
  return (
    <main className="fixed inset-0 z-10">
      <Prism className="h-full" />
    </main>
  );
}
