"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

import { cn } from "~/lib/cn";

import { lucide } from "./open-paradigm-icons";

const UI_FONT =
  "[font-family:var(--font-inter),Inter,ui-sans-serif,system-ui,-apple-system,sans-serif]";
const BORDER = "border-[#E5E5E5]";
const MUTED_FG = "text-[#737373]";
const RANGE_BG = "bg-[#FFDED1]";
const SELECTED_BG = "bg-[#FFE5DB]";
const COLUMN_HOVER_BG = "bg-[#FFF5F0]";
const PRIMARY_BUTTON =
  "bg-[#FF4700] font-medium text-[#F2F2F2] shadow-xs transition-[background-color,opacity] duration-150 ease-out hover:bg-[#E94100] disabled:pointer-events-none disabled:opacity-50";
const FOCUS =
  "outline-none focus-visible:ring-2 focus-visible:ring-[#FF4700]/55 focus-visible:ring-offset-1 focus-visible:ring-offset-white";
const ROW_H = "h-[35px]";
const COL_MIN = 120;
const SPACER = 130;
const SPACER_NARROW = 36;

function LucideIcon(props: { name: keyof typeof lucide; size: number; className?: string }) {
  return (
    <svg
      width={props.size}
      height={props.size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("shrink-0", props.className)}
    >
      {lucide[props.name].map(([Tag, attrs]) => (
        <Tag key={JSON.stringify(attrs)} {...attrs} />
      ))}
    </svg>
  );
}

function SidebarIcon(props: { className?: string }) {
  return (
    <svg
      width="16"
      height="16"
      fill="none"
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={props.className}
    >
      <path
        d="M15.25 9.75L13 12L15.25 14.25"
        stroke="black"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      />
      <path
        d="M2.75 4.75H21.25V19.25H2.75V4.75Z"
        stroke="black"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      />
      <path d="M7.75 4.75V19.25" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function WindowSparkleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        clipRule="evenodd"
        d="M2 5.75C2 4.7835 2.7835 4 3.75 4H20.25C21.2165 4 22 4.7835 22 5.75V8.25C22 8.66421 21.6642 9 21.25 9C20.8358 9 20.5 8.66421 20.5 8.25V5.75C20.5 5.61193 20.3881 5.5 20.25 5.5H3.75C3.61193 5.5 3.5 5.61193 3.5 5.75V18.25C3.5 18.3881 3.61193 18.5 3.75 18.5H10.25C10.6642 18.5 11 18.8358 11 19.25C11 19.6642 10.6642 20 10.25 20H3.75C2.7835 20 2 19.2165 2 18.25V5.75ZM18 11C18.4142 11 18.75 11.3358 18.75 11.75C18.75 13.1341 19.0567 13.9596 19.5486 14.4514C20.0404 14.9433 20.8659 15.25 22.25 15.25C22.6642 15.25 23 15.5858 23 16C23 16.4142 22.6642 16.75 22.25 16.75C20.8659 16.75 20.0404 17.0567 19.5486 17.5486C19.0567 18.0404 18.75 18.8659 18.75 20.25C18.75 20.6642 18.4142 21 18 21C17.5858 21 17.25 20.6642 17.25 20.25C17.25 18.8659 16.9433 18.0404 16.4514 17.5486C15.9596 17.0567 15.1341 16.75 13.75 16.75C13.3358 16.75 13 16.4142 13 16C13 15.5858 13.3358 15.25 13.75 15.25C15.1341 15.25 15.9596 14.9433 16.4514 14.4514C16.9433 13.9596 17.25 13.1341 17.25 11.75C17.25 11.3358 17.5858 11 18 11ZM18 14.9036C17.8599 15.1231 17.6979 15.3263 17.5121 15.5121C17.3263 15.6979 17.1231 15.8599 16.9036 16C17.1231 16.1401 17.3263 16.3021 17.5121 16.4879C17.6979 16.6737 17.8599 16.8769 18 17.0964C18.1401 16.8769 18.3021 16.6737 18.4879 16.4879C18.6737 16.3021 18.8769 16.1401 19.0964 16C18.8769 15.8599 18.6737 15.6979 18.4879 15.5121C18.3021 15.3263 18.1401 15.1231 18 14.9036Z"
        fill="currentColor"
        fillRule="evenodd"
      />
      <path
        d="M7 8C7 8.55228 6.55228 9 6 9C5.44772 9 5 8.55228 5 8C5 7.44772 5.44772 7 6 7C6.55228 7 7 7.44772 7 8Z"
        fill="currentColor"
      />
      <path
        d="M10 8C10 8.55228 9.55228 9 9 9C8.44772 9 8 8.55228 8 8C8 7.44772 8.44772 7 9 7C9.55228 7 10 7.44772 10 8Z"
        fill="currentColor"
      />
      <path
        d="M12 9C12.5523 9 13 8.55228 13 8C13 7.44772 12.5523 7 12 7C11.4477 7 11 7.44772 11 8C11 8.55228 11.4477 9 12 9Z"
        fill="currentColor"
      />
    </svg>
  );
}

