"use client";

import type { ReactNode } from "react";

import { usePathname } from "next/navigation";
import { Suspense } from "react";

/** v3 and v4 render signatures as a board column, so the global footer board is hidden there. */
const boardRoutes = /^\/v[34](\/|$)/;

function Gate({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return boardRoutes.test(pathname) ? null : children;
}

export function FooterBoardGate({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <Gate>{children}</Gate>
    </Suspense>
  );
}
