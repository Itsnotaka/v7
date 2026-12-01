"use client";

import type { ReactNode } from "react";

import { BubbleContent } from "@nyte-ai/ui/bubble";
import { Button } from "@nyte-ai/ui/button";
import { Collapsible } from "@nyte-ai/ui/collapsible";
import { Message } from "@nyte-ai/ui/message";
import { Tooltip, TooltipContent, TooltipTrigger } from "@nyte-ai/ui/tooltip";
import { useRef, useState } from "react";

import { cn } from "~/lib/cn";

import type { DiffLine } from "./nyte-script";

import {
  BG_BASE,
  BG_ELEVATED,
  BG_MUTED,
  BORDER,
  ENTER,
  FOCUS_RING,
  MONO,
  SHIMMER,
  TEXT_PRIMARY,
  TEXT_QUATERNARY,
  TEXT_SECONDARY,
  TEXT_TERTIARY,
  tone,
} from "./nyte-ui";

const COLOR_EASE = "transition-colors duration-100 ease-out motion-reduce:transition-none";

const PANEL =
  "h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-150 ease-(--nyte-easing-out-quint) data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none";

const PANEL_MS = 160;

const STICKY_PROMPT_PX = 52;

function reducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function revealOpened(element: HTMLElement | null) {
  window.setTimeout(
    () => {
      const viewport = element?.closest<HTMLElement>('[data-slot="message-scroller-viewport"]');

      if (element == null || viewport == null) return;
      const box = element.getBoundingClientRect();
      const port = viewport.getBoundingClientRect();
      const below = box.bottom - port.bottom + 12;
      const room = box.top - port.top - STICKY_PROMPT_PX;
      const by = Math.min(below, room);

      if (by > 0) {
        viewport.scrollBy({ top: by, behavior: reducedMotion() ? "auto" : "smooth" });
      }
    },
    reducedMotion() ? 0 : PANEL_MS,
  );
}

export function ChangeStats(props: { added: number; removed?: number }) {
  return (
    <span
      aria-label={`${String(props.added)} added, ${String(props.removed ?? 0)} removed`}
      className="inline-flex shrink-0 items-center gap-1.5 tabular-nums"
    >
      {props.added > 0 ? (
        <span className={cn(tone.success, "text-(--nyte-theme-100)")}>+{props.added}</span>
      ) : null}
      {props.removed !== undefined && props.removed > 0 ? (
        <span className={cn(tone.danger, "text-(--nyte-theme-100)")}>-{props.removed}</span>
      ) : null}
    </span>
  );
}

export function ToolLine(props: {
  verb: string;
  detail: string;
  running?: boolean;
  stats?: ReactNode;
  label: string;
  children?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const content = (
    <>
      <span
        className={cn(
          "shrink-0",
          TEXT_SECONDARY,
          COLOR_EASE,
          props.children !== undefined && "group-hover/line:text-(--nyte-content-primary)",
          props.running && SHIMMER,
        )}
      >
        {props.verb}
      </span>
      <span
        className={cn(
          "min-w-0 truncate",
          TEXT_TERTIARY,
          COLOR_EASE,
          props.children !== undefined && "group-hover/line:text-(--nyte-content-secondary)",
        )}
      >
        {props.detail}
      </span>
      {props.stats}
    </>
  );

  if (props.children === undefined || props.running) {
    return (
      <div className={cn("flex min-h-[22px] min-w-0 items-center gap-1 whitespace-nowrap", ENTER)}>
        {content}
      </div>
    );
  }

  return (
    <Collapsible.Root
      ref={root}
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) revealOpened(root.current);
      }}
      className={cn("flex min-w-0 flex-col", ENTER)}
    >
      <Collapsible.Trigger
        variant="plain"
        aria-label={`${open ? "Hide" : "Show"} ${props.label}`}
        className={cn(
          "group/line flex min-h-[22px] w-full min-w-0 cursor-pointer items-center gap-1 rounded-[4px] text-left whitespace-nowrap",
          FOCUS_RING,
        )}
      >
        {content}
        <Collapsible.Chevron
          size={12}
          className={cn(
            "opacity-0 group-hover/line:opacity-100 group-focus-visible/line:opacity-100 group-data-panel-open/line:opacity-100",
            TEXT_QUATERNARY,
            "transition-[opacity,rotate,transform,color] duration-100 motion-reduce:transition-none",
          )}
        />
      </Collapsible.Trigger>
      <Collapsible.Panel className={PANEL}>
        <div className="pt-0.5 pb-1">{props.children}</div>
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}

export function OutputBlock(props: { command: string; output: string }) {
  return (
    <div
      className={cn(
        "rounded-[6px] px-2 py-1.5 text-[10.5px] leading-[15px] whitespace-pre",
        BG_MUTED,
        MONO,
        TEXT_SECONDARY,
      )}
    >
      <div className="overflow-x-auto">
        <div className={TEXT_TERTIARY}>$ {props.command}</div>
        {props.output}
      </div>
    </div>
  );
}

