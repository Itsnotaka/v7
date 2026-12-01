"use client";

import type { ReactNode } from "react";

import { IconArrowUp } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/IconArrowUp";
import { IconBranch } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/IconBranch";
import { IconChanges } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/IconChanges";
import { IconCheckmark1 } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/IconCheckmark1";
import { IconChevronDownMedium } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/IconChevronDownMedium";
import { IconChevronRightMedium } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/IconChevronRightMedium";
import { IconComputerUse } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/IconComputerUse";
import { IconConsole } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/IconConsole";
import { IconCrossSmall } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/IconCrossSmall";
import { IconDotGrid1x3Horizontal } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/IconDotGrid1x3Horizontal";
import { IconExpand45 } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/IconExpand45";
import { IconFolder1 } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/IconFolder1";
import { IconFolderAddRight } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/IconFolderAddRight";
import { IconHomeRoofDoor } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/IconHomeRoofDoor";
import { IconOpenaiCodex } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/IconOpenaiCodex";
import { IconPencilLine } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/IconPencilLine";
import { IconPlanning } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/IconPlanning";
import { IconPlusSmall } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/IconPlusSmall";
import { IconSettingsGear2 } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/IconSettingsGear2";
import { IconSidebarSimpleRightWide } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/IconSidebarSimpleRightWide";
import { IconTodos } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/IconTodos";
import { useId, useRef, useState } from "react";

import { cn } from "~/lib/cn";

const UI = "font-[-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif]";
const MONO = "font-[Menlo,Consolas,'Courier_New',monospace]";
const SHIMMER =
  "bg-[linear-gradient(90deg,#14141499_0%,#14141499_25%,#141414_60%,#14141499_75%,#14141499_100%)] bg-size-[200%_100%] bg-clip-text bg-position-[35%_0] text-transparent";
const ELEVATION_RAISED =
  "shadow-[0_2px_4px_rgba(0,0,0,0.04),0_1px_2px_-1px_rgba(0,0,0,0.08),0_0_0_0.5px_rgba(0,0,0,0.12)]";
const INPUT_RING_ACTIVE = "shadow-[inset_0_0_0_1px_#1414141F]";
const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#2778C1]";
const FOCUS_INSET =
  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#2778C1]";
const ENTER =
  "transition-[opacity,translate] duration-200 ease-out motion-reduce:transition-none starting:translate-y-1 starting:opacity-0";
const ICON_BUTTON = cn(
  "grid size-6 shrink-0 place-items-center rounded-[6px] text-[#141414BD] transition-colors duration-150 hover:bg-[#14141414] hover:text-[#141414]",
  FOCUS,
);

type IconProps = { size?: number; className?: string };

function Glyph(props: IconProps & { children: ReactNode; viewBox?: string }) {
  const size = props.size ?? 14;
  return (
    <svg
      width={size}
      height={size}
      viewBox={props.viewBox ?? "0 0 24 24"}
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0", props.className)}
    >
      {props.children}
    </svg>
  );
}

function HomeIcon(props: IconProps) {
  return <IconHomeRoofDoor size={props.size ?? 14} className={cn("shrink-0", props.className)} />;
}

function PlusIcon(props: IconProps) {
  return <IconPlusSmall size={props.size ?? 14} className={cn("shrink-0", props.className)} />;
}

function CrossIcon(props: IconProps) {
  return <IconCrossSmall size={props.size ?? 14} className={cn("shrink-0", props.className)} />;
}

function GearIcon(props: IconProps) {
  return <IconSettingsGear2 size={props.size ?? 14} className={cn("shrink-0", props.className)} />;
}

function FolderIcon(props: IconProps) {
  return <IconFolder1 size={props.size ?? 14} className={cn("shrink-0", props.className)} />;
}

function FolderAddIcon(props: IconProps) {
  return <IconFolderAddRight size={props.size ?? 14} className={cn("shrink-0", props.className)} />;
}

function ComputerUseIcon(props: IconProps) {
  return <IconComputerUse size={props.size ?? 14} className={cn("shrink-0", props.className)} />;
}

function BranchIcon(props: IconProps) {
  return <IconBranch size={props.size ?? 14} className={cn("shrink-0", props.className)} />;
}

function CodexIcon(props: IconProps) {
  return <IconOpenaiCodex size={props.size ?? 14} className={cn("shrink-0", props.className)} />;
}

function ArrowUpIcon(props: IconProps) {
  return <IconArrowUp size={props.size ?? 14} className={cn("shrink-0", props.className)} />;
}

function ChevronDownIcon(props: IconProps) {
  return (
    <IconChevronDownMedium size={props.size ?? 14} className={cn("shrink-0", props.className)} />
  );
}

function ChevronRightIcon(props: IconProps) {
  return (
    <IconChevronRightMedium size={props.size ?? 14} className={cn("shrink-0", props.className)} />
  );
}

function ChangesIcon(props: IconProps) {
  return <IconChanges size={props.size ?? 14} className={cn("shrink-0", props.className)} />;
}

function PlanningIcon(props: IconProps) {
  return <IconPlanning size={props.size ?? 14} className={cn("shrink-0", props.className)} />;
}

function ConsoleIcon(props: IconProps) {
  return <IconConsole size={props.size ?? 14} className={cn("shrink-0", props.className)} />;
}

function ExpandIcon(props: IconProps) {
  return <IconExpand45 size={props.size ?? 14} className={cn("shrink-0", props.className)} />;
}

function SidebarRightIcon(props: IconProps) {
  return (
    <IconSidebarSimpleRightWide
      size={props.size ?? 14}
      className={cn("shrink-0", props.className)}
    />
  );
}

function DotsIcon(props: IconProps) {
  return (
    <IconDotGrid1x3Horizontal size={props.size ?? 14} className={cn("shrink-0", props.className)} />
  );
}

function CheckIcon(props: IconProps) {
  return <IconCheckmark1 size={props.size ?? 14} className={cn("shrink-0", props.className)} />;
}

function PencilIcon(props: IconProps) {
  return <IconPencilLine size={props.size ?? 14} className={cn("shrink-0", props.className)} />;
}

function TodosIcon(props: IconProps) {
  return <IconTodos size={props.size ?? 14} className={cn("shrink-0", props.className)} />;
}

function TypeScriptFileIcon() {
  return (
    <Glyph viewBox="0 0 16 16" className="text-[#1A85D4]">
      <path
        fill="currentColor"
        opacity=".2"
        d="M8 1C2.24 1 1 2.24 1 8s1.24 7 7 7 7-1.24 7-7-1.24-7-7-7"
      />
      <path
        fill="currentColor"
        d="M8.1 9.64h.95c.04.62.28.76 1.28.76s1.2-.14 1.2-.85c0-.66-.2-.85-1.2-1.07-1.79-.38-2.18-.7-2.18-1.86C8.15 5.3 8.54 5 10.31 5c1.67 0 2.04.26 2.07 1.42h-.95c-.02-.43-.23-.53-1.1-.53-1 0-1.22.14-1.22.74 0 .52.22.7 1.24.92 1.76.38 2.15.73 2.15 2 0 1.44-.4 1.75-2.24 1.75-1.8 0-2.18-.3-2.15-1.66m-3 1.57V5.99H3.5v-.9h4.21v.9H6.1v5.22z"
      />
    </Glyph>
  );
}

function ReactFileIcon() {
  return (
    <Glyph viewBox="0 0 16 16" className="text-[#1CA1C7]">
      <path
        fill="currentColor"
        d="M8 6.65c.73 0 1.31.6 1.31 1.35S8.73 9.35 8 9.35 6.69 8.75 6.69 8 7.27 6.65 8 6.65"
      />
      <path
        fill="currentColor"
        fillRule="evenodd"
        clipRule="evenodd"
        d="M8 2.55c1.3-.99 2.59-1.34 3.5-.8.92.55 1.27 1.87 1.08 3.53C14.06 5.94 15 6.9 15 8s-.94 2.06-2.42 2.72c.19 1.65-.16 2.98-1.08 3.52-.91.55-2.2.2-3.5-.8-1.3 1-2.58 1.35-3.5.8-.91-.54-1.27-1.87-1.08-3.52C1.94 10.06 1 9.1 1 8s.94-2.06 2.42-2.72c-.19-1.66.17-2.98 1.08-3.52s2.2-.2 3.5.8M4.26 11.2c-.08 1.34.28 2.03.68 2.26s1.15.22 2.25-.52l.11-.09a12 12 0 0 1-1.24-1.39 11 11 0 0 1-1.8-.41zm7.47-.15q-.83.27-1.79.41-.6.8-1.24 1.4l.11.08c1.1.74 1.86.76 2.25.52.4-.23.76-.92.68-2.26zm-3.04.54a14 14 0 0 1-1.38 0q.34.38.69.7.35-.32.7-.7M8 5.29q-.76 0-1.47.1A13 13 0 0 0 5.07 8a14 14 0 0 0 1.46 2.62 13 13 0 0 0 2.94 0A13 13 0 0 0 10.93 8a14 14 0 0 0-1.46-2.62A13 13 0 0 0 8 5.3M4.64 9.18q-.15.5-.25.96.44.16.94.27a15 15 0 0 1-.7-1.23m6.73 0a15 15 0 0 1-.7 1.23q.5-.11.95-.27a10 10 0 0 0-.25-.96M3.44 6.26C2.27 6.86 1.87 7.53 1.87 8s.4 1.14 1.57 1.74l.13.07q.18-.88.55-1.81a12 12 0 0 1-.55-1.8q-.07.02-.13.06m8.99-.07A12 12 0 0 1 11.88 8q.36.94.55 1.8l.13-.06c1.17-.6 1.56-1.27 1.56-1.74s-.39-1.14-1.56-1.74zm-7.1-.6q-.5.11-.94.27.1.46.25.96a15 15 0 0 1 .69-1.23m5.34 0a15 15 0 0 1 .7 1.23q.14-.5.24-.96-.44-.15-.94-.27M7.18 3.06c-1.09-.74-1.85-.76-2.24-.52s-.76.92-.69 2.26l.01.15a11 11 0 0 1 1.8-.41q.6-.8 1.24-1.4zm3.88-.52c-.4-.24-1.15-.22-2.25.52l-.12.08q.65.6 1.25 1.4.96.15 1.8.41v-.14c.08-1.35-.28-2.04-.68-2.27M8 3.7a10 10 0 0 0-.7.7 14 14 0 0 1 1.4 0 10 10 0 0 0-.7-.7"
      />
    </Glyph>
  );
}