type Fact = "industry" | "hq" | "founded" | "ceo";

const companies: Record<string, { domain: string } & Record<Fact, string>> = {
  Stripe: {
    domain: "stripe.com",
    industry: "Payments",
    hq: "San Francisco",
    founded: "2010",
    ceo: "Patrick Collison",
  },
  Linear: {
    domain: "linear.app",
    industry: "Software",
    hq: "San Francisco",
    founded: "2019",
    ceo: "Karri Saarinen",
  },
  Vercel: {
    domain: "vercel.com",
    industry: "Developer tools",
    hq: "San Francisco",
    founded: "2015",
    ceo: "Guillermo Rauch",
  },
  Ramp: {
    domain: "ramp.com",
    industry: "Fintech",
    hq: "New York",
    founded: "2019",
    ceo: "Eric Glyman",
  },
  Notion: {
    domain: "notion.so",
    industry: "Productivity",
    hq: "San Francisco",
    founded: "2013",
    ceo: "Ivan Zhao",
  },
  Figma: {
    domain: "figma.com",
    industry: "Design",
    hq: "San Francisco",
    founded: "2012",
    ceo: "Dylan Field",
  },
  Datadog: {
    domain: "datadoghq.com",
    industry: "Observability",
    hq: "New York",
    founded: "2010",
    ceo: "Olivier Pomel",
  },
  Canva: {
    domain: "canva.com",
    industry: "Design",
    hq: "Sydney",
    founded: "2012",
    ceo: "Melanie Perkins",
  },
  Shopify: {
    domain: "shopify.com",
    industry: "E-commerce",
    hq: "Ottawa",
    founded: "2006",
    ceo: "Tobi Lütke",
  },
  Revolut: {
    domain: "revolut.com",
    industry: "Fintech",
    hq: "London",
    founded: "2015",
    ceo: "Nik Storonsky",
  },
  Klarna: {
    domain: "klarna.com",
    industry: "Payments",
    hq: "Stockholm",
    founded: "2005",
    ceo: "Sebastian Siemiatkowski",
  },
};

const initialCompanies = ["Stripe", "Linear", "Vercel", "Ramp", "Notion", "Figma"];
const extraCompanies = ["Datadog", "Canva", "Shopify", "Revolut", "Klarna"];

type Column = {
  id: string;
  name: string;
  type: string;
  prompt: string;
  format: string;
  fact: Fact | null;
};

const baseColumns: Column[] = [
  { id: "name", name: "Name", type: "Text", prompt: "", format: "", fact: null },
  { id: "domain", name: "Domain", type: "URL", prompt: "", format: "", fact: null },
  {
    id: "industry",
    name: "Industry",
    type: "Text",
    prompt: "What industry is this company in? Answer in one or two words.",
    format: "",
    fact: "industry",
  },
];

const columnTemplates: Omit<Column, "id">[] = [
  {
    name: "HQ",
    type: "Text",
    prompt: "Find the city where this company is headquartered.",
    format: "",
    fact: "hq",
  },
  {
    name: "Founded",
    type: "Number",
    prompt: "What year was this company founded?",
    format: "",
    fact: "founded",
  },
  {
    name: "CEO",
    type: "Text",
    prompt: "Who is the current CEO? Full name only.",
    format: "",
    fact: "ceo",
  },
];

const columnTypes = ["Text", "Number", "URL", "Email", "Select", "Multi-select"];

const sheets = ["Prospects", "Seed investors", "Conference leads", "Untitled Sheet"];

type Row = { id: string; company: string };
type CellStatus = "queued" | "processing";

const cellKey = (rowId: string, columnId: string) => `${rowId}:${columnId}`;

