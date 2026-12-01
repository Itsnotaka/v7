import type { ComponentProps, ReactNode } from "react";

export function Figure(props: { caption?: string; children: ReactNode }) {
  return (
    <figure className="my-4 flex flex-col gap-3 wide:-mx-15">
      {props.children}
      {props.caption ? (
        <figcaption className="text-caption text-pretty text-type-muted">
          {props.caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

export function Table(props: ComponentProps<"table">) {
  return (
    <div className="my-2 overflow-x-auto wide:-mx-15">
      <table
        {...props}
        className="w-full min-w-120 border-collapse text-left text-ui tabular-nums"
      />
    </div>
  );
}

export function Th(props: ComponentProps<"th">) {
  return (
    <th
      {...props}
      className="border-b border-type/80 py-2 pr-4 align-bottom text-caption font-normal text-type-muted last:pr-0"
    />
  );
}

export function Td(props: ComponentProps<"td">) {
  return <td {...props} className="border-b border-rule py-2.5 pr-4 align-top last:pr-0" />;
}

const screens = [
  { name: "Desktop", detail: "Chat, Code, Studio" },
  { name: "Terminal", detail: "$ nyte" },
  { name: "Web", detail: "Browser" },
  { name: "Phone", detail: "iOS" },
] as const;

export function ServerDiagram() {
  const wires = screens
    .map((_, index) => {
      const x = ((index + 0.5) / screens.length) * 400;
      return `M${x} 0 C${x} 28 200 20 200 48`;
    })
    .join(" ");

  return (
    <div className="flex flex-col items-center bg-paper-sunk px-4 py-8 wide:p-12">
      <ul className="grid w-full grid-cols-2 gap-y-2 wide:grid-cols-4">
        {screens.map((screen) => (
          <li key={screen.name} className="px-1 wide:px-2">
            <span className="flex flex-col items-center gap-1 bg-paper px-2 py-3 text-center shadow-print">
              <span className="text-ui font-medium">{screen.name}</span>
              <span className="font-mono text-kicker text-type-muted">{screen.detail}</span>
            </span>
          </li>
        ))}
      </ul>
      <svg
        aria-hidden="true"
        viewBox="0 0 400 48"
        preserveAspectRatio="none"
        fill="none"
        className="hidden h-12 w-full text-stage wide:block"
      >
        <path d={wires} stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>
      <span aria-hidden="true" className="h-6 w-px bg-stage wide:hidden" />
      <div className="flex w-full max-w-80 flex-col items-center gap-1 bg-stage p-4 text-center text-ink">
        <span className="font-mono text-caption">nyte server</span>
        <span className="text-caption text-ink/80">
          Chats, workspace and agents. Keeps running with every window closed.
        </span>
      </div>
    </div>
  );
}
