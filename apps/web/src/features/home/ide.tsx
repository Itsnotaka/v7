"use client";

import type { CentralIconBaseProps } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/CentralIconBase";
import type { ComponentType } from "react";

import { IconCrossMedium } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/IconCrossMedium";
import { IconCrossSmall } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/IconCrossSmall";
import { IconFolder1 } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/IconFolder1";
import { useRef, useState } from "react";

import { cn } from "~/lib/cn";
import { useMountEffect } from "~/lib/use-mount-effect";

import type { Token } from "./ide-highlight";
import type { IdeEntry, IdeExcerpt, IdeProject } from "./ide-project";

import { highlight, toHtml } from "./ide-highlight";

type Icons = Partial<Record<string, ComponentType<CentralIconBaseProps>>>;

export const ideCard = "ide-card";

const chunk = 40;

const shortest = 160;

const sources = new Map<string, Promise<string>>();

function source(path: string) {
  let pending = sources.get(path);
  if (!pending) {
    pending = fetch(`/source/${path}`).then((response) =>
      response.ok ? response.text() : Promise.reject(new Error(`${response.status} ${path}`)),
    );
    sources.set(path, pending);
  }

  return pending;
}

export function IdeCard(props: {
  project: IdeProject;
  icons: Icons;
  open: boolean;
  onClose: (via: string) => void;
}) {
  const { project } = props;
  const hero = project.hero.path;
  const card = useRef<HTMLElement>(null);
  const [tabs, setTabs] = useState<string[]>([hero]);
  const [active, setActive] = useState(hero);
  const [explorer, setExplorer] = useState(false);
  const [expanded, setExpanded] = useState(() => new Set(ancestors(hero)));

  const close = (via: string) => {
    if (card.current?.contains(document.activeElement)) pillOf(card.current)?.focus();
    props.onClose(via);
  };

  const open = (path: string) => {
    setTabs((now) => (now.includes(path) ? now : [...now, path]));
    setActive(path);
    setExpanded(new Set([...expanded, ...ancestors(path)]));
    setExplorer(false);
  };

  const closeTab = (path: string) => {
    const left = tabs.filter((tab) => tab !== path);
    setTabs(left);
    if (active === path) setActive(left.at(-1) ?? hero);
  };

  const toggleFolder = (path: string) => {
    const next = new Set(expanded);
    if (!next.delete(path)) next.add(path);
    setExpanded(next);
  };

  const language = active.endsWith(".css") ? "CSS" : active.endsWith(".ts") ? "TypeScript" : "TSX";
  const reveal =
    "opacity-0 transition-opacity duration-100 group-data-open/card:opacity-100 group-data-open/card:delay-150 group-data-open/card:duration-200 motion-reduce:delay-0";

  return (
    <section
      ref={(element) => {
        card.current = element;
        const stop = element ? follow(element) : undefined;

        return () => {
          card.current = null;
          stop?.();
        };
      }}
      id={ideCard}
      aria-label="Source"
      data-open={props.open ? "" : undefined}
      inert={!props.open}
      className="group/card @container/card invisible absolute -inset-x-3 top-full z-20 mx-auto mt-4 grid max-w-200 scale-12 grid-rows-[auto_minmax(0,1fr)] overflow-hidden rounded-xl border border-rule bg-paper text-left font-mono text-caption text-type opacity-0 shadow-paper transition-[scale,opacity,visibility] duration-200 ease-out-cubic data-open:visible data-open:scale-100 data-open:opacity-100 data-open:duration-400 data-open:ease-open motion-reduce:scale-100"
    >
      {props.open ? <Escape onEscape={() => close("escape")} /> : null}
      <header
        data-head=""
        className={cn("flex items-center gap-1 border-b border-rule p-1", reveal)}
      >
        <button
          type="button"
          aria-expanded={explorer}
          aria-controls="ide-files"
          onClick={() => setExplorer(!explorer)}
          className="flex shrink-0 items-center gap-1.5 rounded-md px-2 py-0.5 text-type-muted focus-ring-2 outline-stage hover:bg-paper-sunk hover:text-type aria-expanded:bg-paper-sunk aria-expanded:text-type"
        >
          <IconFolder1 ariaHidden size={14} />
          Files
        </button>
        <div
          role="tablist"
          aria-label="Open files"
          className="flex min-w-0 flex-1 [scrollbar-width:none] gap-1 overflow-x-auto"
        >
          {tabs.map((tab) => {
            const name = tab.split("/").at(-1);
            const current = tab === active && !explorer;

            return (
              <div
                key={tab}
                data-active={current ? "" : undefined}
                className="flex shrink-0 items-center rounded-md text-type-muted data-active:bg-paper-sunk data-active:text-type"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={current}
                  aria-controls="ide-body"
                  onClick={() => {
                    setActive(tab);
                    setExplorer(false);
                  }}
                  className="py-0.5 pr-2 pl-2 focus-ring-2 outline-stage hover:text-type"
                >
                  {name}
                </button>
                {tab === hero ? null : (
                  <button
                    type="button"
                    aria-label={`Close ${name}`}
                    onClick={() => closeTab(tab)}
                    className="-ml-1 flex size-6 items-center justify-center rounded-md focus-ring-2 outline-stage hover:text-type"
                  >
                    <IconCrossSmall ariaHidden size={12} />
                  </button>
                )}
              </div>
            );
          })}
        </div>
        <span className="hidden shrink-0 px-2 text-kicker text-type-muted tabular-nums @lg/card:inline">
          {active === hero ? `Ln ${project.hero.rows[0]?.line ?? 1} · ${language}` : language}
          {" · "}Next.js {project.next}
        </span>
        <button
          type="button"
          aria-label="Close the editor"
          title="Close (Esc)"
          onClick={() => close("close")}
          className="flex size-7 shrink-0 items-center justify-center rounded-md text-type-muted focus-ring-2 outline-stage hover:bg-paper-sunk hover:text-type"
        >
          <IconCrossMedium ariaHidden size={16} />
        </button>
      </header>

      <div
        id="ide-body"
        data-body=""
        tabIndex={0}
        aria-label={explorer ? "Files" : (active.split("/").at(-1) ?? "Editor")}
        className={cn("min-h-0 overflow-auto py-2 text-listing focus-ring-2 outline-stage", reveal)}
      >
        {explorer ? (
          <nav id="ide-files" aria-label="Files">
            <Tree
              entries={project.tree}
              depth={0}
              expanded={expanded}
              active={active}
              onFolder={toggleFolder}
              onFile={open}
            />
          </nav>
        ) : active === hero ? (
          <HeroCode excerpt={project.hero} icons={props.icons} />
        ) : (
          <Pane key={active} path={active} />
        )}
      </div>
    </section>
  );
}

