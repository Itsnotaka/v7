"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

import { cn } from "~/lib/cn";

import {
  AppShell,
  BADGE,
  BottomFade,
  BUTTON_GHOST,
  BUTTON_OUTLINE,
  BUTTON_PRIMARY,
  CompWindow,
  FAINT_INK,
  FIELD_LINE,
  FOCUS,
  Glyph,
  HAIRLINE,
  HAIRLINE_FILL,
  INK,
  MUTED_INK,
  MUTED_SURFACE,
  ON_PRIMARY,
  PRIMARY_FAINT_INK,
  PRIMARY_SURFACE,
  prefersReducedMotion,
  rovingKeyDown,
  SOFT_INK,
  SUCCESS_SOFT,
  Toast,
  useOverflowFade,
  useToast,
  WARNING_SOFT,
} from "./comp-ai-shared";

const SHELL_BUTTON =
  "inline-flex h-6 shrink-0 items-center gap-1 rounded-[4px] px-2 text-[10.5px] font-medium whitespace-nowrap";

const tabs = [
  { id: "overview", label: "Overview", wide: false },
  { id: "content", label: "Content", wide: false },
  { id: "mappings", label: "Mappings", wide: false },
  { id: "versions", label: "Versions", wide: true },
  { id: "activity", label: "Activity", wide: true },
  { id: "comments", label: "Comments", wide: true },
] as const;
type Tab = (typeof tabs)[number]["id"];

const viewModes = [
  { id: "editor", label: "Editor View" },
  { id: "pdf", label: "PDF View" },
] as const;
type ViewMode = (typeof viewModes)[number]["id"];

type Decision = "pending" | "accepted" | "rejected";
type SuggestionId = "reviews" | "vendors" | "offboarding";
const suggestionOrder: SuggestionId[] = ["reviews", "vendors", "offboarding"];

type Message =
  | { id: number; role: "user"; text: string }
  | { id: number; role: "assistant"; text: string; tools: string[] };

const initialMessages: Message[] = [
  {
    id: 1,
    role: "user",
    text: "Add a section covering third-party vendor access controls.",
  },
  {
    id: 2,
    role: "assistant",
    tools: ["Fetched vendors", "Policy updated"],
    text: "I added a Third-Party Vendor Access section based on your vendors, and widened quarterly reviews to cover contractors.",
  },
];

const INITIAL_IDS = 2;

const replies: { text: string; tools: string[]; adds?: SuggestionId }[] = [
  {
    tools: ["Read policy", "Policy updated"],
    text: "Done. Vendor access now ends within 24 hours of a contract ending. Review it in the editor.",
    adds: "offboarding",
  },
  {
    tools: ["Read policy"],
    text: "Every edit stays a suggestion until you accept it. Nothing reaches auditors until you publish.",
  },
  {
    tools: ["Fetched controls"],
    text: "This policy covers SOC 2 CC6.1–CC6.3 and ISO 27001 A.5.15 and A.5.18. The vendor section also supports A.5.19.",
  },
];

function Bullet(props: { children: string }) {
  return (
    <li className="relative pl-3">
      <span className="absolute top-[6px] left-0 size-1 rounded-full bg-[oklch(0.145_0_0)]" />
      {props.children}
    </li>
  );
}

function ToolDone(props: { label: string }) {
  return (
    <div className={cn("flex items-center gap-1.5 text-[9.5px]", FAINT_INK)}>
      <Glyph name="check" className={cn("size-2.5", PRIMARY_FAINT_INK)} strokeWidth={3} />
      <span>{props.label}</span>
    </div>
  );
}

const INSERT =
  "bg-[hsl(142_71%_45%/0.08)] py-1.5 pr-2.5 pl-3.5 shadow-[inset_3px_0_0_hsl(142_71%_45%/0.6)]";
const REMOVE =
  "bg-[hsl(0_84%_60%/0.08)] py-1.5 pr-2.5 pl-3.5 line-through opacity-70 shadow-[inset_3px_0_0_hsl(0_84%_60%/0.9)]";
const ICON_ACTION =
  "flex h-4 items-center gap-1 rounded-[3px] px-1.5 text-[9.5px]/4 font-medium transition-colors duration-150";

