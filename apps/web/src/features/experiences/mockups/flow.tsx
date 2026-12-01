import { cn } from "~/lib/cn";

const UI_FONT = "[font-family:Inter,ui-sans-serif,system-ui,-apple-system,sans-serif]";
const EDITOR_FONT =
  "[font-family:ui-sans-serif,-apple-system,BlinkMacSystemFont,'Segoe_UI_Variable_Display','Segoe_UI',Helvetica,Arial,sans-serif]";
const MONO_FONT = "[font-family:ui-monospace,'SF_Mono',Menlo,Monaco,Consolas,monospace]";
const ELEVATION_100 = "shadow-[0_0_0.5px_rgba(0,0,0,0.3),0_1px_3px_rgba(0,0,0,0.15)]";
const MUTED_FG = "text-[#71717A]";
const BORDER = "border-[#E4E4E7]";

const documents = [
  { title: "Notes on Attention Is All You Need", active: true },
  { title: "Weekly review", active: false },
  { title: "Reading list", active: false },
  { title: "Untitled Document", active: false },
];

const headings = [
  { title: "Overview", depth: 2, active: true },
  { title: "Why attention", depth: 3, active: false },
  { title: "Architecture", depth: 2, active: false },
  { title: "Multi-head attention", depth: 3, active: false },
  { title: "Results", depth: 2, active: false },
];

const insertPreview = [
  "## Key results",
  "- 28.4 BLEU on WMT 2014 English-to-German",
  "- 41.8 BLEU on WMT 2014 English-to-French",
];

function SidebarIcon(props: { filled?: boolean }) {
  if (props.filled) {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M4.75 4C3.23122 4 2 5.23122 2 6.75V17.25C2 18.7688 3.23122 20 4.75 20H19.25C20.7688 20 22 18.7688 22 17.25V6.75C22 5.23122 20.7688 4 19.25 4H4.75ZM3.5 6.75C3.5 6.05964 4.05964 5.5 4.75 5.5H10.5V18.5H4.75C4.05964 18.5 3.5 17.9404 3.5 17.25V6.75Z"
          fill="currentColor"
        />
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M7 9.5C6.44772 9.5 6 9.05228 6 8.5C6 7.94772 6.44772 7.5 7 7.5C7.55228 7.5 8 7.94772 8 8.5C8 9.05228 7.55228 9.5 7 9.5ZM7 13C6.44772 13 6 12.5523 6 12C6 11.4477 6.44772 11 7 11C7.55228 11 8 11.4477 8 12C8 12.5523 7.55228 13 7 13ZM7 16.5C6.44772 16.5 6 16.0523 6 15.5C6 14.9477 6.44772 14.5 7 14.5C7.55228 14.5 8 14.9477 8 15.5C8 16.0523 7.55228 16.5 7 16.5Z"
          fill="currentColor"
        />
      </svg>
    );
  }
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M11.25 4.75H4.75C3.64543 4.75 2.75 5.64543 2.75 6.75V17.25C2.75 18.3546 3.64543 19.25 4.75 19.25H11.25M11.25 4.75H19.25C20.3546 4.75 21.25 5.64543 21.25 6.75V17.25C21.25 18.3546 20.3546 19.25 19.25 19.25H11.25M11.25 4.75V19.25"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
        strokeLinejoin="round"
      />
      <path
        d="M6.25 8.5C6.25 8.91421 6.58579 9.25 7 9.25C7.41421 9.25 7.75 8.91421 7.75 8.5C7.75 8.08579 7.41421 7.75 7 7.75C6.58579 7.75 6.25 8.08579 6.25 8.5ZM6.25 12C6.25 12.4142 6.58579 12.75 7 12.75C7.41421 12.75 7.75 12.4142 7.75 12C7.75 11.5858 7.41421 11.25 7 11.25C6.58579 11.25 6.25 11.5858 6.25 12ZM6.25 15.5C6.25 15.9142 6.58579 16.25 7 16.25C7.41421 16.25 7.75 15.9142 7.75 15.5C7.75 15.0858 7.41421 14.75 7 14.75C6.58579 14.75 6.25 15.0858 6.25 15.5Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="0.5"
      />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path
        d="M6 2.5v6M3 5.5h6"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PaperIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M8.75 6.75H15.25M8.75 10.75H15.25M8.75 14.75H11.25M6.75 21.25H17.25C18.3546 21.25 19.25 20.3546 19.25 19.25V4.75C19.25 3.64543 18.3546 2.75 17.25 2.75H6.75C5.64543 2.75 4.75 3.64543 4.75 4.75V19.25C4.75 20.3546 5.64543 21.25 6.75 21.25Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BubbleChatIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M21.75 12C21.75 6.84375 17.9583 3.75 12 3.75C6.04167 3.75 2.25 6.84375 2.25 12C2.25 13.3368 3.17054 15.6055 3.3145 15.9522C3.32742 15.9833 3.34021 16.0117 3.3518 16.0433C3.45089 16.3136 3.85722 17.7527 2.25 19.8828C4.41667 20.914 6.71766 19.2188 6.71766 19.2188C8.30963 20.0597 10.2038 20.25 12 20.25C17.9583 20.25 21.75 17.1562 21.75 12Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
        strokeLinejoin="round"
      />
    </svg>
  );
}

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

