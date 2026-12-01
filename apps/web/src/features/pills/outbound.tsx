import type { ReactNode } from "react";

/**
 * A link that leaves the site: ink-blue text with a 1px underline at 40% that firms up on hover
 * or focus, and a ↗ after it. Pills are for case studies on the site; this is for everything
 * else that goes somewhere.
 */
export function Outbound(props: { href: string; children: ReactNode }) {
  return (
    <a
      href={props.href}
      target="_blank"
      rel="noopener noreferrer"
      className="rounded-xs text-journey-blue underline decoration-journey-blue/40 decoration-1 underline-offset-3 transition-[text-decoration-color] duration-150 ease-out-cubic hover:decoration-journey-blue focus-visible:decoration-journey-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-journey-blue"
    >
      {props.children}
      <span aria-hidden="true">{"\u00a0↗"}</span>
    </a>
  );
}
