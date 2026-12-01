import { cn } from "~/lib/cn";

const UI_FONT = "[font-family:Inter,ui-sans-serif,system-ui,-apple-system,sans-serif]";
const BORDER = "border-[#E5E5E5]";
const HEADER_BORDER = "border-[#E5E5E5]/70";
const COLUMN_BORDER = "border-[#E5E5E5]/60";
const ROW_BORDER = "border-b border-[#E5E5E5]/45";
const MUTED_FG = "text-[#737373]";
const PRIMARY_BUTTON = "bg-[#FF4700] font-medium text-[#EEEEEE] shadow-xs";

const sheets = [
  { name: "Dev tools prospects", active: true },
  { name: "Seed investors", active: false },
  { name: "Conference leads", active: false },
  { name: "Untitled Sheet", active: false },
];

const rows = [
  { id: "1", company: "Stripe", website: "stripe.com", industry: "Payments", status: "done" },
  {
    id: "2",
    company: "Linear",
    website: "linear.app",
    industry: "Developer Tools",
    status: "done",
  },
  { id: "3", company: "Vercel", website: "vercel.com", industry: "", status: "processing" },
  { id: "4", company: "Ramp", website: "ramp.com", industry: "", status: "processing" },
  { id: "5", company: "Notion", website: "notion.so", industry: "", status: "queued" },
  { id: "6", company: "Figma", website: "figma.com", industry: "", status: "queued" },
  { id: "7", company: "", website: "", industry: "", status: "" },
  { id: "8", company: "", website: "", industry: "", status: "" },
];

const HOVERED_ROW = "2";

function LucideIcon(props: { size: number; children: React.ReactNode }) {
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
    >
      {props.children}
    </svg>
  );
}

function PlusIcon() {
  return (
    <LucideIcon size={14}>
      <path d="M5 12h14" />
      <path d="M12 5v14" />
    </LucideIcon>
  );
}

function TrashIcon() {
  return (
    <LucideIcon size={12}>
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
      <path d="M3 6h18" />
      <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </LucideIcon>
  );
}

function SidebarIcon(props: { collapsed?: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={props.collapsed ? "rotate-180" : undefined}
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

function GripIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
      <circle cx="4" cy="2.5" r="1" />
      <circle cx="8" cy="2.5" r="1" />
      <circle cx="4" cy="6" r="1" />
      <circle cx="8" cy="6" r="1" />
      <circle cx="4" cy="9.5" r="1" />
      <circle cx="8" cy="9.5" r="1" />
    </svg>
  );
}

function Checkbox() {
  return <span className={`block size-4 rounded-[4px] border ${BORDER} bg-white shadow-xs`} />;
}

function Avatar() {
  return (
    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#F5F5F5] text-[11px] font-medium">
      D
    </span>
  );
}

function SidebarToggle(props: { collapsed?: boolean; className: string }) {
  return (
    <span className={cn("absolute top-0 left-0 z-50 h-11 items-center px-2 pt-2", props.className)}>
      <span className="flex size-[30px] items-center justify-center rounded-[4px] text-[#0A0A0A]">
        <SidebarIcon collapsed={props.collapsed} />
      </span>
    </span>
  );
}

function Sidebar() {
  return (
    <aside
      className={`relative hidden w-[164px] shrink-0 flex-col border-r ${BORDER} bg-[#FAFAFA] @2xl:flex`}
    >
      <SidebarToggle className="flex" />
      <div className="flex h-11 items-center justify-between gap-2 px-2 pt-2 pl-12">
        <span className="min-w-0 truncate text-[12px] font-medium">Dev tools prospects</span>
        <Avatar />
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-1 px-2 py-2">
        {sheets.map((sheet) => (
          <span
            key={sheet.name}
            className={cn(
              "flex w-full items-center rounded-[2px] px-2 py-1.5 text-[12px] leading-4",
              sheet.active && "bg-[#F5F5F5] text-[#171717]",
            )}
          >
            <span className="line-clamp-1">{sheet.name}</span>
          </span>
        ))}
      </div>
      <div className="flex h-11 items-center justify-between gap-2 px-2 pb-2">
        <span
          className={`flex h-8 items-center gap-1 rounded-[4px] border ${BORDER} px-3 text-[12px] font-medium shadow-xs`}
        >
          <PlusIcon />
          New sheet
        </span>
        <span className="flex size-[30px] items-center justify-center rounded-[4px]">
          <WindowSparkleIcon />
        </span>
      </div>
    </aside>
  );
}

function HeaderCell(props: { label: string }) {
  return (
    <div
      className={`flex h-[35px] shrink-0 items-center justify-between gap-1 border-r ${HEADER_BORDER} pr-1 pl-2 font-medium text-[#0A0A0A]/95 shadow-[inset_0_-1px_0_0_#E5E5E5] @md:pl-3`}
    >
      <span className="min-w-0 truncate">{props.label}</span>
      <span className="flex size-6 shrink-0 items-center justify-center rounded-[4px]">
        <TrashIcon />
      </span>
    </div>
  );
}

function BodyCell(props: { children?: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        `flex h-[35px] shrink-0 items-center overflow-hidden border-r ${COLUMN_BORDER} ${ROW_BORDER} px-2 whitespace-nowrap @md:px-3`,
        props.className,
      )}
    >
      {props.children}
    </div>
  );
}

function StatusBadge(props: { status: string }) {
  if (props.status === "processing") {
    return (
      <span
        className={`inline-flex shrink-0 items-center rounded-[2px] border ${BORDER} px-1.5 text-[11px] leading-4 font-medium shadow-xs`}
      >
        Processing
      </span>
    );
  }
  return (
    <span className="inline-flex shrink-0 items-center rounded-[2px] border border-[#E5E5E5]/50 bg-[#F5F5F5] px-1.5 text-[11px] leading-4 font-medium text-[#171717] shadow-xs">
      Queued
    </span>
  );
}