export function DiffBlock(props: { path: string; lines: readonly DiffLine[] }) {
  return (
    <div className={cn("overflow-hidden rounded-[6px] border", BORDER, BG_BASE)}>
      <div
        className={cn(
          "flex items-center gap-1.5 border-b px-2 py-1 text-[11px]",
          BORDER,
          TEXT_SECONDARY,
        )}
      >
        <span className="truncate">{props.path}</span>
      </div>
      <div className={cn("overflow-x-auto py-0.5 text-[10.5px] leading-[15px]", MONO)}>
        {props.lines.map((line, index) => (
          <div
            key={index}
            className={cn(
              "flex min-w-max pr-3 whitespace-pre",
              line.kind === "add" && cn(tone.success, "bg-(--nyte-theme-15)"),
              line.kind === "hunk" && cn(BG_MUTED, TEXT_TERTIARY),
              line.kind === "context" && TEXT_SECONDARY,
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "w-4 shrink-0 text-center select-none",
                line.kind === "add" ? "text-(--nyte-theme-100)" : TEXT_QUATERNARY,
              )}
            >
              {line.kind === "add" ? "+" : line.kind === "hunk" ? "" : " "}
            </span>
            <span className={line.kind === "add" ? "text-(--nyte-theme-120)" : undefined}>
              {line.text || " "}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function StepGroup(props: {
  verb: string;
  detail?: string;
  stats?: ReactNode;
  running?: boolean;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(props.defaultOpen ?? false);
  const root = useRef<HTMLDivElement>(null);

  return (
    <Collapsible.Root
      ref={root}
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) revealOpened(root.current);
      }}
      aria-busy={props.running || undefined}
      className={cn("group/step flex min-w-0 flex-col", ENTER)}
    >
      <Collapsible.Trigger
        variant="plain"
        className={cn(
          "group/toggle flex min-h-[22px] w-full min-w-0 cursor-pointer items-center gap-1 rounded-[4px] text-left whitespace-nowrap",
          TEXT_SECONDARY,
          FOCUS_RING,
        )}
      >
        <span className={cn("shrink-0", props.running && SHIMMER)}>{props.verb}</span>
        {props.detail === undefined ? null : (
          <span className="min-w-0 truncate">{props.detail}</span>
        )}
        {props.stats}
        <Collapsible.Chevron
          size={12}
          className={cn(
            "ml-0.5 opacity-0 group-focus-within/step:opacity-100 group-hover/step:opacity-100 group-data-panel-open/toggle:opacity-100",
            TEXT_QUATERNARY,
            "group-hover/toggle:text-(--nyte-content-tertiary)",
            "transition-[opacity,rotate,transform,color] duration-150 motion-reduce:transition-none",
          )}
        />
      </Collapsible.Trigger>
      <Collapsible.Panel className={PANEL}>
        <div className="flex flex-col gap-0.5 pt-0.5">{props.children}</div>
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}

export function Prose(props: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("text-pretty", TEXT_PRIMARY, ENTER, props.className)}>{props.children}</p>
  );
}

export function QuestionRecord(props: {
  question: string;
  answer: string | null;
  skipped: boolean;
}) {
  return (
    <dl
      aria-label="Question"
      className={cn("my-0.5 flex flex-col gap-1 rounded-[8px] border px-2.5 py-2", BORDER, BG_BASE)}
    >
      <dt className={cn("font-medium", TEXT_SECONDARY)}>{props.question}</dt>
      {props.answer === null ? (
        <dd className={cn("italic", TEXT_SECONDARY)}>
          {props.skipped ? "Skipped" : "Waiting for your answer"}
        </dd>
      ) : (
        <dd className={TEXT_PRIMARY}>{props.answer}</dd>
      )}
    </dl>
  );
}

export function PromptCard(props: { text: string; pending?: boolean }) {
  return (
    <div
      title={props.pending ? "Lands at the next response" : undefined}
      className={cn(
        "sticky top-0 z-10 -mx-1 px-1 pt-2 pb-3.5",
        "bg-[linear-gradient(to_bottom,var(--nyte-bg-base)_calc(100%-12px),transparent)]",
      )}
    >
      <Message align="end" className="w-full min-w-0">
        <BubbleContent
          className={cn(
            "rounded-[10px] border px-2.5 py-[7px] wrap-anywhere whitespace-pre-wrap",
            BORDER,
            BG_ELEVATED,
            TEXT_PRIMARY,
            props.pending && "opacity-60",
            ENTER,
          )}
        >
          <p className="line-clamp-2">{props.text}</p>
        </BubbleContent>
      </Message>
    </div>
  );
}

export function ReplyFooter(props: { text: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <div className={cn("-ml-1 flex items-center gap-1", TEXT_TERTIARY, ENTER)}>
      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              size="xs"
              iconOnly
              icon={copied ? "checkmark" : "copy"}
              aria-label={copied ? "Copied" : "Copy reply"}
              onClick={() => {
                void navigator.clipboard?.writeText(props.text).catch(() => undefined);
                setCopied(true);
              }}
              onBlur={() => setCopied(false)}
            />
          }
        />
        <TooltipContent>{copied ? "Copied" : "Copy"}</TooltipContent>
      </Tooltip>
      <span className="text-[11px]">Just now</span>
    </div>
  );
}

export function ThinkingLine() {
  return (
    <div className={cn("flex min-h-[22px] items-center", TEXT_SECONDARY, ENTER)}>
      <span className={SHIMMER}>Thinking</span>
    </div>
  );
}