const MATRIX_SWEEP = [
  0.2, 0.3, 0.55, 0.88, 0.3, 0.55, 0.88, 0.6, 0.55, 0.88, 0.6, 0.42, 0.88, 0.6, 0.42, 0.25,
];
const MATRIX_ATTENTION = [
  0.18, 0.6, 0.6, 0.18, 0.6, 0.9, 0.9, 0.6, 0.6, 0.9, 0.9, 0.6, 0.18, 0.6, 0.6, 0.18,
];
const MATRIX_CELLS = MATRIX_SWEEP.map((sweep, cell) => ({
  id: `cell-${String(cell)}`,
  sweep,
  attention: MATRIX_ATTENTION[cell] ?? sweep,
}));

function Matrix(props: { attention?: boolean; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid shrink-0 grid-cols-[repeat(4,4px)] grid-rows-[repeat(4,4px)]",
        props.className,
      )}
    >
      {MATRIX_CELLS.map((cell) => (
        <span
          key={cell.id}
          className="size-[2px] place-self-center rounded-full bg-current"
          style={{ opacity: props.attention ? cell.attention : cell.sweep }}
        />
      ))}
    </span>
  );
}

function StatusDot(props: { className: string }) {
  return <span className={cn("block size-1.5 shrink-0 rounded-full", props.className)} />;
}

function IconButton(props: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "grid size-6 shrink-0 place-items-center rounded-[6px] text-[#141414BD]",
        props.className,
      )}
    >
      {props.children}
    </span>
  );
}

function SubmitButton(props: { label: string; disabled: boolean }) {
  return (
    <button
      type="submit"
      aria-label={props.label}
      disabled={props.disabled}
      className={cn(
        "grid size-6 shrink-0 place-items-center rounded-full bg-[#141414] text-[#FCFCFC] transition-opacity duration-150 not-disabled:hover:opacity-85 disabled:opacity-30",
        FOCUS,
      )}
    >
      <ArrowUpIcon />
    </button>
  );
}

function Checkbox(props: { checked: boolean }) {
  if (props.checked) {
    return (
      <span className="grid size-4 shrink-0 place-items-center rounded-[6px] bg-[#2778C1] text-[#FCFCFC]">
        <CheckIcon size={12} />
      </span>
    );
  }
  return (
    <span className="size-4 shrink-0 rounded-[6px] bg-[#F3F3F3] shadow-[inset_0_0_0_1px_#1414141F]" />
  );
}

type ThreadTab = {
  id: string;
  title: string;
  initial: string;
  working: boolean;
};

function TrafficLights() {
  return (
    <span aria-hidden="true" className="absolute top-[14px] left-[14px] flex gap-2">
      <span className="size-3 rounded-full bg-[#FF5F57] shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.12)]" />
      <span className="size-3 rounded-full bg-[#FEBC2E] shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.12)]" />
      <span className="size-3 rounded-full bg-[#28C840] shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.12)]" />
    </span>
  );
}

function ThreadTabIdentity(props: { tab: ThreadTab }) {
  if (props.tab.working) return <Matrix />;
  return (
    <>
      <span className="grid size-full place-items-center rounded-[4px] border-[0.5px] border-[#1414141F] bg-[#14141424] text-[11px] leading-none text-[#141414BD]">
        {props.tab.initial}
      </span>
      <StatusDot className="absolute -top-0.5 -right-0.5 bg-[#007041]" />
    </>
  );
}

type TabsControl = {
  activeId: string;
  onSelect: (id: string) => void;
  tabId: (id: string) => string;
  panelId: string;
};

function Titlebar(props: {
  homeActive: boolean;
  tabs: readonly ThreadTab[];
  control?: TabsControl;
}) {
  const control = props.control;
  const activeId = control?.activeId;
  return (
    <div className="flex h-9 shrink-0 items-center gap-1.5 pt-2 pr-3 pl-[84px]">
      <div className="flex h-7 min-w-0 flex-1 items-center gap-1.5">
        <span
          className={cn(
            "flex h-7 shrink-0 items-center rounded-[6px] px-2.5",
            props.homeActive && "bg-[#14141414]",
          )}
        >
          <span className="grid size-4 place-items-center text-[#141414BD]">
            <HomeIcon />
          </span>
        </span>
        <div className="min-w-0 flex-1 overflow-hidden">
          <div
            role={control ? "tablist" : undefined}
            aria-label={control ? "Sessions" : undefined}
            className="flex items-center gap-[13.5px] @max-sm:mask-[linear-gradient(to_left,transparent,black_24px)]"
            onKeyDown={(event) => {
              if (!control) return;
              const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
              const edge =
                event.key === "Home" ? 0 : event.key === "End" ? props.tabs.length - 1 : null;
              if (step === 0 && edge === null) return;
              event.preventDefault();
              const current = props.tabs.findIndex((tab) => tab.id === control.activeId);
              const index = edge ?? (current + step + props.tabs.length) % props.tabs.length;
              const next = props.tabs[index];
              if (!next) return;
              control.onSelect(next.id);
              document.getElementById(control.tabId(next.id))?.focus();
            }}
          >
            {props.tabs.map((tab, index) => {
              const active = tab.id === activeId;
              const previousActive = props.tabs[index - 1]?.id === activeId;
              const body = (
                <>
                  <span className="relative grid size-4 shrink-0 place-items-center text-[#141414BD]">
                    <ThreadTabIdentity tab={tab} />
                  </span>
                  <span
                    className={cn(
                      "min-w-0 flex-1 truncate text-left leading-4 @max-sm:hidden",
                      active ? "text-[#141414]" : "text-[#141414BD]",
                    )}
                  >
                    {tab.title}
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "grid h-full w-4 shrink-0 place-items-center text-[#141414BD] @max-sm:hidden",
                      !active && "opacity-0",
                    )}
                  >
                    <CrossIcon size={12} />
                  </span>
                </>
              );
              const tabClass = cn(
                "relative flex h-7 w-[224px] min-w-7 shrink items-center gap-1.5 overflow-hidden rounded-[6px] px-1.5",
                active && "bg-[#14141414]",
              );
              return (
                <span key={tab.id} className="contents">
                  {index > 0 && !active && !previousActive ? (
                    <span className="mx-[-6.75px] flex w-0 shrink-0 items-center justify-center self-stretch">
                      <span className="h-3 w-[1.5px] shrink-0 rounded-full bg-[#1414141F]" />
                    </span>
                  ) : null}
                  {control ? (
                    <button
                      type="button"
                      role="tab"
                      id={control.tabId(tab.id)}
                      aria-selected={active}
                      aria-controls={control.panelId}
                      aria-label={tab.title}
                      tabIndex={active ? 0 : -1}
                      onClick={() => control.onSelect(tab.id)}
                      className={cn(
                        tabClass,
                        !active && "hover:bg-[#1414140A]",
                        "transition-colors duration-150",
                        FOCUS_INSET,
                      )}
                    >
                      {body}
                    </button>
                  ) : (
                    <span className={tabClass}>{body}</span>
                  )}
                </span>
              );
            })}
          </div>
        </div>
        <span className="grid size-7 shrink-0 place-items-center rounded-[6px] text-[#141414BD]">
          <PlusIcon />
        </span>
      </div>
      <div className="ml-auto flex shrink-0 items-center">
        <IconButton>
          <StatusDot className="bg-[#007041]" />
        </IconButton>
        <IconButton>
          <GearIcon />
        </IconButton>
      </div>
    </div>
  );
}

function inertWhenHidden(node: HTMLDivElement | null) {
  if (node?.parentElement?.closest('[aria-hidden="true"]')) node.inert = true;
}