function follow(card: HTMLElement) {
  const spare = card.parentElement;
  const sheet = spare?.offsetParent;
  if (!spare || !(sheet instanceof HTMLElement)) return undefined;
  let natural = 0;

  const fit = () => {
    const head = card.querySelector<HTMLElement>("[data-head]");
    const body = card.querySelector<HTMLElement>("[data-body]");
    if (head && body?.querySelector("[data-hero]")) {
      natural = head.offsetHeight + body.scrollHeight + card.offsetHeight - card.clientHeight;
    }
    const floor = sheet.clientHeight - Number.parseFloat(getComputedStyle(sheet).paddingBottom);
    const room = floor - spare.offsetTop - card.offsetTop;
    card.style.height = `${Math.round(Math.max(Math.min(room, natural || room), shortest))}px`;

    const pill = pillOf(card);
    if (pill) {
      const x = pill.offsetLeft + pill.offsetWidth / 2 - card.offsetLeft;
      const y = pill.offsetTop + pill.offsetHeight / 2 - card.offsetTop;
      card.style.transformOrigin = `${Math.round(x)}px ${Math.round(y)}px`;
    }
  };

  const observer = new ResizeObserver(fit);
  observer.observe(sheet);
  observer.observe(spare);
  const heading = spare.querySelector("h1");
  if (heading) observer.observe(heading);

  const hot = (link: string | null | undefined) => {
    for (const element of spare.querySelectorAll("[data-hot]")) element.removeAttribute("data-hot");
    if (!link || !card.hasAttribute("data-open")) return;
    for (const element of spare.querySelectorAll(
      `[data-keyword="${link}"], [data-link="${link}"]`,
    )) {
      element.setAttribute("data-hot", "");
    }
  };
  const over = (event: Event) => {
    const target =
      event.target instanceof Element ? event.target.closest("[data-keyword], [data-link]") : null;
    hot(target?.getAttribute("data-keyword") ?? target?.getAttribute("data-link"));
  };
  const out = () => hot(undefined);
  spare.addEventListener("pointerover", over);
  spare.addEventListener("focusin", over);
  spare.addEventListener("pointerleave", out);
  spare.addEventListener("focusout", out);

  return () => {
    observer.disconnect();
    spare.removeEventListener("pointerover", over);
    spare.removeEventListener("focusin", over);
    spare.removeEventListener("pointerleave", out);
    spare.removeEventListener("focusout", out);
    out();
  };
}