function Suggestion(props: {
  id: SuggestionId;
  summary: string;
  current: boolean;
  onDecide: (decision: Decision) => void;
  children: ReactNode;
}) {
  return (
    <div
      data-suggestion={props.id}
      className={cn(
        "my-1 rounded-[4px] transition-shadow duration-200 ease-out",
        props.current && "shadow-[0_0_0_1.5px_hsl(142_71%_45%/0.45)]",
      )}
    >
      <div
        role="toolbar"
        aria-label={`Suggestion: ${props.summary}`}
        className="flex gap-1 rounded-t-[4px] border-b border-[hsl(142_71%_45%/0.15)] bg-[hsl(142_71%_45%/0.06)] px-2 py-[3px]"
      >
        <button
          type="button"
          onClick={() => props.onDecide("accepted")}
          className={cn(
            ICON_ACTION,
            FOCUS,
            "text-[hsl(142_71%_30%)] hover:bg-[hsl(142_71%_45%/0.14)]",
          )}
        >
          <Glyph name="check" className="size-2.5" strokeWidth={3} />
          Accept
        </button>
        <button
          type="button"
          onClick={() => props.onDecide("rejected")}
          className={cn(ICON_ACTION, FOCUS, "text-[hsl(0_84%_45%)] hover:bg-[hsl(0_84%_60%/0.1)]")}
        >
          <Glyph name="close" className="size-2.5" strokeWidth={3} />
          Reject
        </button>
      </div>
      {props.children}
    </div>
  );
}

function PolicyDocument(props: {
  decisions: Record<SuggestionId, Decision>;
  offered: Set<SuggestionId>;
  current: SuggestionId | null;
  review: boolean;
  onDecide: (id: SuggestionId, decision: Decision) => void;
}) {
  const decide = (id: SuggestionId) => (decision: Decision) => props.onDecide(id, decision);
  const state = (id: SuggestionId): Decision | "absent" =>
    props.offered.has(id) ? props.decisions[id] : "absent";
  const pending = (id: SuggestionId) => props.review && state(id) === "pending";
  const shown = (id: SuggestionId) => state(id) === "accepted";

  const reviewsNew =
    "Access is reviewed quarterly by system owners, including vendor and contractor accounts.";
  const reviewsOld = "Access is reviewed quarterly by system owners.";

  const vendorSection = (
    <>
      <h2 className="mb-0.5 text-[12px]/4 font-semibold">Third-Party Vendor Access</h2>
      <p>Vendors get the minimum access they need, approved by the Security Lead.</p>
      <ul className="mt-1 ml-2 flex flex-col gap-0.5">
        <Bullet>AWS: production access limited to named engineers</Bullet>
        <Bullet>GitHub: SSO and MFA required for all collaborators</Bullet>
      </ul>
    </>
  );
  const offboardingText =
    "Vendor and contractor access is revoked within 24 hours of a contract ending.";

  return (
    <div className="text-[10px] leading-[15px]">
      <h2 className="mb-1.5 text-[12px]/4 font-semibold">Access Reviews</h2>
      {pending("reviews") ? (
        <>
          <Suggestion
            id="reviews"
            summary="include vendor and contractor accounts in reviews"
            current={props.current === "reviews"}
            onDecide={decide("reviews")}
          >
            <p className={INSERT}>
              <span className="sr-only">Insert: </span>
              {reviewsNew}
            </p>
          </Suggestion>
          <p className={cn("mb-2", REMOVE)}>
            <span className="sr-only">Delete: </span>
            {reviewsOld}
          </p>
        </>
      ) : (
        <p className="mb-2">{shown("reviews") ? reviewsNew : reviewsOld}</p>
      )}

      {pending("vendors") ? (
        <Suggestion
          id="vendors"
          summary="add a Third-Party Vendor Access section"
          current={props.current === "vendors"}
          onDecide={decide("vendors")}
        >
          <div className={INSERT}>
            <span className="sr-only">Insert: </span>
            {vendorSection}
          </div>
        </Suggestion>
      ) : shown("vendors") ? (
        <div className="mb-2">{vendorSection}</div>
      ) : null}

      {pending("offboarding") ? (
        <Suggestion
          id="offboarding"
          summary="revoke vendor access within 24 hours"
          current={props.current === "offboarding"}
          onDecide={decide("offboarding")}
        >
          <div className={INSERT}>
            <span className="sr-only">Insert: </span>
            <h2 className="mb-0.5 text-[12px]/4 font-semibold">Offboarding</h2>
            <p>{offboardingText}</p>
          </div>
        </Suggestion>
      ) : shown("offboarding") ? (
        <div className="mb-2">
          <h2 className="mb-0.5 text-[12px]/4 font-semibold">Offboarding</h2>
          <p>{offboardingText}</p>
        </div>
      ) : null}

      <h2 className="mt-2.5 mb-0.5 text-[12px]/4 font-semibold">Authentication</h2>
      <p className="mb-2">
        Every workforce account signs in through SSO with MFA. Shared accounts are not permitted,
        and service accounts are owned by a named engineer.
      </p>
      <h2 className="mb-0.5 text-[12px]/4 font-semibold">Exceptions</h2>
      <p>Exceptions are approved by the Security Lead, logged in Comp, and expire after 90 days.</p>
    </div>
  );
}

