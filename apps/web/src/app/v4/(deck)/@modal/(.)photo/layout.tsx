import type { ReactNode } from "react";

import { Panel } from "~/app/v4/_components/panel";

export default function Layout({ children }: { children: ReactNode }) {
  return <Panel>{children}</Panel>;
}
