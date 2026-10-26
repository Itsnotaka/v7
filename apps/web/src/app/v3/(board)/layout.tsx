import type { ReactNode } from "react";

import { Board } from "~/app/v3/_components/board";
import { Sidebar } from "~/app/v3/_components/sidebar";

/**
 * The board stays mounted while `@modal` renders intercepted detail routes on top of it.
 * A hard load of the same URL skips interception and renders the `(pages)` version instead.
 */
export default function Layout({ children, modal }: { children: ReactNode; modal: ReactNode }) {
  return (
    <>
      <Board sidebar={<Sidebar />}>{children}</Board>
      {modal}
    </>
  );
}