function pillOf(card: HTMLElement) {
  return card.parentElement?.querySelector<HTMLElement>(`[aria-controls="${ideCard}"]`) ?? null;
}

function Escape(props: { onEscape: () => void }) {
  useMountEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") props.onEscape();
    };
    window.addEventListener("keydown", key);

    return () => window.removeEventListener("keydown", key);
  });

  return null;
}

function HeroCode(props: { excerpt: IdeExcerpt; icons: Icons }) {
  return (
    <div data-hero="">
      {props.excerpt.rows.map((row) => {
        const fold = row.fold;
        const Icon = fold?.icon ? props.icons[fold.icon] : undefined;

        return (
          <div
            key={row.line}
            data-link={fold?.link}
            className="flex transition-colors duration-150 data-hot:bg-stage/8"
          >
            <span
              aria-hidden="true"
              className="w-10 shrink-0 pr-3 text-right text-type-muted/50 tabular-nums select-none"
            >
              {row.line}
            </span>
            <code
              style={{ "--hang": `${row.text.length - row.text.trimStart().length + 2}ch` }}
              className="min-w-0 pr-3 pl-(--hang) -indent-(--hang) wrap-break-word whitespace-pre-wrap"
            >
              <span dangerouslySetInnerHTML={{ __html: html(row.text) }} />
              {fold ? (
                <>
                  <wbr />
                  <span
                    title={`Lines ${row.line + 1}–${fold.to - 1}`}
                    className="rounded-sm bg-stage/10 px-[0.25em] whitespace-nowrap text-stage"
                  >
                    {Icon ? (
                      <Icon
                        ariaHidden
                        mode="raw"
                        size="1em"
                        className="mr-[0.2em] inline align-[-0.125em] *:stroke-2 *:[vector-effect:non-scaling-stroke]"
                      />
                    ) : null}
                    {fold.inner}
                  </span>
                  <wbr />
                  <span
                    className="whitespace-nowrap"
                    dangerouslySetInnerHTML={{ __html: html(fold.tail) }}
                  />
                </>
              ) : null}
            </code>
          </div>
        );
      })}
    </div>
  );
}

function html(text: string) {
  return toHtml(highlight(text)[0] ?? []);
}

function Tree(props: {
  entries: readonly IdeEntry[];
  depth: number;
  expanded: ReadonlySet<string>;
  active: string;
  onFolder: (path: string) => void;
  onFile: (path: string) => void;
}) {
  return (
    <ul>
      {props.entries.map((entry) => {
        const open = props.expanded.has(entry.path);

        return (
          <li key={entry.path}>
            <button
              type="button"
              aria-expanded={entry.children ? open : undefined}
              aria-current={entry.path === props.active ? "page" : undefined}
              onClick={() => (entry.children ? props.onFolder : props.onFile)(entry.path)}
              style={{ paddingLeft: `${0.75 + props.depth * 0.75}rem` }}
              className="flex w-full items-center gap-1.5 truncate py-0.5 pr-2 text-left text-type-muted focus-ring-2 outline-stage hover:bg-paper-sunk hover:text-type aria-[current=page]:bg-paper-sunk aria-[current=page]:text-type"
            >
              <span aria-hidden="true" className="w-3 shrink-0 text-type-muted/60">
                {entry.children ? (open ? "▾" : "▸") : ""}
              </span>
              {entry.name}
            </button>
            {entry.children && open ? (
              <Tree {...props} entries={entry.children} depth={props.depth + 1} />
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

function Pane(props: { path: string }) {
  const [text, setText] = useState<string>();

  useMountEffect(() => {
    let live = true;
    source(props.path).then(
      (loaded) => live && setText(loaded),
      () => live && setText(""),
    );

    return () => {
      live = false;
    };
  });

  return text === undefined ? null : <Code lines={highlight(text)} />;
}

function Code(props: { lines: Token[][] }) {
  const chunks: Token[][][] = [];
  for (let at = 0; at < props.lines.length; at += chunk) {
    chunks.push(props.lines.slice(at, at + chunk));
  }

  return (
    <div className="w-max min-w-full">
      {chunks.map((lines, at) => (
        <div key={at} className="[content-visibility:auto]">
          {lines.map((line, row) => (
            <div key={row} className="flex whitespace-pre">
              <span
                aria-hidden="true"
                className="w-10 shrink-0 pr-3 text-right text-type-muted/50 tabular-nums select-none"
              >
                {at * chunk + row + 1}
              </span>
              <code className="pr-4" dangerouslySetInnerHTML={{ __html: toHtml(line) }} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function ancestors(path: string) {
  const parts = path.split("/");

  return parts.slice(0, -1).map((_, at) => parts.slice(0, at + 1).join("/"));
}