function SuggestionsBar(props: {
  pending: SuggestionId[];
  index: number;
  onMove: (delta: number) => void;
  onAll: (decision: Decision) => void;
  onDismiss: () => void;
}) {
  const total = props.pending.length;
  return (
    <div
      role="toolbar"
      aria-label="Suggested changes"
      className={cn(
        "flex items-center justify-between gap-2 rounded-[7px] border bg-white p-1 shadow-[0_2px_8px_hsl(0_0%_0%/0.1),0_0_0_1px_hsl(0_0%_0%/0.04)]",
        HAIRLINE,
      )}
    >
      <div className="flex items-center">
        <button
          type="button"
          aria-label="Previous suggestion"
          onClick={() => props.onMove(-1)}
          disabled={total < 2}
          className={cn("flex size-5 items-center justify-center rounded-[4px]", BUTTON_GHOST)}
        >
          <Glyph name="chevronUp" className="size-3" />
        </button>
        <button
          type="button"
          aria-label="Next suggestion"
          onClick={() => props.onMove(1)}
          disabled={total < 2}
          className={cn("flex size-5 items-center justify-center rounded-[4px]", BUTTON_GHOST)}
        >
          <Glyph name="chevronDown" className="size-3" />
        </button>
        <span className={cn("ml-1 text-[10.5px] tabular-nums", MUTED_INK)}>
          {Math.min(props.index + 1, total)}/{total}
        </span>
      </div>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => props.onAll("accepted")}
          className={cn(
            "flex h-5 items-center rounded-[4px] px-2 text-[9.5px] font-medium whitespace-nowrap",
            BUTTON_PRIMARY,
          )}
        >
          Accept all
        </button>
        <button
          type="button"
          onClick={() => props.onAll("rejected")}
          className={cn(
            "flex h-5 items-center rounded-[4px] px-2 text-[9.5px] font-medium whitespace-nowrap",
            BUTTON_OUTLINE,
            HAIRLINE,
          )}
        >
          Reject all
        </button>
        <span aria-hidden="true" className={cn("mx-0.5 h-3.5 w-px", HAIRLINE_FILL)} />
        <button
          type="button"
          aria-label="Hide suggestions bar"
          onClick={props.onDismiss}
          className={cn("flex size-5 items-center justify-center rounded-[4px]", BUTTON_GHOST)}
        >
          <Glyph name="close" className="size-2.5" />
        </button>
      </div>
    </div>
  );
}

