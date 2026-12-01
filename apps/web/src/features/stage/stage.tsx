"use client";

import { usePathname } from "next/navigation";

import type { Signature } from "./signatures";

import { SignatureWall } from "./signature-wall";

export function Stage(props: { signatures: Signature[] }) {
  const pathname = usePathname();

  if (pathname === "/") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-clip bg-stage"
      >
        <div className="absolute inset-x-0 top-0 h-dvh">
          <SignatureWall signatures={props.signatures} />
        </div>
        <div className="absolute inset-x-0 top-[100dvh] h-dvh">
          <SignatureWall signatures={props.signatures} />
        </div>
      </div>
    );
  }

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 bg-stage">
      <SignatureWall signatures={props.signatures} />
    </div>
  );
}
