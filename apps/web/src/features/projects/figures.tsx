import type { ComponentProps, ReactNode } from "react";

import { cn } from "~/lib/cn";

/**
 * A figure in a project post: whatever it holds, stepped out of the text column to 740px where
 * the sheet has room, with a short caption under it in the muted grey.
 */
export function Figure(props: { caption?: string; className?: string; children: ReactNode }) {
  return (
    <figure className={cn("my-4 flex flex-col gap-3 min-[840px]:-mx-15", props.className)}>
      {props.children}
      {props.caption ? (
        <figcaption className="text-[13px]/5 text-pretty text-journey-text/60">
          {props.caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

/** A GFM table set for reading: hairline rows, muted heads, tabular figures, scrolls on a phone. */
export function Table(props: ComponentProps<"table">) {
  return (
    <div className="my-2 overflow-x-auto min-[840px]:-mx-15">
      <table
        {...props}
        className="w-full min-w-120 border-collapse text-left text-[14px]/5 tabular-nums"
      />
    </div>
  );
}

/** A table head cell. */
export function Th(props: ComponentProps<"th">) {
  return (
    <th
      {...props}
      className="border-b border-journey-text/80 py-2 pr-4 align-bottom text-[13px]/5 font-normal text-journey-text/60 last:pr-0"
    />
  );
}

/** A table body cell. */
export function Td(props: ComponentProps<"td">) {
  return <td {...props} className="border-b border-black/10 py-2.5 pr-4 align-top last:pr-0" />;
}

const screens = [
  { name: "Desktop", detail: "Chat, Code, Studio" },
  { name: "Terminal", detail: "$ nyte" },
  { name: "Web", detail: "Browser" },
  { name: "Phone", detail: "iOS" },
] as const;

/**
 * Nyte's shape as one figure: four screens wired to one server on your machine, which holds
 * the chats, the workspace and the agents while every window is closed.
 */
export function ServerDiagram() {
  const wires = screens
    .map((_, index) => {
      const x = ((index + 0.5) / screens.length) * 400;
      return `M${x} 0 C${x} 28 200 20 200 48`;
    })
    .join(" ");

  return (
    <div className="flex flex-col items-center border border-black/10 px-4 py-8 min-[840px]:px-12 min-[840px]:py-12">
      <ul className="grid w-full grid-cols-2 gap-y-2 min-[840px]:grid-cols-4">
        {screens.map((screen) => (
          <li key={screen.name} className="px-1 min-[840px]:px-2">
            <span className="flex flex-col items-center gap-1 border border-journey-blue/30 px-2 py-3 text-center">
              <span className="text-[14px]/5 font-medium">{screen.name}</span>
              <span className="font-mono text-[12px]/4 text-journey-text/60">{screen.detail}</span>
            </span>
          </li>
        ))}
      </ul>
      <svg
        aria-hidden="true"
        viewBox="0 0 400 48"
        preserveAspectRatio="none"
        fill="none"
        className="hidden h-12 w-full text-journey-blue min-[840px]:block"
      >
        <path d={wires} stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>
      <span aria-hidden="true" className="h-6 w-px bg-journey-blue min-[840px]:hidden" />
      <div className="flex w-full max-w-80 flex-col items-center gap-1 bg-journey-blue px-4 py-4 text-center text-journey-ink">
        <span className="font-mono text-[13px]/5">nyte server</span>
        <span className="text-[13px]/5 text-journey-ink/80">
          Chats, workspace and agents. Keeps running with every window closed.
        </span>
      </div>
    </div>
  );
}

/** A post's section heading: more room above than the writing posts, for longer reads. */
export function Heading(props: ComponentProps<"h2">) {
  return (
    <h2
      {...props}
      className="mt-10 scroll-mt-24 text-[22px]/7 font-medium tracking-[-0.015em] text-balance"
    />
  );
}