function PolicyAssistant(props: {
  messages: Message[];
  thinking: boolean;
  onSend: (text: string) => void;
  onClose: () => void;
}) {
  const inputId = useId();
  const [draft, setDraft] = useState("");
  const log = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = log.current;
    if (!el) return;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  }, [props.messages.length, props.thinking]);

  const send = () => {
    const text = draft.trim();
    if (!text || props.thinking) return;
    props.onSend(text);
    setDraft("");
  };

  return (
    <aside aria-label="AI Assistant" className="hidden min-w-[200px] flex-3 @min-[600px]:flex">
      <div
        className={cn(
          "flex size-full flex-col overflow-hidden rounded-[5px] border bg-white shadow-sm",
          HAIRLINE,
        )}
      >
        <div
          className={cn(
            "flex shrink-0 items-center justify-between py-1 pr-1 pl-2.5",
            PRIMARY_SURFACE,
            ON_PRIMARY,
          )}
        >
          <span className="text-[10.5px] leading-[14px] font-semibold">AI Assistant</span>
          <button
            type="button"
            aria-label="Close AI Assistant"
            onClick={props.onClose}
            className={cn(
              "flex size-5 items-center justify-center rounded-[4px] opacity-70 transition-opacity hover:bg-white/10 hover:opacity-100",
              FOCUS,
            )}
          >
            <Glyph name="close" className="size-3" />
          </button>
        </div>
        <div
          ref={log}
          role="log"
          aria-live="polite"
          className="flex min-h-0 flex-1 scrollbar-none flex-col gap-2.5 overflow-y-auto overscroll-contain p-2.5"
        >
          <div className="mt-auto" />
          {props.messages.map((message) =>
            message.role === "user" ? (
              <div key={message.id} className="flex justify-end">
                <div
                  className={cn(
                    "max-w-[90%] rounded-[12px] rounded-br-[3px] px-2.5 py-1.5 text-[10px] leading-[14px]",
                    message.id > INITIAL_IDS &&
                      "transition-[opacity,translate] duration-200 ease-out starting:translate-y-1 starting:opacity-0 motion-reduce:starting:translate-y-0",
                    PRIMARY_SURFACE,
                    ON_PRIMARY,
                  )}
                >
                  {message.text}
                </div>
              </div>
            ) : (
              <div
                key={message.id}
                className={cn(
                  "flex flex-col gap-1.5 text-[10px] leading-[15px]",
                  message.id > INITIAL_IDS &&
                    "transition-opacity duration-300 ease-out starting:opacity-0",
                )}
              >
                {message.tools.slice(0, -1).map((tool) => (
                  <ToolDone key={tool} label={tool} />
                ))}
                <p>{message.text}</p>
                {message.tools.length > 0 ? <ToolDone label={message.tools.at(-1) ?? ""} /> : null}
              </div>
            ),
          )}
          {props.thinking ? (
            <div className={cn("flex items-center gap-1.5 text-[9.5px]", FAINT_INK)}>
              <span className="flex gap-0.5" aria-hidden="true">
                <span className="size-1 rounded-full bg-current motion-safe:animate-pulse" />
                <span className="size-1 rounded-full bg-current [animation-delay:150ms] motion-safe:animate-pulse" />
                <span className="size-1 rounded-full bg-current [animation-delay:300ms] motion-safe:animate-pulse" />
              </span>
              Reading the policy
            </div>
          ) : null}
        </div>
        <form
          className={cn("shrink-0 border-t px-2.5 py-2", HAIRLINE)}
          onSubmit={(event) => {
            event.preventDefault();
            send();
          }}
        >
          <div
            className={cn(
              "flex flex-col rounded-[5px] border shadow-xs transition-[border-color,box-shadow] duration-150 focus-within:border-[oklch(0.3797_0.077172_167.6784/0.5)] focus-within:ring-2 focus-within:ring-[oklch(0.3797_0.077172_167.6784/0.15)]",
              FIELD_LINE,
            )}
          >
            <label htmlFor={inputId} className="sr-only">
              Message the AI Assistant
            </label>
            <textarea
              id={inputId}
              rows={1}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  send();
                }
              }}
              placeholder="Let me know what to edit..."
              className="field-sizing-content max-h-12 min-h-[22px] resize-none bg-transparent px-2 pt-1.5 text-[10px] leading-[14px] outline-none placeholder:text-[oklch(0.45_0_0)]"
            />
            <div className="flex justify-end p-1">
              <button
                type="submit"
                aria-label="Send"
                disabled={!draft.trim() || props.thinking}
                className={cn(
                  "flex size-5 items-center justify-center rounded-[4px]",
                  BUTTON_PRIMARY,
                  "disabled:opacity-40",
                )}
              >
                <Glyph name="enter" className="size-3" />
              </button>
            </div>
          </div>
        </form>
      </div>
    </aside>
  );
}