function FileTextIcon() {
  return (
    <LucideIcon size={12}>
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
      <path d="M10 9H8" />
      <path d="M16 13H8" />
      <path d="M16 17H8" />
    </LucideIcon>
  );
}

function ChevronDownIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12.1768 12.7625C12.0791 12.8601 11.9209 12.8601 11.8232 12.7625L8.53033 9.46958C8.23744 9.17668 7.76256 9.17668 7.46967 9.46958C7.17678 9.76247 7.17678 10.2373 7.46967 10.5302L10.7626 13.8231C11.446 14.5065 12.554 14.5065 13.2374 13.8231L16.5303 10.5302C16.8232 10.2373 16.8232 9.76247 16.5303 9.46958C16.2374 9.17668 15.7626 9.17668 15.4697 9.46958L12.1768 12.7625Z"
        fill="currentColor"
      />
    </svg>
  );
}

function Kbd(props: { children: string }) {
  return (
    <kbd
      className={`rounded-[4px] border ${BORDER} bg-[#F4F4F5] px-2 py-0.5 text-[11px] leading-4 ${MUTED_FG} ${MONO_FONT}`}
    >
      {props.children}
    </kbd>
  );
}

function Sidebar() {
  return (
    <aside
      className={`relative hidden w-[156px] shrink-0 flex-col border-r ${BORDER} bg-[#F7F7F7] @2xl:flex`}
    >
      <span className="absolute top-2 left-3 text-[#71717A]/70">
        <SidebarIcon />
      </span>
      <div className="h-[44px] shrink-0" />
      <div className="flex min-w-0 flex-col p-2">
        <div className="flex h-8 items-center rounded-[10px] px-2 text-[13px] font-medium tracking-[0.005em] text-[#1A1A1A]">
          Notes
          <span className="ml-auto flex size-4 items-center justify-center">
            <PlusIcon />
          </span>
        </div>
        <div className="flex flex-col gap-1 px-2">
          {documents.map((doc) => (
            <div
              key={doc.title}
              className={cn(
                "flex h-8 min-w-0 items-center gap-2 rounded-[5px] px-2 text-[11px] leading-4 tracking-[0.005em]",
                doc.active && "bg-[#F5F5F5] font-medium",
              )}
            >
              <span className="shrink-0 text-[#1A1A1A]">
                <PaperIcon />
              </span>
              <span className="min-w-0 truncate text-[#404040]">{doc.title}</span>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}

function TocBars() {
  return (
    <div className="absolute top-[92px] right-[18px] z-[5] flex flex-col gap-3">
      {headings.map((heading) => (
        <span
          key={heading.title}
          className={cn(
            "block h-0.5 rounded-[2px]",
            heading.depth === 2 ? "ml-1 w-3" : "ml-2 w-2",
            heading.active ? "bg-[#18181B]" : "bg-[#18181B]/20",
          )}
        />
      ))}
    </div>
  );
}

function GhostTextHoverCard() {
  return (
    <div
      className={`absolute bottom-full -left-4 z-10 mb-1 flex w-max items-center rounded-[10px] border ${BORDER} bg-[#FAFAFA] p-2 text-[11px] leading-4 text-[#1A1A1A] shadow-md ${UI_FONT}`}
    >
      <span className="mr-3 flex items-center">
        <span className="mr-1 shrink-0">Accept All:</span>
        <Kbd>Tab</Kbd>
      </span>
      <span className="flex items-center @min-[400px]/editor:mr-3">
        <span className="mr-1 shrink-0">Accept Word:</span>
        <Kbd>⌘</Kbd>
        <span className="mx-px">+</span>
        <Kbd>→</Kbd>
      </span>
      <span className="hidden items-center @min-[400px]/editor:flex">
        <span className="mr-1 shrink-0">Cancel:</span>
        <Kbd>Esc</Kbd>
      </span>
    </div>
  );
}

function EditorView() {
  return (
    <div className="@container/editor relative flex min-w-0 flex-1 flex-col">
      <span className="absolute top-2 left-3 text-[#71717A]/70 @2xl:hidden">
        <SidebarIcon filled />
      </span>
      <div className="flex shrink-0 justify-end gap-2 pt-2 pr-3 pb-1">
        <span
          className={`flex h-8 items-center gap-1.5 rounded-[5px] px-2 text-[11px] font-medium @lg:hidden ${MUTED_FG}`}
        >
          <BubbleChatIcon />
          Chat
        </span>
        <span
          className={`hidden h-8 items-center gap-1.5 rounded-[5px] border ${BORDER} bg-[#F5F5F5]/50 px-2 text-[11px] font-medium text-[#1A1A1A] @lg:flex`}
        >
          <BubbleChatIcon />
          Chat
        </span>
        <span className="flex size-8 items-center justify-center rounded-[5px] bg-[#F4F4F5] text-[12px] leading-4">
          D
        </span>
      </div>
      <div className="shrink-0 pl-5">
        <h1 className="-ml-1 truncate rounded-[5px] px-2 py-1 text-[20px] leading-6 font-medium">
          Notes on Attention Is All You Need
        </h1>
      </div>
      <div className="relative min-h-0 flex-1 overflow-hidden">
        <TocBars />
        <div
          className={`px-8 pt-1 text-[14px] leading-[1.6] text-[#1A1A1A] @2xl:pr-10 ${EDITOR_FONT}`}
        >
          <h2 className="mt-3 mb-1 px-0.5 py-[3px] text-[1.5em] leading-[1.3] font-semibold">
            Overview
          </h2>
          <p className="px-0.5 py-[3px]">
            The Transformer replaces recurrence and convolutions with attention alone, so a whole
            sequence trains in parallel instead of one step at a time.
          </p>
          <h3 className="mt-[1em] mb-1 px-0.5 py-[3px] text-[1.25em] leading-[1.3] font-semibold">
            Why attention
          </h3>
          <div className="relative mt-10">
            <GhostTextHoverCard />
            <p className="px-0.5 py-[3px]">
              Self-attention links every position to every other in a single step, so the model
              <span className="mx-px inline-block h-[1.15em] w-px translate-y-[0.2em] bg-[#18181B]" />
              <span className={MUTED_FG}>
                {" "}
                picks up long-range dependencies that recurrent networks tend to lose.
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function InsertTextToolCard() {
  return (
    <div
      className={`overflow-hidden rounded-[4px] border border-[#E5E7EB] bg-white ${ELEVATION_100}`}
    >
      <div className={`flex items-center justify-between gap-4 border-b ${BORDER} px-2 py-1`}>
        <p className="truncate text-[11px] leading-4 font-medium text-[#374151]">
          Confirm Text Insertion
        </p>
        <div className="flex shrink-0 gap-1">
          <span className="flex size-6 items-center justify-center rounded-[10px] text-[#6B7280]">
            <LucideIcon size={16}>
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </LucideIcon>
          </span>
          <span className="flex size-6 items-center justify-center rounded-[10px] text-[#22C55E]">
            <LucideIcon size={16}>
              <path d="M20 6 9 17l-5-5" />
            </LucideIcon>
          </span>
        </div>
      </div>
      <div className="relative max-h-20 overflow-hidden mask-b-from-60% mask-b-to-95% p-2">
        <div
          className={`text-[11px] leading-4 break-words whitespace-pre-wrap text-[#1A1A1A] ${MONO_FONT}`}
        >
          {insertPreview.join("\n")}
        </div>
      </div>
      <div className="flex justify-center border-t border-[#F3F4F6] p-1 text-[#6B7280]">
        <ChevronDownIcon />
      </div>
    </div>
  );
}

function ChatInput() {
  return (
    <div className="w-full p-2">
      <div className={`overflow-hidden rounded-[10px] bg-white ${ELEVATION_100}`}>
        <div className="relative">
          <p className={`py-3 pr-12 pl-4 text-[11px] leading-4 ${MUTED_FG}`}>
            Ask Flow a question...
          </p>
          <span
            className={`absolute top-1/2 right-3 -translate-y-1/2 rounded-[10px] p-1.5 opacity-50 ${MUTED_FG}`}
          >
            <LucideIcon size={20}>
              <path d="m5 12 7-7 7 7" />
              <path d="M12 19V5" />
            </LucideIcon>
          </span>
        </div>
        <div className={`flex items-center justify-end gap-2 border-t ${BORDER} px-3 py-2`}>
          <span className={`rounded-[4px] p-1 ${MUTED_FG}`}>
            <LucideIcon size={16}>
              <path d="m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551" />
            </LucideIcon>
          </span>
          <span className="h-4 w-px bg-[#E4E4E7]" />
          <span className={`rounded-[4px] px-2 py-1 text-[12px] leading-4 ${MUTED_FG}`}>
            Suggestions
          </span>
        </div>
      </div>
    </div>
  );
}

function ChatPanel() {
  return (
    <aside
      className={`hidden w-[228px] shrink-0 flex-col border-l ${BORDER} bg-[#FAFAFA] @lg:flex`}
    >
      <div className="flex min-h-0 flex-1 flex-col justify-end gap-4 overflow-hidden px-3 pt-3">
        <article className="flex justify-end text-[12px] leading-relaxed">
          <div className="flex flex-col gap-2 rounded-[4px] bg-[#F4F4F5] p-2">
            <div className="mb-1 flex">
              <div className={`overflow-hidden rounded-[4px] border ${BORDER}`}>
                <div className={`w-[150px] bg-[#FAFAFA] p-1.5 text-[10px] leading-4 ${MUTED_FG}`}>
                  <span className="mr-1 inline-block align-[-2px]">
                    <FileTextIcon />
                  </span>
                  <span className="font-medium text-[#1A1A1A]">attention-is-all-you-need.pdf</span>
                </div>
              </div>
            </div>
            <p className="my-1 leading-relaxed">
              Summarize the key results and add them to my notes.
            </p>
          </div>
        </article>
        <article className="flex flex-col gap-2 text-[12px] leading-relaxed">
          <p className="my-1 leading-relaxed">
            Here are the key results from the paper. Insert them into your note?
          </p>
          <div className="mt-2">
            <InsertTextToolCard />
          </div>
        </article>
      </div>
      <ChatInput />
    </aside>
  );
}

/** Flow's editor screen: Notes sidebar, Plate document with copilot ghost text, and the chat agent inserting from a PDF. */
export function FlowWriting() {
  return (
    <div
      className={`@container flex aspect-[16/10] w-full overflow-hidden rounded-[2px] bg-[#FAFAFA] text-[#1A1A1A] antialiased ${UI_FONT}`}
    >
      <Sidebar />
      <EditorView />
      <ChatPanel />
    </div>
  );
}