function Window(props: {
  homeActive: boolean;
  tabs: readonly ThreadTab[];
  control?: TabsControl;
  children: ReactNode;
}) {
  const control = props.control;
  return (
    <div
      ref={inertWhenHidden}
      className={cn(
        "@container relative flex aspect-16/10 w-full flex-col overflow-hidden rounded-[12px] bg-[#F3F3F3] text-[13px] leading-[18px] text-[#141414] antialiased shadow-[0_0_0_0.5px_rgba(0,0,0,0.12)] max-sm:aspect-4/5 max-sm:in-aria-hidden:aspect-16/10",
        UI,
      )}
    >
      <TrafficLights />
      <Titlebar homeActive={props.homeActive} tabs={props.tabs} control={control} />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col p-2">
        <div
          id={control?.panelId}
          role={control ? "tabpanel" : undefined}
          aria-labelledby={control ? control.tabId(control.activeId) : undefined}
          className={cn(
            "flex min-h-0 min-w-0 flex-1 overflow-hidden rounded-[10px] bg-[#FCFCFC]",
            ELEVATION_RAISED,
          )}
        >
          {props.children}
        </div>
      </div>
    </div>
  );
}

function UserMessage(props: { children: ReactNode; fresh?: boolean }) {
  return (
    <div
      className={cn(
        "w-full shrink-0 rounded-[12px] bg-[#F3F3F3] px-3 py-2 text-[14px] leading-[21px] wrap-anywhere whitespace-pre-wrap shadow-[inset_0_0_0_1px_#14141414]",
        props.fresh && ENTER,
      )}
    >
      {props.children}
    </div>
  );
}

function InlineCode(props: { children: ReactNode }) {
  return (
    <code className={cn("rounded-[6px] bg-[#14141414] p-[2px] text-[0.9em]", MONO)}>
      {props.children}
    </code>
  );
}

function AssistantProse(props: { children: ReactNode }) {
  return <p className="shrink-0 px-[11px] text-[14px] leading-[1.6]">{props.children}</p>;
}

function DiffStats(props: { added?: number; removed?: number }) {
  if (props.added === undefined && props.removed === undefined) return null;
  return (
    <span className="ml-1 inline-flex shrink-0 gap-1 tabular-nums">
      {props.added === undefined ? null : <span className="text-[#007041]">+{props.added}</span>}
      {props.removed === undefined ? null : (
        <span className="text-[#BE1744]">-{props.removed}</span>
      )}
    </span>
  );
}

function ToolCallLine(props: {
  verb: string;
  detail: string;
  added?: number;
  removed?: number;
  running?: boolean;
}) {
  return (
    <div className="flex min-h-6 w-fit max-w-full min-w-0 items-center gap-1 overflow-hidden px-[11px] text-[14px] leading-[21px] whitespace-nowrap">
      <span className={cn("shrink-0", props.running ? SHIMMER : "text-[#141414BD]")}>
        {props.verb}
      </span>
      <span className="min-w-0 truncate text-[#14141499] tabular-nums">{props.detail}</span>
      <DiffStats added={props.added} removed={props.removed} />
    </div>
  );
}

function WorkGroupHeader(props: { verb: string; detail: string; running?: boolean }) {
  return (
    <div className="flex min-h-6 w-fit max-w-full min-w-0 shrink-0 items-center gap-1 overflow-hidden px-[11px] text-[14px] leading-[21px] whitespace-nowrap text-[#14141499]">
      <span className={cn("shrink-0 tabular-nums", props.running && SHIMMER)}>{props.verb}</span>
      <span aria-hidden="true">·</span>
      <span className="min-w-0 truncate tabular-nums">{props.detail}</span>
      {props.running ? null : (
        <span className="grid size-3 shrink-0 place-items-center text-[#14141485]">
          <ChevronRightIcon size={12} />
        </span>
      )}
    </div>
  );
}

type ReceiptFile = { name: string; react: boolean; added: number; removed: number };

const QUEUE_FIRST_RECEIPT: readonly ReceiptFile[] = [
  { name: "queue-tray.tsx", react: true, added: 6, removed: 1 },
  { name: "submission.ts", react: false, added: 1, removed: 2 },
  { name: "composer.tsx", react: true, added: 24, removed: 9 },
];

const RECEIPTS_RECEIPT: readonly ReceiptFile[] = [
  { name: "turn-receipt.ts", react: false, added: 31, removed: 0 },
  { name: "transcript-rows.ts", react: false, added: 12, removed: 18 },
  { name: "transcript.tsx", react: true, added: 4, removed: 9 },
];