function Panel(props: { children: ReactNode }) {
  return <div className="min-h-0 flex-1 overflow-y-auto pt-2.5 pb-3">{props.children}</div>;
}

function MetaList(props: { items: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="grid max-w-[360px] grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-[10.5px]">
      {props.items.map((item) => (
        <div key={item.label} className="contents">
          <dt className={MUTED_INK}>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function ListRows(props: {
  rows: { key: string; lead: ReactNode; text: ReactNode; meta?: ReactNode }[];
}) {
  return (
    <ul className={cn("flex flex-col border-t text-[10.5px]", HAIRLINE)}>
      {props.rows.map((row) => (
        <li key={row.key} className={cn("flex items-center gap-2.5 border-b py-1.5", HAIRLINE)}>
          <span className="w-[68px] shrink-0">{row.lead}</span>
          <span className="min-w-0 flex-1 truncate">{row.text}</span>
          {row.meta ? (
            <span className={cn("shrink-0 text-[9.5px]", MUTED_INK)}>{row.meta}</span>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

const mappings = [
  { id: "CC6.1", framework: "SOC 2", text: "Logical access security" },
  { id: "CC6.2", framework: "SOC 2", text: "User registration and authorization" },
  { id: "CC6.3", framework: "SOC 2", text: "Role-based access and removal" },
  { id: "A.5.15", framework: "ISO 27001", text: "Access control" },
  { id: "A.5.18", framework: "ISO 27001", text: "Access rights" },
  { id: "A.5.19", framework: "ISO 27001", text: "Supplier relationships" },
];

export function AiPolicyEditor() {
  const baseId = useId();
  const [tab, setTab] = useState<Tab>("content");
  const [mode, setMode] = useState<ViewMode>("editor");
  const [decisions, setDecisions] = useState<Record<SuggestionId, Decision>>({
    reviews: "pending",
    vendors: "pending",
    offboarding: "pending",
  });
  const [offered, setOffered] = useState<Set<SuggestionId>>(() => new Set(["reviews", "vendors"]));
  const [cursor, setCursor] = useState(0);
  const [barHidden, setBarHidden] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(true);
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [replyIndex, setReplyIndex] = useState(0);
  const [thinking, setThinking] = useState(false);
  const [published, setPublished] = useState(false);
  const toast = useToast();
  const doc = useOverflowFade<HTMLDivElement>();
  const replyTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(replyTimer.current), []);

  const pending = suggestionOrder.filter((id) => offered.has(id) && decisions[id] === "pending");
  const index = Math.min(cursor, Math.max(pending.length - 1, 0));
  const current = pending[index] ?? null;
  const accepted = suggestionOrder.filter(
    (id) => offered.has(id) && decisions[id] === "accepted",
  ).length;

  const scrollToSuggestion = (id: SuggestionId) => {
    const scroller = doc.ref.current;
    const target = scroller?.querySelector<HTMLElement>(`[data-suggestion="${id}"]`);
    if (!scroller || !target) return;
    const top =
      target.getBoundingClientRect().top -
      scroller.getBoundingClientRect().top +
      scroller.scrollTop -
      8;
    scroller.scrollTo({ top, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };

  const decide = (id: SuggestionId, decision: Decision) => {
    setDecisions((state) => ({ ...state, [id]: decision }));
    const remaining = pending.filter((item) => item !== id).length;
    if (remaining === 0) {
      toast.show(
        decision === "accepted"
          ? "All suggestions resolved. Draft v1 is ready to publish."
          : "All suggestions resolved.",
      );
    }
  };

  const decideAll = (decision: Decision) => {
    setDecisions((state) => {
      const next = { ...state };
      for (const id of pending) next[id] = decision;
      return next;
    });
    toast.show(
      decision === "accepted"
        ? `Accepted ${pending.length} ${pending.length === 1 ? "change" : "changes"}. Draft v1 is ready to publish.`
        : `Rejected ${pending.length} ${pending.length === 1 ? "change" : "changes"}.`,
    );
  };

  const move = (delta: number) => {
    if (pending.length === 0) return;
    const next = (index + delta + pending.length) % pending.length;
    setCursor(next);
    const id = pending[next];
    if (id) scrollToSuggestion(id);
  };

  const send = (text: string) => {
    setMessages((list) => [...list, { id: Date.now(), role: "user", text }]);
    setThinking(true);
    const reply = replies[replyIndex % replies.length];
    setReplyIndex((value) => value + 1);
    if (!reply) return;
    replyTimer.current = window.setTimeout(
      () => {
        setThinking(false);
        setMessages((list) => [
          ...list,
          { id: Date.now(), role: "assistant", text: reply.text, tools: reply.tools },
        ]);
        const adds = reply.adds;
        if (adds && !offered.has(adds)) {
          setOffered((set) => new Set(set).add(adds));
          setBarHidden(false);
          setPublished(false);
          setTab("content");
          setMode("editor");
          window.setTimeout(() => scrollToSuggestion(adds), 60);
        }
      },
      prefersReducedMotion() ? 400 : 1100,
    );
  };

  const publish = () => {
    setPublished(true);
    toast.show("Published v1. Employees will be asked to accept it.");
  };

  const status = published ? (
    <span className={cn(BADGE, SUCCESS_SOFT)}>Published</span>
  ) : (
    <span className={cn(BADGE, WARNING_SOFT)}>Draft</span>
  );

  return (
    <CompWindow url="app.trycomp.ai/acme/policies/access-control" label="Comp AI policy editor">
      <AppShell active="compliance">
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden px-2.5 pt-1.5 @min-[480px]:px-4 @min-[480px]:pt-2.5">
          <div
            className={cn(
              "hidden items-center gap-1 text-[10px] leading-[14px] @min-[700px]:flex",
              MUTED_INK,
            )}
          >
            <span>Policies</span>
            <Glyph name="chevronRight" className="size-2.5" />
            <span className={cn("truncate", INK)}>Access Control Policy</span>
          </div>
          <div className="flex shrink-0 items-center justify-between gap-2 pt-0.5 pb-2">
            <div className="flex min-w-0 items-center gap-2">
              <h1 className="truncate text-[14px]/5 font-semibold tracking-[-0.025em] @min-[480px]:text-[15px]">
                Access Control Policy
              </h1>
              {status}
            </div>
          </div>
          <div
            role="tablist"
            aria-label="Policy"
            onKeyDown={(event) =>
              rovingKeyDown(
                event,
                tabs.map((item) => item.id),
                tab,
                setTab,
              )
            }
            className="flex shrink-0 scrollbar-none overflow-x-auto shadow-[inset_0_-1px_0_0_oklch(0.94_0_0)]"
          >
            {tabs.map((item) => {
              const selected = item.id === tab;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  id={`${baseId}-tab-${item.id}`}
                  aria-selected={selected}
                  aria-controls={`${baseId}-panel`}
                  tabIndex={selected ? 0 : -1}
                  data-roving={item.id}
                  onClick={() => setTab(item.id)}
                  className={cn(
                    "relative shrink-0 rounded-t-[4px] px-2.5 py-1.5 text-[10.5px] font-medium transition-colors duration-150",
                    FOCUS,
                    "focus-visible:ring-offset-0 focus-visible:ring-inset",
                    selected ? INK : cn(SOFT_INK, "hover:text-[oklch(0.145_0_0)]"),
                    item.wide && "hidden @min-[600px]:block",
                  )}
                >
                  {item.label}
                  {item.id === "comments" ? (
                    <span className="ml-1 rounded-full bg-[oklch(0.94_0_0)] px-1 text-[8.5px]/3 tabular-nums">
                      1
                    </span>
                  ) : null}
                  <span
                    className={cn(
                      "absolute inset-x-0 bottom-0 h-[2px] transition-opacity duration-150",
                      PRIMARY_SURFACE,
                      selected ? "opacity-100" : "opacity-0",
                    )}
                  />
                </button>
              );
            })}
          </div>
          <div
            id={`${baseId}-panel`}
            role="tabpanel"
            aria-labelledby={`${baseId}-tab-${tab}`}
            className="flex min-h-0 flex-1 flex-col"
          >
            {tab === "content" ? (
              <>
                <div className="hidden shrink-0 items-center justify-between gap-2 pt-2.5 @min-[480px]:flex">
                  <div
                    role="tablist"
                    aria-label="View"
                    onKeyDown={(event) =>
                      rovingKeyDown(
                        event,
                        viewModes.map((item) => item.id),
                        mode,
                        setMode,
                      )
                    }
                    className={cn(
                      "inline-flex h-6 items-center rounded-[5px] p-[2px]",
                      MUTED_SURFACE,
                    )}
                  >
                    {viewModes.map((item) => {
                      const selected = item.id === mode;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="tab"
                          aria-selected={selected}
                          tabIndex={selected ? 0 : -1}
                          data-roving={item.id}
                          onClick={() => setMode(item.id)}
                          className={cn(
                            "flex h-full items-center rounded-[4px] px-2 text-[10.5px] font-medium transition-[background-color,color,box-shadow] duration-150",
                            FOCUS,
                            selected
                              ? cn("bg-white shadow-sm", INK)
                              : cn(SOFT_INK, "hover:text-[oklch(0.145_0_0)]"),
                          )}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={cn(
                        "hidden h-6 w-[112px] items-center justify-between rounded-[4px] border bg-white px-1.5 @min-[600px]:flex",
                        FIELD_LINE,
                      )}
                    >
                      <span className="flex items-center gap-1">
                        <Glyph name="file" className="size-3" />
                        <span className="text-[10px]">v1</span>
                        <span
                          className={cn(
                            "rounded-[3px] border px-1 text-[8.5px]/3 font-semibold",
                            published ? SUCCESS_SOFT : WARNING_SOFT,
                          )}
                        >
                          {published ? "Live" : "Draft"}
                        </span>
                      </span>
                      <Glyph name="chevronDown" className="size-3 opacity-50" />
                    </span>
                    <button
                      type="button"
                      onClick={publish}
                      disabled={published || pending.length > 0}
                      title={pending.length > 0 ? "Resolve suggestions to publish" : undefined}
                      className={cn(SHELL_BUTTON, BUTTON_PRIMARY)}
                    >
                      <Glyph name={published ? "check" : "upload"} className="size-3" />
                      {published ? "Published" : "Publish"}
                    </button>
                    <button
                      type="button"
                      aria-pressed={assistantOpen}
                      onClick={() => setAssistantOpen((open) => !open)}
                      className={cn(
                        SHELL_BUTTON,
                        "hidden @min-[600px]:inline-flex",
                        assistantOpen
                          ? BUTTON_PRIMARY
                          : cn(BUTTON_OUTLINE, "text-[oklch(0.145_0_0)]"),
                      )}
                    >
                      <Glyph name="wand" className="size-3" />
                      AI Assistant
                    </button>
                  </div>
                </div>
                <div className="flex min-h-0 flex-1 gap-3 pt-1 pb-2.5 @min-[480px]:pt-2.5">
                  <div className="flex min-w-0 flex-7 flex-col">
                    {mode === "editor" ? (
                      pending.length > 0 && !barHidden ? (
                        <div className="shrink-0 px-2.5 pt-px">
                          <SuggestionsBar
                            pending={pending}
                            index={index}
                            onMove={move}
                            onAll={decideAll}
                            onDismiss={() => setBarHidden(true)}
                          />
                        </div>
                      ) : pending.length === 0 ? (
                        <p
                          className={cn(
                            "mx-2.5 flex shrink-0 items-center gap-1.5 rounded-[6px] px-2 py-1 text-[10px] transition-opacity duration-200 starting:opacity-0",
                            MUTED_SURFACE,
                            MUTED_INK,
                          )}
                        >
                          <Glyph
                            name="check"
                            className={cn("size-3", PRIMARY_FAINT_INK)}
                            strokeWidth={2.5}
                          />
                          {accepted > 0
                            ? published
                              ? "All changes reviewed and published."
                              : "All changes reviewed. Publish when ready."
                            : "No changes accepted."}
                        </p>
                      ) : null
                    ) : null}
                    <div className="relative min-h-0 flex-1">
                      <div
                        ref={doc.ref}
                        onScroll={doc.onScroll}
                        className={cn(
                          "relative h-full scrollbar-none overflow-y-auto overscroll-contain",
                          mode === "pdf"
                            ? cn("rounded-[4px] p-2.5", MUTED_SURFACE)
                            : "px-3 pt-2.5 pb-6",
                        )}
                      >
                        {mode === "pdf" ? (
                          <div className="mx-auto max-w-[360px] rounded-[2px] bg-white px-5 py-4 shadow-[0_1px_3px_rgba(0,0,0,0.1)]">
                            <p
                              className={cn(
                                "mb-2 text-[8px] tracking-[0.025em] uppercase",
                                MUTED_INK,
                              )}
                            >
                              Acme Inc · Access Control Policy · v1
                            </p>
                            <PolicyDocument
                              decisions={decisions}
                              offered={offered}
                              current={null}
                              review={false}
                              onDecide={decide}
                            />
                          </div>
                        ) : (
                          <PolicyDocument
                            decisions={decisions}
                            offered={offered}
                            current={barHidden ? null : current}
                            review
                            onDecide={decide}
                          />
                        )}
                      </div>
                      <BottomFade show={doc.fade && mode === "editor"} />
                    </div>
                  </div>
                  {assistantOpen ? (
                    <PolicyAssistant
                      messages={messages}
                      thinking={thinking}
                      onSend={send}
                      onClose={() => setAssistantOpen(false)}
                    />
                  ) : null}
                </div>
              </>
            ) : tab === "overview" ? (
              <Panel>
                <MetaList
                  items={[
                    { label: "Status", value: status },
                    { label: "Owner", value: "Mariano Fuentes" },
                    { label: "Department", value: "IT" },
                    { label: "Review frequency", value: "Yearly" },
                    { label: "Frameworks", value: "SOC 2, ISO 27001" },
                    {
                      label: "Suggestions",
                      value: pending.length > 0 ? `${pending.length} waiting for review` : "None",
                    },
                  ]}
                />
              </Panel>
            ) : tab === "mappings" ? (
              <Panel>
                <ListRows
                  rows={mappings.map((item) => ({
                    key: item.id,
                    lead: <span className="font-medium tabular-nums">{item.id}</span>,
                    text: item.text,
                    meta: item.framework,
                  }))}
                />
              </Panel>
            ) : tab === "versions" ? (
              <Panel>
                <ListRows
                  rows={[
                    {
                      key: "v1",
                      lead: <span className="font-medium">v1</span>,
                      text: published ? "Published from draft" : "Draft with AI suggestions",
                      meta: published ? "Just now" : "Editing",
                    },
                    {
                      key: "v0",
                      lead: <span className="font-medium">v0</span>,
                      text: "Generated at setup",
                      meta: "Feb 12",
                    },
                  ]}
                />
              </Panel>
            ) : tab === "activity" ? (
              <Panel>
                <ListRows
                  rows={[
                    ...(published
                      ? [{ key: "pub", lead: "You", text: "Published v1", meta: "Just now" }]
                      : []),
                    {
                      key: "ai",
                      lead: "Comp AI",
                      text: `Suggested ${offered.size} changes`,
                      meta: "2m ago",
                    },
                    { key: "draft", lead: "Mariano", text: "Created draft v1", meta: "4m ago" },
                    { key: "gen", lead: "Comp AI", text: "Generated the policy", meta: "Feb 12" },
                  ]}
                />
              </Panel>
            ) : (
              <Panel>
                <div className="flex max-w-[380px] gap-2 text-[10.5px] leading-[15px]">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex size-5 shrink-0 items-center justify-center rounded-full text-[9px] font-medium",
                      MUTED_SURFACE,
                    )}
                  >
                    L
                  </span>
                  <div>
                    <p>
                      <span className="font-medium">Lewis</span>{" "}
                      <span className={MUTED_INK}>· 1h ago</span>
                    </p>
                    <p>Auditors will ask about contractors. Can reviews cover them too?</p>
                  </div>
                </div>
              </Panel>
            )}
          </div>
        </div>
        <Toast message={toast.message} id={toast.id} align="start" />
      </AppShell>
    </CompWindow>
  );
}