function reducedMotion() {
  return typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function Checkbox(props: { checked: boolean | "mixed" }) {
  const on = props.checked !== false;
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-4 items-center justify-center rounded-[4px] border-[1.5px] shadow-xs transition-colors duration-100",
        on ? "border-[#FF4700] bg-[#FF4700] text-white" : "border-[#E5E5E5]/70 bg-white",
      )}
    >
      {props.checked === "mixed" ? (
        <span className="h-[1.5px] w-2 rounded-full bg-white" />
      ) : on ? (
        <LucideIcon name="check" size={11} className="[&_path]:stroke-3" />
      ) : null}
    </span>
  );
}

function StatusBadge(props: { status: CellStatus }) {
  return props.status === "processing" ? (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-[2px] border bg-white px-1.5 text-[11px]/4 font-medium shadow-xs",
        BORDER,
      )}
    >
      <span className="size-1.5 rounded-full bg-[#FF4700] motion-safe:animate-pulse" />
      Processing
    </span>
  ) : (
    <span className="inline-flex shrink-0 items-center rounded-[2px] border border-[#E5E5E5]/50 bg-[#F5F5F5] px-1.5 text-[11px]/4 font-medium text-[#525252] shadow-xs">
      Queued
    </span>
  );
}

function Field(props: { label: string; htmlFor: string; children: ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={props.htmlFor} className="text-[11px] leading-none font-medium">
        {props.label}
      </label>
      {props.children}
    </div>
  );
}

const INPUT = cn(
  "w-full rounded-none border bg-white px-2 text-[12px] shadow-xs transition-[border-color,box-shadow] duration-150 outline-none placeholder:text-[#A3A3A3] focus-visible:border-[#FF4700]/70 focus-visible:ring-2 focus-visible:ring-[#FF4700]/20",
  BORDER,
);

function ColumnSettingsPopover(props: {
  column: Column;
  fresh: boolean;
  style: CSSProperties;
  canEnrich: boolean;
  onChange: (patch: Partial<Column>) => void;
  onEnrich: () => void;
  onClose: (restoreFocus: boolean) => void;
}) {
  const id = useId();
  const nameRef = useRef<HTMLInputElement>(null);
  const [formatOpen, setFormatOpen] = useState(props.column.format !== "");

  useEffect(() => {
    const input = nameRef.current;
    if (!input) return;
    input.focus({ preventScroll: true });
    if (props.fresh) input.select();
  }, [props.fresh]);

  return (
    <div
      role="dialog"
      aria-label={`${props.column.name} column settings`}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          props.onClose(true);
        }
      }}
      data-op-popover=""
      style={props.style}
      className={cn(
        "absolute z-30 grid w-[212px] gap-2.5 overflow-y-auto rounded-[8px] border bg-white p-3 text-[12px]/4 shadow-[0_8px_24px_-8px_rgba(0,0,0,0.18),0_1px_2px_rgba(0,0,0,0.06)] transition-[opacity,translate] duration-150 ease-out starting:-translate-y-1 starting:opacity-0 motion-reduce:starting:translate-y-0",
        BORDER,
      )}
    >
      <Field label="Column name" htmlFor={`${id}-name`}>
        <input
          ref={nameRef}
          id={`${id}-name`}
          value={props.column.name}
          onChange={(event) => props.onChange({ name: event.target.value })}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              event.currentTarget.blur();
            }
          }}
          className={cn(INPUT, "h-7")}
        />
      </Field>
      <Field label="Type" htmlFor={`${id}-type`}>
        <span className="relative">
          <select
            id={`${id}-type`}
            value={props.column.type}
            onChange={(event) => props.onChange({ type: event.target.value })}
            className={cn(INPUT, "h-7 cursor-pointer appearance-none pr-7 hover:bg-[#FAFAFA]")}
          >
            {columnTypes.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </select>
          <span
            className={cn(
              "pointer-events-none absolute top-1/2 right-2 -translate-y-1/2",
              MUTED_FG,
            )}
          >
            <LucideIcon name="chevronDown" size={14} />
          </span>
        </span>
      </Field>
      <Field label="Prompt" htmlFor={`${id}-prompt`}>
        <textarea
          id={`${id}-prompt`}
          value={props.column.prompt}
          onChange={(event) => props.onChange({ prompt: event.target.value })}
          placeholder='Add specific instructions for the agent, e.g., "Find the email from Apollo."'
          rows={3}
          className={cn(INPUT, "resize-none py-1.5 leading-[1.4]")}
        />
      </Field>
      <div>
        <button
          type="button"
          aria-expanded={formatOpen}
          aria-controls={`${id}-format`}
          onClick={() => setFormatOpen((open) => !open)}
          className={cn(
            "group flex items-center gap-2 rounded-[2px] text-left leading-5 text-[#FF4700] transition-colors hover:text-[#FF4700]/80",
            FOCUS,
          )}
        >
          <LucideIcon
            name="chevronRight"
            size={14}
            className={cn(
              "transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none",
              formatOpen && "rotate-90 group-hover:translate-x-0",
            )}
          />
          Add format instructions
        </button>
        {formatOpen ? (
          <div id={`${id}-format`} className="mt-2">
            <Field label="Format instructions" htmlFor={`${id}-format-input`}>
              <textarea
                id={`${id}-format-input`}
                value={props.column.format}
                onChange={(event) => props.onChange({ format: event.target.value })}
                placeholder="Describe the ideal response format for AI-generated content."
                rows={2}
                className={cn(INPUT, "resize-none py-1.5 leading-[1.4]")}
              />
            </Field>
          </div>
        ) : null}
      </div>
      <button
        type="button"
        disabled={!props.canEnrich}
        onClick={props.onEnrich}
        className={cn("flex h-8 items-center justify-center rounded-[4px]", PRIMARY_BUTTON, FOCUS)}
      >
        Enrich Column
      </button>
    </div>
  );
}