function ChangeReceipt(props: { files: readonly ReceiptFile[] }) {
  return (
    <section className="w-full min-w-0 shrink-0 overflow-hidden rounded-[10px] bg-[#F3F3F3] shadow-[inset_0_0_0_1px_#1414141F]">
      <header className="flex min-h-7 items-center gap-1.5 px-3 pt-1.5">
        <span className="min-w-0 flex-1 truncate text-[12px]/4 text-[#141414BD]">
          {props.files.length} Files Changed
        </span>
        <span className="flex h-6 shrink-0 items-center rounded-[6px] px-2 text-[12px] text-[#141414BD]">
          Review
        </span>
      </header>
      <div className="flex min-w-0 flex-col px-1.5 pb-1.5">
        {props.files.map((file) => (
          <div
            key={file.name}
            className="flex min-h-7 w-full min-w-0 items-center gap-1.5 rounded-[6px] px-2"
          >
            {file.react ? <ReactFileIcon /> : <TypeScriptFileIcon />}
            <span className="min-w-0 flex-1 truncate text-[12px]/4">{file.name}</span>
            <span
              className={cn(
                "ml-auto inline-flex shrink-0 items-center gap-1.5 text-[12px]/4 tabular-nums",
                MONO,
              )}
            >
              <span className="text-[#007041]">+{file.added}</span>
              <span className="text-[#BE1744]">−{file.removed}</span>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

type QueuedMessage = { id: number; text: string };

function QueueRow(props: {
  message: QueuedMessage;
  onEdit: (text: string) => void;
  onRemove: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(props.message.text);
  const editRef = useRef<HTMLButtonElement>(null);
  const refocusEdit = () => requestAnimationFrame(() => editRef.current?.focus());

  const commit = () => {
    if (!editing) return;
    setEditing(false);
    const text = value.trim();
    if (text) props.onEdit(text);
    else props.onRemove();
  };

  if (editing) {
    return (
      <li className="-mx-1.5 flex min-h-7 min-w-0 items-center rounded-[6px] bg-[#14141408] px-1.5 shadow-[inset_0_0_0_1px_#2778C180]">
        <input
          autoFocus
          aria-label="Edit queued message"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onBlur={commit}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.nativeEvent.isComposing) {
              event.preventDefault();
              commit();
              refocusEdit();
            }
            if (event.key === "Escape") {
              event.preventDefault();
              setValue(props.message.text);
              setEditing(false);
              refocusEdit();
            }
          }}
          className="h-7 min-w-0 flex-1 bg-transparent text-[13px] outline-none"
        />
      </li>
    );
  }

  return (
    <li
      className={cn(
        "group/queued -mx-1.5 flex min-h-7 min-w-0 items-center gap-1 rounded-[6px] px-1.5 transition-colors duration-150 focus-within:bg-[#1414140A] hover:bg-[#1414140A]",
        ENTER,
      )}
    >
      <span className="min-w-0 flex-1 truncate" title={props.message.text}>
        {props.message.text}
      </span>
      <span className="flex shrink-0 items-center opacity-0 transition-opacity duration-150 group-focus-within/queued:opacity-100 group-hover/queued:opacity-100 pointer-coarse:opacity-100">
        <button
          ref={editRef}
          type="button"
          aria-label={`Edit queued message: ${props.message.text}`}
          onClick={() => {
            setValue(props.message.text);
            setEditing(true);
          }}
          className={cn(ICON_BUTTON, "size-6")}
        >
          <PencilIcon size={13} />
        </button>
        <button
          type="button"
          aria-label={`Remove queued message: ${props.message.text}`}
          onClick={props.onRemove}
          className={cn(ICON_BUTTON, "size-6")}
        >
          <CrossIcon size={14} />
        </button>
      </span>
    </li>
  );
}

function QueueTray(props: {
  queue: readonly QueuedMessage[];
  onEdit: (id: number, text: string) => void;
  onRemove: (id: number) => void;
  onStartAll: () => void;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const listId = useId();
  return (
    <section
      aria-label="Queued messages"
      className={cn(
        "flex min-w-0 flex-col overflow-hidden rounded-[12px] bg-[#FCFCFC] shadow-[0_0_8px_2px_rgba(0,0,0,0.024),inset_0_0_0_1px_#1414141F]",
        ENTER,
        collapsed && "pb-2",
      )}
    >
      <header className="flex min-w-0 items-center gap-2 px-3 pt-2">
        <span className="text-[#141414BD] tabular-nums">{props.queue.length} Queued</span>
        <span className="flex-1" />
        <button
          type="button"
          onClick={props.onStartAll}
          className={cn(
            "flex h-6 shrink-0 items-center rounded-[6px] px-2 text-[12px] text-[#141414BD] transition-colors duration-150 hover:bg-[#14141414] hover:text-[#141414]",
            FOCUS,
          )}
        >
          Start All
        </button>
        <button
          type="button"
          aria-label={collapsed ? "Expand queue" : "Collapse queue"}
          aria-expanded={!collapsed}
          aria-controls={listId}
          onClick={() => setCollapsed((current) => !current)}
          className={ICON_BUTTON}
        >
          <ChevronDownIcon
            className={cn(
              "transition-transform duration-200 ease-out motion-reduce:transition-none",
              collapsed && "rotate-180",
            )}
          />
        </button>
      </header>
      <ul
        id={listId}
        hidden={collapsed}
        className="flex max-h-[94px] min-w-0 scrollbar-thin flex-col gap-px overflow-y-auto px-3 py-[2px]"
      >
        {props.queue.map((message) => (
          <QueueRow
            key={message.id}
            message={message}
            onEdit={(text) => props.onEdit(message.id, text)}
            onRemove={() => props.onRemove(message.id)}
          />
        ))}
      </ul>
    </section>
  );
}

function ThreadComposer(props: {
  running: boolean;
  draft: string;
  onDraft: (text: string) => void;
  onSubmit: (mode: "enter" | "now") => void;
  queue: readonly QueuedMessage[];
  onEditQueued: (id: number, text: string) => void;
  onRemoveQueued: (id: number) => void;
  onStartAll: () => void;
}) {
  const inputId = useId();
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const empty = props.draft.trim().length === 0;
  return (
    <div className="flex min-w-0 flex-col gap-2">
      {props.queue.length > 0 ? (
        <QueueTray
          queue={props.queue}
          onEdit={props.onEditQueued}
          onRemove={(id) => {
            props.onRemoveQueued(id);
            inputRef.current?.focus();
          }}
          onStartAll={() => {
            props.onStartAll();
            inputRef.current?.focus();
          }}
        />
      ) : null}
      <form
        className={cn(
          "min-w-0 overflow-hidden rounded-[8px] bg-[#F3F3F3] transition-shadow duration-150 focus-within:shadow-[inset_0_0_0_1px_#14141433]",
          INPUT_RING_ACTIVE,
        )}
        onSubmit={(event) => {
          event.preventDefault();
          props.onSubmit("enter");
        }}
      >
        <div className="flex min-w-0 flex-col">
          <label htmlFor={inputId} className="sr-only">
            Message
          </label>
          <textarea
            ref={inputRef}
            id={inputId}
            rows={1}
            value={props.draft}
            placeholder={props.running ? "Queue a follow-up" : "Send a follow-up"}
            onChange={(event) => props.onDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
              event.preventDefault();
              props.onSubmit(event.metaKey || event.ctrlKey ? "now" : "enter");
            }}
            className="block field-sizing-content max-h-[62px] min-h-7 w-full resize-none bg-transparent px-3 pt-2 text-[14px]/5 caret-[#141414] outline-none placeholder:text-[#1414145C]"
          />
          <div className="flex min-w-0 items-center gap-2 px-2.5 py-1.5">
            <IconButton>
              <PlusIcon />
            </IconButton>
            <span className="shrink-0 text-[12px]/4 text-[#141414BD]">Fusion · Medium</span>
            <span className="min-w-0 flex-1 truncate text-[11px] leading-[14px] tracking-[0.07px] text-[#1414145C]">
              <span aria-hidden="true">⏎ queues · ⌘⏎ sends now</span>
              <span className="sr-only">Enter queues, Command Enter sends now</span>
            </span>
            <SubmitButton
              disabled={empty}
              label={props.running ? "Queue message" : "Send message"}
            />
          </div>
        </div>
      </form>
    </div>
  );
}

type SessionState = {
  draft: string;
  queue: readonly QueuedMessage[];
  sent: readonly QueuedMessage[];
};

function QueueFirstTranscript() {
  return (
    <>
      <UserMessage>
        Make Enter mean the same thing in every state. While a run is in flight it should queue the
        message, not interrupt it.
      </UserMessage>
      <div className="h-3 shrink-0" />
      <WorkGroupHeader verb="Explored" detail="5 steps" />
      <div className="h-2 shrink-0" />
      <AssistantProse>
        The thread composer only queues while a run is in flight, so Enter means two different
        things. I&rsquo;ll make it always enqueue and let an idle drain send it.
      </AssistantProse>
      <div className="h-2 shrink-0" />
      <WorkGroupHeader verb="Edited" detail="4 steps" />
      <div className="h-2 shrink-0" />
      <AssistantProse>
        <InlineCode>shouldQueueThreadPrompt</InlineCode> no longer checks for a running turn. An
        idle thread drains the queue at once, so Enter still reads as a plain send; a busy one holds
        the message until the turn settles. ⌘⏎ skips the line.
      </AssistantProse>
      <div className="h-3 shrink-0" />
      <ChangeReceipt files={QUEUE_FIRST_RECEIPT} />
      <div className="h-3 shrink-0" />
      <UserMessage>Also cover editing a queued message in the tests.</UserMessage>
      <div className="h-3 shrink-0" />
      <div className="flex min-w-0 shrink-0 flex-col gap-1 py-[2px]">
        <WorkGroupHeader verb="Running" detail="3 steps" running />
        <div className="flex min-w-0 flex-col justify-end gap-1.5 pt-1.5">
          <ToolCallLine verb="Read" detail="packages/app/src/composer/queue-store.test.ts" />
          <ToolCallLine
            verb="Edited"
            detail="packages/app/src/composer/submission.test.ts"
            added={18}
          />
          <ToolCallLine verb="Running" detail="pnpm --filter @honk/app test submission" running />
        </div>
        <div className="flex flex-col px-[11px]">
          <pre
            className={cn(
              "m-0 overflow-hidden bg-[#F3F3F3] text-[12px]/5 wrap-anywhere whitespace-pre-wrap text-[#141414]",
              MONO,
            )}
          >
            {" ✓ src/composer/submission.test.ts (14 tests) 38ms"}
          </pre>
        </div>
      </div>
    </>
  );
}

function ReceiptsTranscript() {
  return (
    <>
      <UserMessage>
        Show the change receipt once, when the turn settles, instead of a card after every edit.
      </UserMessage>
      <div className="h-3 shrink-0" />
      <WorkGroupHeader verb="Explored" detail="7 steps" />
      <div className="h-2 shrink-0" />
      <AssistantProse>
        Receipts render from each edit&rsquo;s tool result, so a turn with four edits stacks four
        cards. I&rsquo;ll derive one receipt from the settled turn and drop the per-edit cards.
      </AssistantProse>
      <div className="h-2 shrink-0" />
      <WorkGroupHeader verb="Edited" detail="3 steps" />
      <div className="h-2 shrink-0" />
      <AssistantProse>
        <InlineCode>turnReceipt</InlineCode> folds every edit in a settled turn into one list, keyed
        by path. A running turn shows nothing; the card lands with the final message.
      </AssistantProse>
      <div className="h-3 shrink-0" />
      <ChangeReceipt files={RECEIPTS_RECEIPT} />
      <div className="h-2 shrink-0" />
      <p className="px-[11px] text-[12px]/5 text-[#14141485] tabular-nums">Worked for 3m 12s</p>
    </>
  );
}

function ThreadColumn(props: {
  transcript: ReactNode;
  running: boolean;
  state: SessionState;
  onDraft: (text: string) => void;
  onSubmit: (mode: "enter" | "now") => void;
  onEditQueued: (id: number, text: string) => void;
  onRemoveQueued: (id: number) => void;
  onStartAll: () => void;
}) {
  return (
    <div className="relative mx-auto flex h-full min-w-0 flex-1 flex-col">
      <div className="mx-auto flex size-full max-w-[796px] min-w-0 flex-col px-2 pb-3">
        <div
          role="log"
          aria-label="Thread"
          tabIndex={0}
          className={cn(
            "flex min-h-0 flex-1 scrollbar-none flex-col-reverse overflow-y-auto overscroll-contain rounded-[8px] mask-[linear-gradient(to_bottom,transparent,black_44px)] px-2",
            FOCUS_INSET,
          )}
        >
          <div className="flex min-w-0 flex-col pt-12 pb-3">
            {props.transcript}
            {props.state.sent.map((message) => (
              <div key={message.id} className="flex shrink-0 flex-col pt-3">
                <UserMessage fresh>{message.text}</UserMessage>
              </div>
            ))}
            {!props.running && props.state.sent.length > 0 ? (
              <div className={cn("pt-3", ENTER)}>
                <WorkGroupHeader verb="Thinking" detail="reading the thread" running />
              </div>
            ) : null}
          </div>
        </div>
        <div className="shrink-0 px-4">
          <ThreadComposer
            running={props.running}
            draft={props.state.draft}
            onDraft={props.onDraft}
            onSubmit={props.onSubmit}
            queue={props.state.queue}
            onEditQueued={props.onEditQueued}
            onRemoveQueued={props.onRemoveQueued}
            onStartAll={props.onStartAll}
          />
        </div>
      </div>
    </div>
  );
}

const TOKEN_TONES = {
  k: "text-[#A30034]",
  f: "text-[#CD4500]",
  t: "text-[#005293]",
  p: "text-[#654DC0]",
  s: "text-[#7565CC]",
  c: "text-[#14141499]",
  u: "text-[#141414BD]",
};

type TokenTone = keyof typeof TOKEN_TONES;
type Token = readonly [text: string, tone?: TokenTone | "", marked?: boolean];
type DiffRow =
  | { kind: "gap"; id: string; label: string }
  | {
      kind: "context" | "addition" | "deletion";
      id: string;
      before?: number;
      after?: number;
      code: readonly Token[];
    };

const SUBMISSION_DIFF: readonly DiffRow[] = [
  { kind: "gap", id: "s-gap-1", label: "11 unmodified lines" },
  {
    kind: "context",
    id: "s-12",
    before: 12,
    after: 12,
    code: [
      ["export", "k"],
      [" "],
      ["function", "k"],
      [" "],
      ["shouldQueueThreadPrompt", "f"],
      ["(input: {", "u"],
    ],
  },
  {
    kind: "context",
    id: "s-13",
    before: 13,
    after: 13,
    code: [
      ["  "],
      ["readonly", "k"],
      [" "],
      ["ownsQueue", "p"],
      [": ", "u"],
      ["boolean", "t"],
      [";", "u"],
    ],
  },
  {
    kind: "deletion",
    id: "s-14d",
    before: 14,
    code: [
      ["  "],
      ["readonly", "k"],
      [" "],
      ["isRunning", "p"],
      [": ", "u"],
      ["boolean", "t"],
      [";", "u"],
    ],
  },
  {
    kind: "context",
    id: "s-15",
    before: 15,
    after: 14,
    code: [
      ["  "],
      ["readonly", "k"],
      [" "],
      ["sendNow", "p"],
      [": ", "u"],
      ["boolean", "t"],
      [";", "u"],
    ],
  },
  {
    kind: "context",
    id: "s-16",
    before: 16,
    after: 15,
    code: [
      ["}): ", "u"],
      ["boolean", "t"],
      [" {", "u"],
    ],
  },
  {
    kind: "deletion",
    id: "s-17d",
    before: 17,
    code: [
      ["  "],
      ["return", "k"],
      [" input."],
      ["ownsQueue", "p"],
      [" "],
      ["&& input.", "", true],
      ["isRunning", "p", true],
      [" ", "", true],
      ["&& !input."],
      ["sendNow", "p"],
      [";", "u"],
    ],
  },
  {
    kind: "addition",
    id: "s-16a",
    after: 16,
    code: [
      ["  "],
      ["return", "k"],
      [" input."],
      ["ownsQueue", "p"],
      [" && !input."],
      ["sendNow", "p"],
      [";", "u"],
    ],
  },
  { kind: "context", id: "s-18", before: 18, after: 17, code: [["}", "u"]] },
  { kind: "gap", id: "s-gap-2", label: "109 unmodified lines" },
];

const COMPOSER_DIFF: readonly DiffRow[] = [
  { kind: "gap", id: "c-gap-1", label: "657 unmodified lines" },
  {
    kind: "context",
    id: "c-658",
    before: 658,
    after: 658,
    code: [
      ["      "],
      ["if", "k"],
      [" (sessionStatus === "],
      ['"idle"', "s"],
      [") "],
      ["tryDrainQueue", "f"],
      ["();", "u"],
    ],
  },
  {
    kind: "context",
    id: "c-659",
    before: 659,
    after: 659,
    code: [["      "], ["return", "k"], [" "], ["true", "k"], [";", "u"]],
  },
  { kind: "context", id: "c-660", before: 660, after: 660, code: [["    }", "u"]] },
  {
    kind: "deletion",
    id: "c-661d",
    before: 661,
    code: [
      ["    "],
      ["if", "k"],
      [" (!"],
      ["shouldQueueThreadPrompt", "f"],
      ["({ ownsQueue, "],
      ["isRunning: isSessionRunning, ", "", true],
      ["sendNow: payload."],
      ["sendNow", "p"],
      [" })) {", "u"],
    ],
  },
  {
    kind: "addition",
    id: "c-661a",
    after: 661,
    code: [
      ["    "],
      ["if", "k"],
      [" (!"],
      ["shouldQueueThreadPrompt", "f"],
      ["({ ownsQueue, sendNow: payload."],
      ["sendNow", "p"],
      [" })) {", "u"],
    ],
  },
  {
    kind: "context",
    id: "c-662",
    before: 662,
    after: 662,
    code: [["      "], ["dispatchPrompt", "f"], ["(", "u"]],
  },
  { kind: "context", id: "c-663", before: 663, after: 663, code: [["        {", "u"]] },
  { kind: "gap", id: "c-gap-2", label: "9 unmodified lines" },
  { kind: "context", id: "c-673", before: 673, after: 673, code: [["    }", "u"]] },
  {
    kind: "deletion",
    id: "c-674d",
    before: 674,
    code: [["    // Running Enter queues; idle Enter sends.", "c"]],
  },
  {
    kind: "addition",
    id: "c-674a",
    after: 674,
    code: [["    // Enter always enqueues; an idle drain makes it feel like a plain send.", "c"]],
  },
  {
    kind: "context",
    id: "c-675",
    before: 675,
    after: 675,
    code: [["    "], ["enqueueThreadMessage", "f"], ["(queueKey, input);", "u"]],
  },
];

const DIFF_ROW_TINT = {
  context: "",
  addition: "bg-[#00AF6624]",
  deletion: "bg-[#FF617B38]",
};
const DIFF_GUTTER_EDGE = {
  context: "",
  addition: "shadow-[inset_2px_0_0_#65A88C]",
  deletion: "shadow-[inset_2px_0_0_#D7738E]",
};
const DIFF_INDICATOR = {
  context: { glyph: "", tone: "" },
  addition: { glyph: "+", tone: "text-[#1F8A65]" },
  deletion: { glyph: "-", tone: "text-[#B3003F]" },
};

function DiffBody(props: { rows: readonly DiffRow[] }) {
  return (
    <div className={cn("min-w-0 bg-[#FCFCFC] text-[12px]/5", MONO)}>
      {props.rows.map((row) => {
        if (row.kind === "gap") {
          return (
            <div
              key={row.id}
              className="flex h-6 items-center bg-[#F3F3F399] pl-[100px] text-[#14141471] italic"
            >
              {row.label}
            </div>
          );
        }
        const indicator = DIFF_INDICATOR[row.kind];
        return (
          <div key={row.id} className={cn("flex h-5 min-w-0", DIFF_ROW_TINT[row.kind])}>
            <span
              className={cn(
                "flex shrink-0 gap-[1ch] px-1 text-right text-[#14141499] tabular-nums",
                DIFF_GUTTER_EDGE[row.kind],
              )}
            >
              <span className="w-9">{row.before ?? ""}</span>
              <span className="w-9">{row.after ?? ""}</span>
            </span>
            <span className={cn("w-4 shrink-0 text-center font-semibold", indicator.tone)}>
              {indicator.glyph}
            </span>
            <span className="min-w-0 overflow-hidden whitespace-pre">
              {row.code.map(([text, tone, marked], index) => (
                <span
                  key={`${row.id}-${String(index)}`}
                  className={cn(tone ? TOKEN_TONES[tone] : "", marked && "bg-[#FF617B57]")}
                >
                  {text}
                </span>
              ))}
            </span>
          </div>
        );
      })}
    </div>
  );
}

const TRANSCRIPT_ROWS_DIFF: readonly DiffRow[] = [
  { kind: "gap", id: "t-gap-1", label: "41 unmodified lines" },
  {
    kind: "context",
    id: "t-42",
    before: 42,
    after: 42,
    code: [
      ["export", "k"],
      [" "],
      ["function", "k"],
      [" "],
      ["transcriptRows", "f"],
      ["(turns: ", "u"],
      ["readonly", "k"],
      [" Turn[]) {", "u"],
    ],
  },
  {
    kind: "context",
    id: "t-43",
    before: 43,
    after: 43,
    code: [["  "], ["return", "k"], [" turns."], ["flatMap", "f"], ["((turn) => [", "u"]],
  },
  {
    kind: "context",
    id: "t-44",
    before: 44,
    after: 44,
    code: [["    ..."], ["messageRows", "f"], ["(turn),", "u"]],
  },
  {
    kind: "deletion",
    id: "t-45d",
    before: 45,
    code: [
      ["    ...turn."],
      ["edits", "p"],
      ["."],
      ["map", "f", true],
      ["((edit) => ", "", true],
      ["receiptRow", "f"],
      ["([edit])", "", true],
      ["),", "u"],
    ],
  },
  {
    kind: "addition",
    id: "t-45a",
    after: 45,
    code: [
      ["    ...(turn."],
      ["status", "p"],
      [" === "],
      ['"settled"', "s"],
      [" ? ["],
      ["receiptRow", "f"],
      ["("],
      ["turnReceipt", "f"],
      ["(turn))] : []),", "u"],
    ],
  },
  { kind: "context", id: "t-46", before: 46, after: 46, code: [["  ]);", "u"]] },
  { kind: "context", id: "t-47", before: 47, after: 47, code: [["}", "u"]] },
  { kind: "gap", id: "t-gap-2", label: "88 unmodified lines" },
];

type ChangedFile = {
  dir: string;
  name: string;
  added: number;
  removed: number;
  status: "M" | "A";
  diff?: readonly DiffRow[];
  active?: boolean;
};

const QUEUE_FIRST_FILES: readonly ChangedFile[] = [
  { dir: "packages/app/src/composer/", name: "queue-tray.tsx", added: 6, removed: 1, status: "M" },
  {
    dir: "packages/app/src/composer/",
    name: "submission.test.ts",
    added: 18,
    removed: 0,
    status: "M",
  },
  {
    dir: "packages/app/src/composer/",
    name: "submission.ts",
    added: 1,
    removed: 2,
    status: "M",
    diff: SUBMISSION_DIFF,
    active: true,
  },
  {
    dir: "packages/app/src/thread/",
    name: "composer.tsx",
    added: 24,
    removed: 9,
    status: "M",
    diff: COMPOSER_DIFF,
  },
];

const RECEIPTS_FILES: readonly ChangedFile[] = [
  { dir: "packages/app/src/chat/", name: "turn-receipt.ts", added: 31, removed: 0, status: "A" },
  {
    dir: "packages/app/src/chat/",
    name: "transcript-rows.ts",
    added: 12,
    removed: 18,
    status: "M",
    diff: TRANSCRIPT_ROWS_DIFF,
    active: true,
  },
  { dir: "packages/app/src/chat/", name: "transcript.tsx", added: 4, removed: 9, status: "M" },
];

function ChangesCard(props: { file: ChangedFile; open: boolean; onToggle: () => void }) {
  const file = props.file;
  const diffId = useId();
  const expandable = file.diff !== undefined;
  const open = expandable && props.open;
  const path = (
    <span className="flex min-w-0 flex-1 items-center gap-2">
      <span className="text-[#1414145C]">
        <ChevronRightIcon
          className={cn(
            "transition-transform duration-200 ease-out motion-reduce:transition-none",
            open && "rotate-90",
          )}
        />
      </span>
      <span className="flex min-w-0 flex-1 items-baseline overflow-hidden">
        <span className="min-w-0 shrink truncate text-[#141414BD]">{file.dir}</span>
        <span
          className={cn(
            "shrink-0 whitespace-nowrap",
            file.status === "A" ? "text-[#007041]" : "text-[#A46700]",
          )}
        >
          {file.name}
        </span>
      </span>
    </span>
  );
  return (
    <div className="flex min-w-0 shrink-0 flex-col border-b border-[#14141414]">
      <div
        className={cn(
          "flex min-h-6 min-w-0 items-center gap-2 rounded-[6px] px-1.5",
          file.active && "bg-[#14141414]",
        )}
      >
        <Checkbox checked />
        {expandable ? (
          <button
            type="button"
            aria-expanded={open}
            aria-controls={diffId}
            aria-label={`${file.dir}${file.name}`}
            onClick={props.onToggle}
            className={cn(
              "flex min-h-6 min-w-0 flex-1 items-center rounded-[4px] text-left hover:[&_span]:text-[#141414]",
              FOCUS_INSET,
            )}
          >
            {path}
          </button>
        ) : (
          path
        )}
        <span className="inline-flex shrink-0 items-center gap-2">
          <span className="inline-flex gap-2 text-[12px] tabular-nums">
            {file.added > 0 ? <span className="text-[#007041]">+{file.added}</span> : null}
            {file.removed > 0 ? <span className="text-[#BE1744]">-{file.removed}</span> : null}
          </span>
          <span
            className={cn(
              "w-[1em] text-center",
              file.status === "A" ? "text-[#007041]" : "text-[#8B5700]",
            )}
          >
            {file.status}
          </span>
        </span>
        <Checkbox checked={false} />
      </div>
      {file.diff ? (
        <div id={diffId} hidden={!open}>
          <DiffBody rows={file.diff} />
        </div>
      ) : null}
    </div>
  );
}

const WORKBENCH_TABS = [
  { label: "Changes", icon: ChangesIcon, active: true },
  { label: "Plan", icon: PlanningIcon, active: false },
  { label: "Terminal", icon: ConsoleIcon, active: false },
];

function WorkbenchPanel(props: { files: readonly ChangedFile[]; branch: string }) {
  const [closed, setClosed] = useState<ReadonlySet<string>>(() => new Set());
  const added = props.files.reduce((sum, file) => sum + file.added, 0);
  const removed = props.files.reduce((sum, file) => sum + file.removed, 0);
  return (
    <aside
      aria-label="Changes"
      className="@container/wb relative hidden h-full w-[52%] max-w-[560px] min-w-0 shrink-0 flex-col shadow-[inset_1px_0_0_#1414141F] @2xl:flex"
    >
      <div className="flex h-9 min-w-0 shrink-0 items-center shadow-[inset_0_-1px_0_#14141414]">
        <div className="flex h-full min-w-0 flex-1 items-center overflow-hidden">
          <div className="flex h-full shrink-0 items-stretch gap-px pl-1">
            {WORKBENCH_TABS.map((tab) => (
              <span
                key={tab.label}
                className={cn(
                  "my-auto flex h-[26px] max-w-[200px] shrink-0 items-center gap-1.5 rounded-[6px] pr-1.5 pl-[5px] leading-[1.5]",
                  tab.active ? "bg-[#14141414] text-[#141414]" : "text-[#141414BD]",
                )}
              >
                <tab.icon />
                <span className="truncate">{tab.label}</span>
              </span>
            ))}
          </div>
          <span className="flex h-[26px] shrink-0 items-center pl-1">
            <IconButton>
              <PlusIcon />
            </IconButton>
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 pr-3 pl-2">
          <IconButton>
            <ExpandIcon />
          </IconButton>
          <IconButton>
            <SidebarRightIcon />
          </IconButton>
        </div>
      </div>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="flex min-w-0 shrink-0 items-center gap-2 p-2">
          <span className="flex min-w-0 shrink items-center gap-1.5 text-[12px] text-[#141414BD]">
            <ChangesIcon />
            <span className="min-w-0 truncate @max-[440px]/wb:hidden">Uncommitted</span>
            <span className="inline-flex shrink-0 gap-1.5 text-[#1414145C] tabular-nums">
              <span>+{added}</span>
              <span>-{removed}</span>
            </span>
            <ChevronDownIcon size={12} />
          </span>
          <span className="flex min-w-0 shrink items-center gap-1.5 text-[#141414BD]">
            <BranchIcon className="text-[#1414145C]" />
            <span className="min-w-0 truncate text-[12px]">{props.branch}</span>
          </span>
          <span className="flex-1" />
          <IconButton>
            <DotsIcon />
          </IconButton>
          <span className="flex h-6 shrink-0 items-stretch">
            <span className="flex items-center gap-[2px] rounded-l-[6px] bg-[#141414] px-2 tracking-[-0.08px] whitespace-nowrap text-[#FCFCFC]">
              Commit &amp; Push
            </span>
            <span className="flex w-5 items-center justify-center rounded-r-[6px] border-l border-[#FCFCFC29] bg-[#141414] text-[#FCFCFC]">
              <ChevronDownIcon size={12} />
            </span>
          </span>
          <IconButton className="@max-[440px]/wb:hidden">
            <SidebarRightIcon />
          </IconButton>
        </div>
        <div className="flex min-h-0 min-w-0 flex-1 scrollbar-none flex-col overflow-y-auto">
          {props.files.map((file) => (
            <ChangesCard
              key={file.name}
              file={file}
              open={!closed.has(file.name)}
              onToggle={() =>
                setClosed((current) => {
                  const next = new Set(current);
                  if (next.has(file.name)) next.delete(file.name);
                  else next.add(file.name);
                  return next;
                })
              }
            />
          ))}
        </div>
      </div>
    </aside>
  );
}

type SessionId = "queue-first" | "receipts";

const SESSIONS: Record<
  SessionId,
  {
    tab: ThreadTab;
    running: boolean;
    branch: string;
    files: readonly ChangedFile[];
    transcript: () => ReactNode;
    initial: SessionState;
  }
> = {
  "queue-first": {
    tab: { id: "queue-first", title: "Queue-first composer", initial: "H", working: true },
    running: true,
    branch: "queue-first",
    files: QUEUE_FIRST_FILES,
    transcript: QueueFirstTranscript,
    initial: {
      draft: "Rename the hint so it matches the button label",
      queue: [{ id: 0, text: "Then run the full composer suite and fix any snapshot drift" }],
      sent: [],
    },
  },
  receipts: {
    tab: { id: "receipts", title: "Receipts at settle", initial: "H", working: false },
    running: false,
    branch: "turn-renderer",
    files: RECEIPTS_FILES,
    transcript: ReceiptsTranscript,
    initial: { draft: "", queue: [], sent: [] },
  },
};

const SESSION_ORDER: readonly SessionId[] = ["queue-first", "receipts"];

export function HonkSessionWorkbench() {
  const baseId = useId();
  const [activeId, setActiveId] = useState<SessionId>("queue-first");
  const [states, setStates] = useState<Record<SessionId, SessionState>>(() => ({
    "queue-first": SESSIONS["queue-first"].initial,
    receipts: SESSIONS.receipts.initial,
  }));
  const [nextId, setNextId] = useState(1);

  const session = SESSIONS[activeId];
  const state = states[activeId];

  const update = (change: (current: SessionState) => SessionState) => {
    setStates((current) => ({ ...current, [activeId]: change(current[activeId]) }));
  };

  const tabs = SESSION_ORDER.map((id) => {
    const tab = SESSIONS[id].tab;
    return { ...tab, working: tab.working || states[id].sent.length > 0 };
  });

  const control: TabsControl = {
    activeId,
    onSelect: (id) => {
      if (id === "queue-first" || id === "receipts") setActiveId(id);
    },
    tabId: (id) => `${baseId}-tab-${id}`,
    panelId: `${baseId}-panel`,
  };

  const submit = (mode: "enter" | "now") => {
    const text = state.draft.trim();
    if (!text) return;
    const message = { id: nextId, text };
    setNextId((current) => current + 1);
    const holds = mode === "enter" && session.running;
    update((current) => ({
      draft: "",
      queue: holds ? [...current.queue, message] : current.queue,
      sent: holds ? current.sent : [...current.sent, message],
    }));
  };

  return (
    <Window homeActive={false} tabs={tabs} control={control}>
      <ThreadColumn
        key={activeId}
        transcript={<session.transcript />}
        running={session.running}
        state={state}
        onDraft={(draft) => update((current) => ({ ...current, draft }))}
        onSubmit={submit}
        onEditQueued={(id, text) =>
          update((current) => ({
            ...current,
            queue: current.queue.map((item) => (item.id === id ? { ...item, text } : item)),
          }))
        }
        onRemoveQueued={(id) =>
          update((current) => ({
            ...current,
            queue: current.queue.filter((item) => item.id !== id),
          }))
        }
        onStartAll={() =>
          update((current) => ({
            ...current,
            queue: [],
            sent: [...current.sent, ...current.queue],
          }))
        }
      />
      <WorkbenchPanel key={`${activeId}-changes`} files={session.files} branch={session.branch} />
    </Window>
  );
}

type AvatarTone = "orange" | "mint" | "purple" | "cyan";

const AVATAR_TONES: Record<AvatarTone, string> = {
  orange: "bg-[#fff1e7] text-[#ed5f00]",
  mint: "bg-[#e1fbf4] text-[#147d6f]",
  purple: "bg-[#f9f1fe] text-[#8445bc]",
  cyan: "bg-[#e7f9fb] text-[#0894b3]",
};

function ProjectAvatar(props: { initial: string; tone: AvatarTone }) {
  return (
    <span
      className={cn(
        "grid size-5 shrink-0 place-items-center rounded-[4px] text-[11px] leading-none font-semibold",
        AVATAR_TONES[props.tone],
      )}
    >
      {props.initial}
    </span>
  );
}

type ThreadStatus = "needs-you" | "working" | "recent";

const STATUS_BADGES: Record<ThreadStatus, string> = {
  "needs-you": "bg-[#8B5700]",
  working: "bg-[#176C74]",
  recent: "",
};

type Project = { key: string; label: string; initial: string; tone: AvatarTone };

const PROJECTS: Record<string, Project> = {
  honk: { key: "honk", label: "honk", initial: "H", tone: "orange" },
  v7: { key: "v7", label: "v7", initial: "V", tone: "mint" },
  openpoke: { key: "openpoke", label: "openpoke", initial: "O", tone: "purple" },
};

type HomeThread = {
  id: string;
  title: string;
  project: Project;
  status: ThreadStatus;
  branch?: string;
  plan?: boolean;
  fresh?: boolean;
  ago: string;
};

const FALLBACK_PROJECT: Project = { key: "all", label: "All", initial: "A", tone: "cyan" };

function projectFor(key: string) {
  return PROJECTS[key] ?? FALLBACK_PROJECT;
}

const HOME_THREADS: readonly HomeThread[] = [
  {
    id: "composer-spec",
    title: "Pin the Pi TUI keybindings in the composer spec",
    project: projectFor("honk"),
    status: "needs-you",
    branch: "composer-spec",
    ago: "4m",
  },
  {
    id: "queue-first",
    title: "Queue-first composer",
    project: projectFor("honk"),
    status: "working",
    branch: "queue-first",
    ago: "now",
  },
  {
    id: "mockups",
    title: "Experience mockups from real source",
    project: projectFor("v7"),
    status: "working",
    branch: "mockups",
    ago: "2m",
  },
  {
    id: "turn-renderer",
    title: "Receipts at settle in the turn renderer",
    project: projectFor("honk"),
    status: "recent",
    branch: "turn-renderer",
    ago: "1h",
  },
  {
    id: "pierre-file-view",
    title: "Workbench file view on Pierre",
    project: projectFor("honk"),
    status: "recent",
    branch: "pierre-file-view",
    ago: "3h",
  },
  {
    id: "git-chip",
    title: "Agent-driven Git actions as one chip",
    project: projectFor("honk"),
    status: "recent",
    ago: "5h",
  },
  {
    id: "connections-empty",
    title: "Connections page empty state",
    project: projectFor("openpoke"),
    status: "recent",
    ago: "2d",
  },
];

const THREAD_GROUPS: readonly { label: string; status: ThreadStatus }[] = [
  { label: "Needs you", status: "needs-you" },
  { label: "Working", status: "working" },
  { label: "Recent", status: "recent" },
];

const NAV_PROJECTS: readonly Project[] = [
  FALLBACK_PROJECT,
  projectFor("honk"),
  projectFor("v7"),
  projectFor("openpoke"),
];

function ListRow(props: { children: ReactNode; selected?: boolean }) {
  return (
    <div
      className={cn(
        "flex min-h-7 w-full min-w-0 shrink-0 items-center gap-1.5 rounded-[6px] px-2.5 py-1.5 text-[13px]/5 whitespace-nowrap text-[#141414]",
        props.selected && "bg-[#14141414]",
      )}
    >
      {props.children}
    </div>
  );
}

const LIST_ROW_BUTTON =
  "flex min-h-7 w-full min-w-0 shrink-0 items-center gap-1.5 rounded-[6px] px-2.5 py-1.5 text-left text-[13px]/5 whitespace-nowrap text-[#141414] transition-colors duration-150";

function ListRowMeta(props: { children: ReactNode }) {
  return (
    <span className="ml-auto inline-flex shrink-0 items-center gap-1.5 text-[12px] whitespace-nowrap text-[#141414BD] tabular-nums">
      {props.children}
    </span>
  );
}

function NavGlyph(props: { threads: readonly HomeThread[] }) {
  if (props.threads.some((thread) => thread.status === "needs-you")) return <Matrix attention />;
  if (props.threads.some((thread) => thread.status === "working")) return <Matrix />;
  return <StatusDot className="bg-[#007041]" />;
}

function ProjectNav(props: {
  threads: readonly HomeThread[];
  filter: string;
  onFilter: (key: string) => void;
}) {
  return (
    <aside
      aria-label="Projects"
      className="hidden min-h-0 min-w-0 flex-col gap-4 overflow-hidden @4xl:flex"
    >
      <div className="flex h-7 shrink-0 items-center px-2.5 text-[#141414BD]">Projects</div>
      <div className="flex min-h-0 flex-col gap-px overflow-hidden pr-3">
        {NAV_PROJECTS.map((project) => {
          const threads =
            project.key === "all"
              ? props.threads
              : props.threads.filter((thread) => thread.project.key === project.key);
          const selected = props.filter === project.key;
          return (
            <button
              key={project.key}
              type="button"
              aria-pressed={selected}
              onClick={() => props.onFilter(project.key)}
              className={cn(
                LIST_ROW_BUTTON,
                selected ? "bg-[#14141414]" : "hover:bg-[#1414140A]",
                FOCUS_INSET,
              )}
            >
              <ProjectAvatar initial={project.initial} tone={project.tone} />
              <span className="min-w-0 flex-1 truncate">{project.label}</span>
              <ListRowMeta>
                <NavGlyph threads={threads} />
                {threads.length}
              </ListRowMeta>
            </button>
          );
        })}
        <ListRow>
          <span className="grid size-5 shrink-0 place-items-center text-[#141414BD]">
            <FolderAddIcon />
          </span>
          <span className="min-w-0 truncate">Add project</span>
        </ListRow>
      </div>
      <div className="min-h-0 flex-1" />
      <div className="mt-4 mb-8 flex shrink-0 flex-col gap-1 pr-3">
        <ListRow>
          <span className="grid size-5 shrink-0 place-items-center text-[#141414BD]">
            <GearIcon />
          </span>
          <span className="min-w-0 truncate">Settings</span>
        </ListRow>
      </div>
    </aside>
  );
}

function ThreadRow(props: { thread: HomeThread; selected: boolean; onSelect: () => void }) {
  const thread = props.thread;
  const badge = STATUS_BADGES[thread.status];
  return (
    <button
      type="button"
      aria-current={props.selected ? "true" : undefined}
      onClick={props.onSelect}
      className={cn(
        LIST_ROW_BUTTON,
        props.selected ? "bg-[#14141414]" : "hover:bg-[#1414140A]",
        thread.fresh && ENTER,
        FOCUS_INSET,
      )}
    >
      <span className="relative grid size-5 shrink-0 place-items-center">
        <ProjectAvatar initial={thread.project.initial} tone={thread.project.tone} />
        {badge ? (
          <span className="absolute right-[-3px] bottom-[-3px] grid place-items-center rounded-full bg-[#FCFCFC] p-[1.5px]">
            <StatusDot className={badge} />
          </span>
        ) : null}
      </span>
      <span className="min-w-0 flex-1 truncate">{thread.title}</span>
      <ListRowMeta>
        {thread.plan ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#8B570014] py-px pr-[6px] pl-[4px] text-[#8B5700]">
            <TodosIcon size={12} />
            Plan
          </span>
        ) : null}
        {thread.branch ? (
          <span className="max-w-[160px] truncate rounded-full bg-[#EAEAEA] px-[5px] py-px text-[#141414BD] @max-2xl:hidden">
            {thread.branch}
          </span>
        ) : null}
        {thread.ago}
      </ListRowMeta>
    </button>
  );
}

function ThreadGroups(props: {
  threads: readonly HomeThread[];
  selected: string | null;
  onSelect: (id: string) => void;
}) {
  return (
    <section aria-label="Threads" className="relative flex min-h-0 min-w-0 flex-col">
      <div className="flex min-h-0 flex-1 scrollbar-none flex-col overflow-y-auto overscroll-contain mask-[linear-gradient(to_bottom,black_calc(100%-48px),transparent)] pb-8">
        {THREAD_GROUPS.map((group) => {
          const threads = props.threads.filter((thread) => thread.status === group.status);
          if (threads.length === 0) return null;
          return (
            <div
              key={group.status}
              role="group"
              aria-label={group.label}
              className="flex shrink-0 flex-col"
            >
              <div className="flex items-center gap-1.5 px-2.5 py-1.5 text-[12px]/4 font-semibold text-[#1414145C]">
                <span className="text-[#141414BD]">{group.label}</span>
                <span className="tabular-nums">{threads.length}</span>
              </div>
              {threads.map((thread) => (
                <ThreadRow
                  key={thread.id}
                  thread={thread}
                  selected={props.selected === thread.id}
                  onSelect={() => props.onSelect(thread.id)}
                />
              ))}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function HomeComposerCard(props: {
  draft: string;
  onDraft: (text: string) => void;
  plan: boolean;
  onPlan: () => void;
  onSubmit: () => void;
}) {
  const inputId = useId();
  return (
    <div className="flex min-w-0 flex-col">
      <form
        className={cn(
          "relative flex min-h-24 min-w-0 flex-col rounded-[10px] bg-[#F3F3F3] transition-shadow duration-150 focus-within:shadow-[inset_0_0_0_1px_#14141433]",
          INPUT_RING_ACTIVE,
        )}
        onSubmit={(event) => {
          event.preventDefault();
          props.onSubmit();
        }}
      >
        <label htmlFor={inputId} className="sr-only">
          Start a thread
        </label>
        <textarea
          id={inputId}
          rows={2}
          value={props.draft}
          placeholder={props.plan ? "Describe what to plan" : "Ask Honk to build something"}
          onChange={(event) => props.onDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Tab" && event.shiftKey) {
              event.preventDefault();
              props.onPlan();
              return;
            }
            if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
            event.preventDefault();
            props.onSubmit();
          }}
          aria-keyshortcuts="Shift+Tab"
          className="block field-sizing-content min-h-[52px] w-full resize-none bg-transparent px-4 pt-4 pb-2 text-[14px] leading-[21px] tracking-[-0.15px] caret-[#141414] outline-none placeholder:text-[#1414145C]"
        />
        <div className="flex h-11 min-w-0 shrink-0 items-center gap-1.5 px-4">
          <IconButton>
            <PlusIcon />
          </IconButton>
          <span className="flex h-6 shrink-0 items-center gap-1.5 rounded-[6px] px-2 text-[12px] text-[#141414BD]">
            <CodexIcon />
            Fusion
          </span>
          <span className="min-w-0 flex-1" />
          <button
            type="button"
            aria-pressed={props.plan}
            onClick={props.onPlan}
            className={cn(
              "flex min-w-0 shrink items-center gap-1 overflow-hidden rounded-full px-2 py-[5px] text-[12px]/4 transition-colors duration-150",
              props.plan
                ? "bg-[#8B570014] text-[#8B5700] shadow-[inset_0_0_0_1px_#8B570033]"
                : "text-[#141414BD] shadow-[inset_0_0_0_1px_#14141414] hover:bg-[#1414140A] hover:text-[#141414]",
              FOCUS,
            )}
          >
            <TodosIcon className="text-[#8B5700]" />
            <span className="min-w-0 truncate">{props.plan ? "Plan Mode" : "Try Plan Mode"}</span>
            <kbd
              className={cn(
                "inline-flex h-4 min-w-4 shrink-0 items-center justify-center rounded-[6px] bg-[#F3F3F3] px-1 text-[10px] leading-none text-[#141414BD] shadow-[inset_0_0_0_1px_#14141414] @max-md:hidden",
                MONO,
              )}
            >
              Shift+Tab
            </kbd>
          </button>
          <SubmitButton
            disabled={props.draft.trim().length === 0}
            label={props.plan ? "Start planning" : "Start thread"}
          />
        </div>
      </form>
      <div className="mt-2 flex min-h-6 shrink-0 flex-wrap items-center justify-center gap-1.5 text-[12px] text-[#141414BD]">
        <span className="flex h-6 max-w-full items-center gap-1.5 rounded-[6px] px-2.5 text-[13px] leading-none text-[#141414]">
          <FolderIcon />
          <span className="truncate">honk</span>
          <ChevronDownIcon className="text-[#141414BD]" />
        </span>
        <span className="text-[#1414145C]">/</span>
        <span className="flex h-6 max-w-full items-center gap-1.5 rounded-[6px] px-2.5 text-[13px] leading-none text-[#141414]">
          <ComputerUseIcon />
          <span className="truncate">Main checkout</span>
          <ChevronDownIcon className="text-[#141414BD]" />
        </span>
        <span className="text-[#1414145C]">/</span>
        <span className="inline-flex min-w-0 items-center gap-1.5">
          <BranchIcon />
          <span className="max-w-[180px] truncate">main</span>
        </span>
      </div>
    </div>
  );
}

const HOME_TABS: readonly ThreadTab[] = [
  { id: "queue-first", title: "Queue-first composer", initial: "H", working: true },
  { id: "receipts", title: "Receipts at settle", initial: "H", working: false },
];

export function HonkHomeComposer() {
  const [draft, setDraft] = useState("Refactor the queue tray so Start All sends one turn");
  const [plan, setPlan] = useState(false);
  const [threads, setThreads] = useState<readonly HomeThread[]>(HOME_THREADS);
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState<string | null>(null);

  const visible =
    filter === "all" ? threads : threads.filter((thread) => thread.project.key === filter);

  const submit = () => {
    const title = draft.trim().replace(/\s+/g, " ");
    if (!title) return;
    const id = `new-${String(threads.length)}`;
    setThreads((current) => [
      { id, title, project: projectFor("honk"), status: "working", plan, fresh: true, ago: "now" },
      ...current,
    ]);
    setDraft("");
    setSelected(id);
    if (filter !== "all" && filter !== "honk") setFilter("all");
  };

  return (
    <Window homeActive tabs={HOME_TABS}>
      <div className="mx-auto flex size-full max-w-[1080px] min-w-0 flex-col overflow-hidden px-3 @4xl:px-6">
        <div className="mx-auto flex w-full max-w-[720px] min-w-0 shrink-0 flex-col justify-end py-4 @4xl:h-[256px]">
          <HomeComposerCard
            draft={draft}
            onDraft={setDraft}
            plan={plan}
            onPlan={() => setPlan((current) => !current)}
            onSubmit={submit}
          />
        </div>
        <div className="grid min-h-0 min-w-0 flex-1 grid-cols-1 gap-4 @4xl:grid-cols-[280px_minmax(0,720px)] @4xl:gap-8">
          <ProjectNav threads={threads} filter={filter} onFilter={setFilter} />
          <ThreadGroups threads={visible} selected={selected} onSelect={setSelected} />
        </div>
      </div>
    </Window>
  );
}