function SelectorColumn() {
  return (
    <div className={`flex w-11 shrink-0 flex-col border-r ${BORDER}`}>
      <div className="flex h-[35px] shrink-0 items-center justify-center shadow-[inset_0_-1px_0_0_#E5E5E5]">
        <Checkbox />
      </div>
      {rows.map((row) => (
        <div
          key={row.id}
          className={`relative flex h-[35px] shrink-0 items-center justify-center ${ROW_BORDER} tabular-nums`}
        >
          {row.id === HOVERED_ROW ? (
            <>
              <Checkbox />
              <span className={`absolute top-1/2 right-0.5 -translate-y-1/2 ${MUTED_FG}`}>
                <GripIcon />
              </span>
            </>
          ) : (
            row.id
          )}
        </div>
      ))}
    </div>
  );
}

function Grid() {
  return (
    <div className="flex h-full min-w-0 bg-white text-[13px] leading-4 text-[#0A0A0A]">
      <SelectorColumn />
      <div className="flex min-w-0 grow basis-0 flex-col">
        <HeaderCell label="Company" />
        {rows.map((row) => (
          <BodyCell key={row.id}>
            <span className="truncate">{row.company}</span>
          </BodyCell>
        ))}
      </div>
      <div className="flex min-w-0 grow-[1.1] basis-0 flex-col">
        <HeaderCell label="Website" />
        {rows.map((row) => (
          <BodyCell key={row.id}>
            <span className="truncate underline">{row.website}</span>
          </BodyCell>
        ))}
      </div>
      <div className="relative flex min-w-0 grow-[1.05] basis-0 flex-col">
        <HeaderCell label="Industry" />
        {rows.map((row) => (
          <BodyCell
            key={row.id}
            className={cn(
              row.status !== "" && "bg-[#FFDED1]",
              (row.status === "processing" || row.status === "queued") && "justify-center",
            )}
          >
            {row.status === "processing" || row.status === "queued" ? (
              <StatusBadge status={row.status} />
            ) : (
              <span className="truncate">{row.industry}</span>
            )}
          </BodyCell>
        ))}
        <span className="pointer-events-none absolute inset-x-0 top-[35px] h-[210px] border border-[#FF4700]/80" />
      </div>
      <div className="hidden min-w-0 grow-[0.85] basis-0 flex-col @md:flex">
        <HeaderCell label="HQ" />
        {rows.map((row) => (
          <BodyCell key={row.id} />
        ))}
      </div>
      <div className="hidden w-[130px] shrink-0 @md:block" />
    </div>
  );
}

function ColumnSettingsPopover() {
  return (
    <div
      className={`absolute top-[87px] right-2 z-30 hidden w-[212px] gap-2.5 rounded-[8px] border ${BORDER} bg-white p-3 text-[12px] leading-4 shadow-md @min-[600px]:grid`}
    >
      <div className="grid gap-1.5">
        <span className="text-[11px] leading-none font-medium">Column name</span>
        <span className={`flex h-7 items-center border ${BORDER} px-2`}>HQ</span>
      </div>
      <div className="grid gap-1.5">
        <span className="text-[11px] leading-none font-medium">Type</span>
        <span
          className={`flex h-7 items-center justify-between border ${BORDER} bg-[#E5E5E5] px-2 shadow-xs`}
        >
          Text
          <span className={MUTED_FG}>
            <LucideIcon size={14}>
              <path d="m6 9 6 6 6-6" />
            </LucideIcon>
          </span>
        </span>
      </div>
      <div className="grid gap-1.5">
        <span className="text-[11px] leading-none font-medium">Prompt</span>
        <span className={`block min-h-[52px] border ${BORDER} px-2 py-1.5 leading-[1.4] shadow-xs`}>
          Find the city where the company is headquartered.
        </span>
      </div>
      <span className="flex items-center gap-2 leading-5 text-[#FF4700]">
        <LucideIcon size={14}>
          <path d="m9 18 6-6-6-6" />
        </LucideIcon>
        Add format instructions
      </span>
      <span className={`flex h-8 items-center justify-center rounded-[4px] ${PRIMARY_BUTTON}`}>
        Enrich Column
      </span>
    </div>
  );
}

/** Open Paradigm's sheet screen: sheets sidebar, Enrich toolbar, AG Grid mid-enrichment and a column popover. */
export function OpenParadigm() {
  return (
    <div
      className={`@container relative flex aspect-[16/10] w-full overflow-hidden rounded-[2px] bg-[#FDFDFD] text-[#0A0A0A] antialiased ${UI_FONT}`}
    >
      <Sidebar />
      <SidebarToggle collapsed className="flex @2xl:hidden" />
      <div className="relative flex min-w-0 flex-1 flex-col bg-white">
        <header className={`flex h-12 shrink-0 items-center justify-end border-b ${BORDER} px-4`}>
          <span className={`flex h-8 items-center px-4 text-[12px] opacity-50 ${PRIMARY_BUTTON}`}>
            Enrich
          </span>
        </header>
        <div className="relative min-h-0 flex-1 overflow-hidden bg-[#F5F5F5]/30">
          <Grid />
          <span
            className={`absolute top-0 right-0 z-20 hidden h-9 w-[130px] items-center justify-center gap-2 text-[12px] @md:flex ${PRIMARY_BUTTON}`}
          >
            <PlusIcon />
            Add column
          </span>
        </div>
        <span
          className={`flex h-9 shrink-0 items-center justify-center border-y ${BORDER} text-[12px] font-medium shadow-xs`}
        >
          + Add row
        </span>
        <ColumnSettingsPopover />
      </div>
    </div>
  );
}