export function OpenParadigm() {
  const baseId = useId();
  const [rows, setRows] = useState<Row[]>(() =>
    initialCompanies.map((company, index) => ({ id: String(index + 1), company })),
  );
  const [columns, setColumns] = useState<Column[]>(baseColumns);
  const [values, setValues] = useState<Record<string, string>>(() => ({
    [cellKey("1", "industry")]: "Payments",
    [cellKey("2", "industry")]: "Software",
  }));
  const [status, setStatus] = useState<Record<string, CellStatus>>({});
  const [selected, setSelected] = useState<Set<string>>(() => new Set(["3", "4", "5", "6"]));
  const [highlighted, setHighlighted] = useState<string | null>("industry");
  const [popover, setPopover] = useState<{ columnId: string; fresh: boolean } | null>(null);
  const [popoverPos, setPopoverPos] = useState<{ left: number; top: number } | null>(null);
  const [sidebar, setSidebar] = useState<boolean | null>(null);
  const [announcement, setAnnouncement] = useState("");

  const areaRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const asideRef = useRef<HTMLElement>(null);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const pending = timers.current;
    return () => {
      for (const timer of pending) window.clearTimeout(timer);
    };
  }, []);

  const popoverColumn = popover ? columns.find((column) => column.id === popover.columnId) : null;

  const placePopover = () => {
    const area = areaRef.current;
    if (!area || !popover) return;
    const header = area.querySelector<HTMLElement>(`[data-col-header="${popover.columnId}"]`);
    if (!header) return;
    const areaRect = area.getBoundingClientRect();
    const rect = header.getBoundingClientRect();
    const width = 212;
    const left = Math.min(
      Math.max(rect.left - areaRect.left, 8),
      Math.max(areaRect.width - width - 8, 8),
    );
    const top = rect.bottom - areaRect.top + 6;
    setPopoverPos((current) =>
      current && current.left === left && current.top === top ? current : { left, top },
    );
  };

  useLayoutEffect(() => {
    placePopover();
  });

  useEffect(() => {
    if (!popover) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Element | null;
      if (target?.closest("[data-op-popover]") || target?.closest("[data-col-header]")) return;
      setPopover(null);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [popover]);

  const closePopover = (restoreFocus: boolean) => {
    const columnId = popover?.columnId;
    setPopover(null);
    if (restoreFocus && columnId) {
      areaRef.current
        ?.querySelector<HTMLElement>(`[data-col-header="${columnId}"] button`)
        ?.focus();
    }
  };

  const enrichable = (columnId: string | null) =>
    columns.find((column) => column.id === columnId)?.fact != null;

  const targetRows = (selection: Set<string>) =>
    selection.size > 0 ? rows.filter((row) => selection.has(row.id)) : rows;

  const enrich = (columnId: string) => {
    const column = columns.find((item) => item.id === columnId);
    if (!column?.fact) return;
    const fact = column.fact;
    const targets = targetRows(selected);
    const keys = targets.map((row) => cellKey(row.id, columnId));

    setStatus((current) => {
      const next = { ...current };
      for (const key of keys) next[key] = "queued";
      return next;
    });
    setAnnouncement(
      `Enriching ${targets.length} ${targets.length === 1 ? "cell" : "cells"} in ${column.name}.`,
    );

    const quick = reducedMotion();
    const stagger = quick ? 150 : 420;
    const work = quick ? 300 : 1100;
    targets.forEach((row, index) => {
      const key = cellKey(row.id, columnId);
      timers.current.push(
        window.setTimeout(
          () => setStatus((current) => ({ ...current, [key]: "processing" })),
          250 + index * stagger,
        ),
        window.setTimeout(
          () => {
            setStatus((current) => {
              const next = { ...current };
              delete next[key];
              return next;
            });
            setValues((current) => ({
              ...current,
              [key]: companies[row.company]?.[fact] ?? "",
            }));
            if (index === targets.length - 1) setAnnouncement(`${column.name} enriched.`);
          },
          250 + index * stagger + work,
        ),
      );
    });
  };

  const running = Object.keys(status).some((key) => key.endsWith(`:${highlighted}`));
  const canEnrich = enrichable(highlighted) && !running;

  const usedTemplates = columns.length - baseColumns.length;
  const nextTemplate = columnTemplates[usedTemplates];

  const addColumn = () => {
    if (!nextTemplate) return;
    const columnId = `col_${usedTemplates + 1}`;
    setColumns((current) => [...current, { id: columnId, ...nextTemplate }]);
    setHighlighted(columnId);
    setPopover({ columnId, fresh: true });
    window.setTimeout(() => {
      const scroller = scrollRef.current;
      scroller?.scrollTo({ left: scroller.scrollWidth, behavior: "auto" });
    }, 0);
  };

  const nextCompany = extraCompanies[rows.length - initialCompanies.length];
  const addRow = () => {
    if (!nextCompany) return;
    setRows((current) => [...current, { id: String(current.length + 1), company: nextCompany }]);
    setAnnouncement(`Added ${nextCompany}.`);
    window.setTimeout(() => {
      const scroller = scrollRef.current;
      scroller?.scrollTo({
        top: scroller.scrollHeight,
        behavior: reducedMotion() ? "auto" : "smooth",
      });
    }, 0);
  };

  const deleteColumn = (columnId: string) => {
    setColumns((current) => current.filter((column) => column.id !== columnId));
    if (highlighted === columnId) setHighlighted(null);
    if (popover?.columnId === columnId) setPopover(null);
  };

  const toggleRow = (rowId: string) =>
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(rowId)) next.delete(rowId);
      else next.add(rowId);
      return next;
    });

  const allChecked: boolean | "mixed" =
    selected.size === 0 ? false : selected.size === rows.length ? true : "mixed";

  const headerClick = (columnId: string) => {
    setHighlighted(columnId);
    setPopover((current) => (current?.columnId === columnId ? null : { columnId, fresh: false }));
  };

  const toggleSidebar = () => {
    const visible = asideRef.current ? asideRef.current.offsetParent !== null : false;
    setSidebar(!visible);
  };

  const collapsedOnly = (collapsed: string, open: string, auto: string) =>
    sidebar === null ? cn(collapsed, auto) : sidebar ? open : collapsed;

  const tableMinWidth = 40 + columns.length * COL_MIN;

  return (
    <div
      role="group"
      aria-label="Open Paradigm sheet"
      className={cn(
        "@container w-full overflow-hidden rounded-[10px] bg-white text-[#0A0A0A] antialiased shadow-[0_1px_2px_rgba(0,0,0,0.06),0_8px_24px_-12px_rgba(0,0,0,0.18),0_0_0_0.5px_rgba(0,0,0,0.14)]",
        UI_FONT,
      )}
    >
      <div className={cn("flex h-7 items-center gap-3 border-b bg-[#FAFAFA] px-2.5", BORDER)}>
        <span aria-hidden="true" className="flex shrink-0 items-center gap-[5px]">
          <span className="size-2 rounded-full bg-[#FF5F57]" />
          <span className="size-2 rounded-full bg-[#FEBC2E]" />
          <span className="size-2 rounded-full bg-[#28C840]" />
        </span>
        <span className="mx-auto flex h-[18px] w-full max-w-[260px] min-w-0 items-center justify-center gap-1 rounded-[5px] bg-white px-2 text-[9.5px] text-[#737373] shadow-[inset_0_0_0_1px_#E5E5E5]">
          <LucideIcon name="lock" size={10} className="opacity-60" />
          <span className="truncate">localhost:3000/sheets/prospects</span>
        </span>
        <span aria-hidden="true" className="hidden w-[34px] shrink-0 @min-[400px]:block" />
      </div>
      <div className="relative flex aspect-4/5 w-full @min-[420px]:aspect-5/4 @min-[600px]:aspect-16/10">
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label="Toggle sheets sidebar"
          aria-expanded={sidebar ?? undefined}
          className={cn(
            "absolute top-[9px] left-2 z-40 flex size-[30px] items-center justify-center rounded-[4px] text-[#0A0A0A] transition-colors hover:bg-[#0A0A0A]/5",
            FOCUS,
          )}
        >
          <SidebarIcon className={collapsedOnly("rotate-180", "", "@min-[720px]:rotate-0")} />
        </button>
        <aside
          ref={asideRef}
          aria-label="Sheets"
          className={cn(
            "w-[152px] shrink-0 flex-col border-r bg-[#FAFAFA]",
            BORDER,
            sidebar === null ? "hidden @min-[720px]:flex" : sidebar ? "flex" : "hidden",
          )}
        >
          <div className="flex h-12 items-center justify-between gap-2 pr-2 pl-12">
            <span className="min-w-0 truncate text-[12px] font-medium">Prospects</span>
            <span
              aria-hidden="true"
              className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#EFEFEF] text-[11px] font-medium"
            >
              D
            </span>
          </div>
          <ul className="flex min-h-0 flex-1 flex-col gap-1 p-2">
            {sheets.map((sheet) => (
              <li
                key={sheet}
                aria-current={sheet === "Prospects" ? "page" : undefined}
                className={cn(
                  "flex w-full items-center rounded-[2px] px-2 py-1.5 text-[12px]/4",
                  sheet === "Prospects" ? "bg-[#F0F0F0] text-[#171717]" : "text-[#404040]",
                )}
              >
                <span className="line-clamp-1">{sheet}</span>
              </li>
            ))}
          </ul>
          <div className="flex h-11 items-center justify-between gap-2 px-2 pb-2">
            <span
              className={cn(
                "flex h-8 items-center gap-1 rounded-[4px] border bg-white px-3 text-[12px] font-medium whitespace-nowrap shadow-xs",
                BORDER,
              )}
            >
              <LucideIcon name="plus" size={14} />
              New sheet
            </span>
            <span className="flex size-[30px] items-center justify-center rounded-[4px]">
              <WindowSparkleIcon />
            </span>
          </div>
        </aside>

        <div className="relative flex min-w-0 flex-1 flex-col bg-white">
          <header
            className={cn(
              "flex h-12 shrink-0 items-center gap-2 border-b pr-3",
              BORDER,
              collapsedOnly("pl-12", "pl-4", "@min-[720px]:pl-4"),
            )}
          >
            <div
              className={cn(
                "flex min-w-0 items-baseline gap-2",
                collapsedOnly("flex", "hidden", "@min-[720px]:hidden"),
              )}
            >
              <span className="truncate text-[13px] font-medium">Prospects</span>
              <span className={cn("hidden text-[11px] tabular-nums @min-[360px]:inline", MUTED_FG)}>
                {selected.size > 0
                  ? `${selected.size} of ${rows.length} selected`
                  : `${rows.length} rows`}
              </span>
            </div>
            <button
              type="button"
              onClick={() => highlighted && enrich(highlighted)}
              disabled={!canEnrich}
              title="Enrich selected cells."
              className={cn(
                "ml-auto flex h-8 shrink-0 items-center rounded-none px-4 text-[12px]",
                PRIMARY_BUTTON,
                FOCUS,
              )}
            >
              Enrich
            </button>
          </header>

          <div ref={areaRef} className="relative min-h-0 flex-1 bg-[#F5F5F5]/40">
            <div
              ref={scrollRef}
              onScroll={placePopover}
              className="h-full scrollbar-thin overflow-auto overscroll-contain"
            >
              <table
                className="w-full min-w-(--op-min) table-fixed border-separate border-spacing-0 text-[12px]/4 @md:min-w-(--op-min-wide)"
                style={
                  {
                    "--op-min": `${tableMinWidth + SPACER_NARROW}px`,
                    "--op-min-wide": `${tableMinWidth + SPACER}px`,
                  } as CSSProperties
                }
              >
                <caption className="sr-only">Prospects</caption>
                <colgroup>
                  <col style={{ width: 40 }} />
                  {columns.map((column) => (
                    <col key={column.id} />
                  ))}
                  <col className="w-9 @md:w-[130px]" />
                </colgroup>
                <thead>
                  <tr>
                    <th
                      scope="col"
                      className={cn(
                        "sticky top-0 left-0 z-20 border-r border-b bg-white p-0",
                        ROW_H,
                        BORDER,
                      )}
                    >
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={allChecked}
                        aria-label="Select all rows"
                        onClick={() =>
                          setSelected(
                            allChecked === true ? new Set() : new Set(rows.map((row) => row.id)),
                          )
                        }
                        className={cn("flex size-full items-center justify-center", FOCUS)}
                      >
                        <Checkbox checked={allChecked} />
                      </button>
                    </th>
                    {columns.map((column) => {
                      const active = highlighted === column.id;
                      return (
                        <th
                          key={column.id}
                          scope="col"
                          data-col-header={column.id}
                          className={cn(
                            "group/header sticky top-0 z-10 border-r border-b p-0 text-left font-medium",
                            column.id === "name" && "left-10 z-20",
                            ROW_H,
                            "border-r-[#E5E5E5]/70 border-b-[#E5E5E5]",
                            active ? "bg-[#FFE6DC]" : "bg-white",
                          )}
                        >
                          <div className="flex h-full items-center">
                            <button
                              type="button"
                              aria-haspopup="dialog"
                              aria-expanded={popover?.columnId === column.id}
                              onClick={() => headerClick(column.id)}
                              className={cn(
                                "flex h-full min-w-0 flex-1 items-center pl-2 text-left text-[#0A0A0A]/95 transition-colors hover:bg-[#FFE6DC]/70",
                                FOCUS,
                                "focus-visible:ring-offset-0 focus-visible:ring-inset",
                              )}
                            >
                              <span className="truncate">{column.name || "Untitled"}</span>
                            </button>
                            {column.fact ? (
                              <button
                                type="button"
                                aria-label={`Delete ${column.name} column`}
                                onClick={() => deleteColumn(column.id)}
                                className={cn(
                                  "mr-1 flex size-5 shrink-0 items-center justify-center rounded-[4px] text-[#737373] transition-colors hover:bg-[#0A0A0A]/6 hover:text-[#0A0A0A]",
                                  FOCUS,
                                )}
                              >
                                <LucideIcon name="trash" size={12} />
                              </button>
                            ) : null}
                          </div>
                        </th>
                      );
                    })}
                    <th
                      scope="col"
                      className={cn("sticky top-0 z-10 border-b bg-white p-0", ROW_H, BORDER)}
                    >
                      <span className="sr-only">Add column</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, rowIndex) => {
                    const isSelected = selected.has(row.id);
                    const company = companies[row.company];
                    return (
                      <tr key={row.id} className="group/row">
                        <td
                          className={cn(
                            "sticky left-0 z-5 border-r border-b p-0",
                            ROW_H,
                            "border-r-[#E5E5E5] border-b-[#E5E5E5]/55",
                            isSelected ? SELECTED_BG : "bg-white",
                          )}
                        >
                          <button
                            type="button"
                            role="checkbox"
                            aria-checked={isSelected}
                            aria-label={`Select row ${rowIndex + 1}, ${row.company}`}
                            onClick={() => toggleRow(row.id)}
                            className={cn(
                              "group/sel relative flex size-full items-center justify-center tabular-nums",
                              FOCUS,
                              "focus-visible:ring-offset-0 focus-visible:ring-inset",
                            )}
                          >
                            <span
                              className={cn(
                                "transition-opacity duration-100",
                                isSelected
                                  ? "opacity-0"
                                  : "group-hover/row:opacity-0 group-focus-visible/sel:opacity-0",
                              )}
                            >
                              {rowIndex + 1}
                            </span>
                            <span
                              className={cn(
                                "absolute inset-0 flex items-center justify-center transition-opacity duration-100",
                                isSelected
                                  ? "opacity-100"
                                  : "opacity-0 group-hover/row:opacity-100 group-focus-visible/sel:opacity-100",
                              )}
                            >
                              <Checkbox checked={isSelected} />
                            </span>
                            <span
                              aria-hidden="true"
                              className={cn(
                                "absolute top-1/2 right-0 -translate-y-1/2 opacity-0 transition-opacity group-hover/row:opacity-100",
                                MUTED_FG,
                              )}
                            >
                              <LucideIcon name="grip" size={11} />
                            </span>
                          </button>
                        </td>
                        {columns.map((column) => {
                          const key = cellKey(row.id, column.id);
                          const cellStatus = status[key];
                          const isTarget =
                            highlighted === column.id &&
                            column.fact !== null &&
                            (selected.size === 0 || isSelected);
                          const inColumn = highlighted === column.id;
                          const value =
                            column.id === "name"
                              ? row.company
                              : column.id === "domain"
                                ? company?.domain
                                : values[key];
                          return (
                            <td
                              key={column.id}
                              className={cn(
                                "overflow-hidden border-r border-b px-2 whitespace-nowrap transition-colors duration-150",
                                column.id === "name" &&
                                  "sticky left-10 z-5 shadow-[4px_0_8px_-6px_rgba(0,0,0,0.12)]",
                                ROW_H,
                                "border-r-[#E5E5E5]/60 border-b-[#E5E5E5]/55",
                                isTarget
                                  ? RANGE_BG
                                  : inColumn
                                    ? COLUMN_HOVER_BG
                                    : isSelected
                                      ? "bg-[#FFF8F5]"
                                      : "bg-white",
                                cellStatus && "text-center",
                              )}
                            >
                              {cellStatus ? (
                                <StatusBadge status={cellStatus} />
                              ) : column.id === "domain" ? (
                                <span className="block truncate underline decoration-[#0A0A0A]/30 underline-offset-2">
                                  {value}
                                </span>
                              ) : value ? (
                                <span
                                  key={value}
                                  className="block truncate transition-opacity duration-300 ease-out starting:opacity-0"
                                >
                                  {value}
                                </span>
                              ) : null}
                            </td>
                          );
                        })}
                        <td aria-hidden="true" className={cn("p-0", ROW_H)} />
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <button
              type="button"
              onClick={addColumn}
              disabled={!nextTemplate}
              title={nextTemplate ? undefined : "That's every column in this demo"}
              className={cn(
                "absolute top-0 right-0 z-20 flex items-center justify-center gap-2 rounded-none text-[12px]",
                ROW_H,
                "w-9 @md:w-[130px]",
                PRIMARY_BUTTON,
                "shadow-none disabled:opacity-60",
                FOCUS,
                "focus-visible:ring-offset-0 focus-visible:ring-inset",
              )}
            >
              <LucideIcon name="plus" size={14} />
              <span className="sr-only @md:not-sr-only">Add column</span>
            </button>

            {popover && popoverColumn && popoverPos ? (
              <ColumnSettingsPopover
                key={popoverColumn.id}
                column={popoverColumn}
                fresh={popover.fresh}
                canEnrich={popoverColumn.fact !== null}
                style={{
                  left: popoverPos.left,
                  top: popoverPos.top,
                  maxHeight: `calc(100% - ${popoverPos.top + 8}px)`,
                }}
                onChange={(patch) =>
                  setColumns((current) =>
                    current.map((column) =>
                      column.id === popoverColumn.id ? { ...column, ...patch } : column,
                    ),
                  )
                }
                onEnrich={() => {
                  enrich(popoverColumn.id);
                  closePopover(true);
                }}
                onClose={closePopover}
              />
            ) : null}
          </div>

          <button
            type="button"
            onClick={addRow}
            disabled={!nextCompany}
            className={cn(
              "flex h-9 shrink-0 items-center justify-center border-t bg-white text-[12px] font-medium transition-colors hover:bg-[#FAFAFA] disabled:text-[#A3A3A3]",
              BORDER,
              FOCUS,
              "focus-visible:ring-offset-0 focus-visible:ring-inset",
            )}
          >
            {nextCompany ? "+ Add row" : "Sheet is full for this demo"}
          </button>
          <p id={`${baseId}-status`} role="status" className="sr-only">
            {announcement}
          </p>
        </div>
      </div>
    </div>
  );
}
