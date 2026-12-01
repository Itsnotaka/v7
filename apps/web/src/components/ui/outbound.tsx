import type { ReactNode } from "react";

export function Outbound(props: { href: string; children: ReactNode }) {
  return (
    <a
      href={props.href}
      target="_blank"
      rel="noopener noreferrer"
      className="rounded-xs text-stage underline decoration-stage/40 decoration-1 underline-offset-3 focus-ring-2 outline-stage transition-colors hover:decoration-stage focus-visible:decoration-stage"
    >
      {props.children}
      <span aria-hidden="true">{"\u00a0↗"}</span>
    </a>
  );
}
