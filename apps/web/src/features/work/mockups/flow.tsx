"use client";

import type { SubmitEvent, KeyboardEvent, ReactNode } from "react";

import { IconSparkle } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/IconSparkle";
import { useEffect, useId, useReducer, useRef, useState } from "react";

import { cn } from "~/lib/cn";

import {
  ArrowUpIcon,
  BubbleChatIcon,
  CheckIcon,
  FileTextIcon,
  PaperclipIcon,
  RefreshIcon,
  SidebarIcon,
  XIcon,
} from "./flow-icons";

const UI_FONT = "font-[Inter,ui-sans-serif,system-ui,-apple-system,sans-serif]";
const EDITOR_FONT =
  "font-[ui-sans-serif,-apple-system,BlinkMacSystemFont,'Segoe_UI',Helvetica,Arial,sans-serif]";
const MONO_FONT = "font-[ui-monospace,'SF_Mono',Menlo,Monaco,Consolas,monospace]";
const WINDOW_SHADOW =
  "shadow-[0_1px_2px_rgba(0,0,0,0.06),0_8px_24px_-12px_rgba(0,0,0,0.18),0_0_0_0.5px_rgba(0,0,0,0.14)]";
const ELEVATION_100 = "shadow-[0_0_0.5px_rgba(0,0,0,0.3),0_1px_3px_rgba(0,0,0,0.15)]";
const ELEVATION_200 =
  "shadow-[0_0_0.5px_rgba(0,0,0,0.18),0_1px_3px_rgba(0,0,0,0.1),0_3px_8px_rgba(0,0,0,0.1)]";
const HAIRLINE = "border-[#E4E4E7]";
const FG = "text-[#18181B]";
const MUTED = "text-[#71717A]";
const FOCUS =
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#3B82F6]";

const LEAD =
  "The Transformer drops recurrence and convolution entirely. It draws global dependencies between input and output with attention alone, which also makes training far easier to parallelise.";
const DRAFT = "Self-attention links every position to every other in one step, so the model";
const SUGGESTIONS = [
  " picks up long-range dependencies that recurrent networks lose.",
  " Multi-head attention runs eight of these in parallel, each reading a different subspace.",
  " Positional encodings put word order back in.",
];

const KEY_RESULTS = ["28.4 BLEU on EN-DE", "41.8 BLEU on EN-FR", "Trained 3.5 days on 8 GPUs"];
const KEY_RESULTS_MARKDOWN = ["## Key results", ...KEY_RESULTS.map((line) => `- ${line}`)].join(
  "\n",
);

type Insert = "pending" | "inserted" | "discarded";
type Message = { id: number; role: "user" | "assistant"; text: string };

type State = {
  accepted: string;
  ghost: string | null;
  next: number;
  loading: boolean;
  insert: Insert;
  flash: boolean;
  messages: Message[];
  thinking: boolean;
  status: string;
  round: number;
};

type Action =
  | { type: "accept" }
  | { type: "acceptWord" }
  | { type: "dismiss" }
  | { type: "suggest" }
  | { type: "insert" }
  | { type: "discard" }
  | { type: "unflash" }
  | { type: "send"; text: string }
  | { type: "reply" }
  | { type: "reset" };

const initialState: State = {
  accepted: "",
  ghost: SUGGESTIONS[0] ?? null,
  next: 1,
  loading: false,
  insert: "pending",
  flash: false,
  messages: [],
  thinking: false,
  status: "",
  round: 0,
};

function settle(state: State, accepted: string, status: string) {
  return {
    ...state,
    accepted,
    ghost: null,
    loading: state.next < SUGGESTIONS.length,
    status,
  } satisfies State;
}

function reducer(state: State, action: Action) {
  switch (action.type) {
    case "accept":
      if (!state.ghost) return state;
      return settle(state, state.accepted + state.ghost, "Suggestion accepted.");
    case "acceptWord": {
      if (!state.ghost) return state;
      const word = state.ghost.match(/^\s*\S+/)?.[0] ?? state.ghost;
      const rest = state.ghost.slice(word.length);
      if (!rest.trim()) return settle(state, state.accepted + word, "Suggestion accepted.");
      return {
        ...state,
        accepted: state.accepted + word,
        ghost: rest,
        status: "",
      };
    }
    case "dismiss":
      if (!state.ghost && !state.loading) return state;
      return {
        ...state,
        ghost: null,
        loading: false,
        next: SUGGESTIONS.length,
        status: "Suggestion dismissed.",
      };
    case "suggest":
      return {
        ...state,
        ghost: SUGGESTIONS[state.next] ?? null,
        next: state.next + 1,
        loading: false,
        status: "New suggestion. Press Tab to accept, Escape to dismiss.",
      };
    case "insert":
      if (state.insert !== "pending") return state;
      return {
        ...state,
        insert: "inserted",
        flash: true,
        ghost: null,
        loading: false,
        next: SUGGESTIONS.length,
        status: "Key results inserted into the note.",
      } satisfies State;
    case "discard":
      if (state.insert !== "pending") return state;
      return { ...state, insert: "discarded", status: "Insert discarded." } satisfies State;
    case "unflash":
      return { ...state, flash: false };
    case "send":
      return {
        ...state,
        messages: [
          ...state.messages,
          { id: state.messages.length, role: "user", text: action.text } satisfies Message,
        ],
        thinking: true,
        status: "",
      };
    case "reply": {
      const text =
        state.insert === "pending"
          ? "This preview runs offline, so I can't answer that here. The key results are ready to insert above."
          : "This preview runs offline, so I can't answer that here.";
      return {
        ...state,
        messages: [
          ...state.messages,
          { id: state.messages.length, role: "assistant", text } satisfies Message,
        ],
        thinking: false,
        status: text,
      };
    }
    case "reset":
      return { ...initialState, round: state.round + 1, status: "Demo reset." };
  }
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function TrafficLights() {
  return (
    <span aria-hidden="true" className="flex shrink-0 items-center gap-1.5">
      <span className="size-2.5 rounded-full bg-[#FF5F57]" />
      <span className="size-2.5 rounded-full bg-[#FEBC2E]" />
      <span className="size-2.5 rounded-full bg-[#28C840]" />
    </span>
  );
}

function Kbd(props: { children: ReactNode }) {
  return (
    <kbd
      className={cn(
        "inline-flex h-4 min-w-4 items-center justify-center rounded-[4px] bg-[#F4F4F5] px-1 text-[10px] leading-none shadow-[inset_0_0_0_1px_#E4E4E7]",
        MUTED,
        MONO_FONT,
      )}
    >
      {props.children}
    </kbd>
  );
}

function Caret() {
  return (
    <span
      aria-hidden="true"
      className="mx-px inline-block h-[1.15em] w-[1.5px] bg-[#18181B] align-[-0.2em] group-focus/editor:motion-safe:animate-[flow-caret_1.1s_steps(1,end)_infinite]"
    />
  );
}

function HintButton(props: {
  label: string;
  keys: ReactNode;
  onPress: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      tabIndex={-1}
      onMouseDown={(event) => event.preventDefault()}
      onClick={props.onPress}
      className={cn(
        "flex h-6 shrink-0 items-center gap-1.5 rounded-[6px] px-1.5 text-[11px] text-[#3F3F46] transition-colors duration-150 hover:bg-[#F4F4F5]",
        props.className,
      )}
    >
      {props.label}
      {props.keys}
    </button>
  );
}

function SuggestionHint(props: { id: string; dispatch: (action: Action) => void }) {
  return (
    <div
      id={props.id}
      contentEditable={false}
      className={cn(
        "absolute top-full left-0 z-10 mt-2 flex items-center gap-0.5 rounded-[8px] bg-white p-0.5 pl-2",
        ELEVATION_200,
        UI_FONT,
        "motion-safe:transition-[opacity,translate] motion-safe:duration-200 motion-safe:ease-out starting:translate-y-1 starting:opacity-0",
      )}
    >
      <IconSparkle size={13} className="mr-1 shrink-0 text-[#A1A1AA]" />
      <HintButton
        label="Accept"
        keys={<Kbd>Tab</Kbd>}
        onPress={() => props.dispatch({ type: "accept" })}
      />
      <HintButton
        label="Word"
        keys={<Kbd>⌘→</Kbd>}
        onPress={() => props.dispatch({ type: "acceptWord" })}
        className="hidden @[22rem]/editor:flex"
      />
      <HintButton
        label="Dismiss"
        keys={<Kbd>Esc</Kbd>}
        onPress={() => props.dispatch({ type: "dismiss" })}
      />
    </div>
  );
}

function Editor(props: { state: State; dispatch: (action: Action) => void; hidden: boolean }) {
  const { state, dispatch } = props;
  const scroller = useRef<HTMLDivElement>(null);
  const block = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const hintId = useId();
  const inserted = state.insert === "inserted";

  useEffect(() => {
    const node = scroller.current;
    const target = block.current;
    if (!inserted || !node || !target) return;
    const bottom = target.offsetTop + target.offsetHeight + 24;
    node.scrollTo({
      top: Math.max(0, bottom - node.clientHeight),
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  }, [inserted]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const modified = event.metaKey || event.ctrlKey || event.altKey;
    if (event.key === "Tab" && !modified && !event.shiftKey && state.ghost) {
      event.preventDefault();
      dispatch({ type: "accept" });
    } else if (event.key === "Escape" && (state.ghost || state.loading)) {
      event.preventDefault();
      dispatch({ type: "dismiss" });
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      if (state.ghost) dispatch({ type: "acceptWord" });
    } else if (event.key === "ArrowLeft" && !modified) {
      event.preventDefault();
    }
  };

  return (
    <section
      aria-label="Editor"
      className={cn(
        "@container/editor min-h-0 min-w-0 flex-1 flex-col bg-white has-[[role=textbox]:focus-visible]:shadow-[inset_0_0_0_2px_rgba(59,130,246,0.35)]",
        props.hidden ? "hidden @lg:flex" : "flex",
      )}
    >
      <div
        ref={scroller}
        role="textbox"
        aria-multiline="true"
        aria-readonly="true"
        aria-label="Note: Attention Is All You Need"
        aria-describedby={state.ghost ? hintId : undefined}
        aria-keyshortcuts={state.ghost ? "Tab Escape Meta+ArrowRight" : undefined}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onScroll={(event) => setScrolled(event.currentTarget.scrollTop > 4)}
        className={cn(
          "group/editor relative min-h-0 flex-1 scrollbar-none overflow-y-auto px-5 pt-5 pb-14 outline-none @md/editor:px-8 @md/editor:pt-7",
          scrolled && "mask-[linear-gradient(to_bottom,transparent,#000_40px)]",
          "text-[13px] leading-[1.65]",
          FG,
          EDITOR_FONT,
        )}
      >
        <div className="mx-auto max-w-[440px]">
          <h1 className="text-[20px]/7 font-semibold tracking-[-0.015em]">
            Attention Is All You Need
          </h1>
          <p className="mt-2.5 hidden @[18rem]/editor:block">{LEAD}</p>
          <h2 className="mt-3 mb-1 text-[15px]/6 font-semibold tracking-[-0.01em] @[18rem]/editor:mt-5">
            Architecture
          </h2>
          <div className="relative">
            <p>
              {DRAFT}
              {state.accepted}
              {inserted ? null : <Caret />}
              {state.ghost ? (
                <span
                  key={state.next}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => dispatch({ type: "accept" })}
                  className={cn(
                    "cursor-pointer text-[#8A8A93] motion-safe:transition-opacity motion-safe:duration-300 starting:opacity-0",
                  )}
                >
                  <span className="sr-only">Suggestion: </span>
                  {state.ghost}
                </span>
              ) : null}
            </p>
            {state.ghost ? <SuggestionHint id={hintId} dispatch={dispatch} /> : null}
          </div>
          {inserted ? (
            <div
              ref={block}
              className={cn(
                "-mx-2 mt-4 rounded-[6px] px-2 pt-0.5 pb-1 motion-safe:transition-colors",
                state.flash
                  ? "bg-[#DCFCE7] motion-safe:duration-200"
                  : "bg-[#DCFCE7]/0 motion-safe:duration-1000",
                "starting:bg-[#DCFCE7]/0",
              )}
            >
              <h2 className="mb-1 text-[15px]/6 font-semibold tracking-[-0.01em]">Key results</h2>
              <ul className="list-disc pl-5 marker:text-[#A1A1AA]">
                {KEY_RESULTS.map((line, index) => (
                  <li key={line}>
                    {line}
                    {index === KEY_RESULTS.length - 1 ? <Caret /> : null}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function Attachment() {
  return (
    <span className="flex h-7 items-center gap-1.5 rounded-[6px] bg-white pr-2 pl-1.5 shadow-[inset_0_0_0_1px_#E4E4E7]">
      <FileTextIcon size={14} className="text-[#E5484D]" />
      <span className="text-[11px] font-medium text-[#27272A]">transformer.pdf</span>
    </span>
  );
}

function UserMessage(props: { children: ReactNode; attachment?: boolean }) {
  return (
    <div className="ml-auto flex max-w-[92%] flex-col items-start gap-1.5 rounded-[8px] bg-[#EFEFF1] px-2.5 py-2">
      {props.attachment ? <Attachment /> : null}
      <p className="text-[12px] leading-[18px] text-[#27272A]">{props.children}</p>
    </div>
  );
}

function AssistantText(props: { children: ReactNode; label?: boolean }) {
  return (
    <div className="flex flex-col gap-1">
      {props.label ? (
        <p className={cn("flex items-center gap-1 text-[11px]/4 font-medium", MUTED)}>
          <IconSparkle size={13} className="shrink-0" />
          Flow
        </p>
      ) : null}
      <p className="text-[12px] leading-[18px] text-[#27272A]">{props.children}</p>
    </div>
  );
}

function InsertCard(props: { insert: Insert; dispatch: (action: Action) => void }) {
  const pending = props.insert === "pending";
  return (
    <div className={cn("overflow-hidden rounded-[8px] bg-white", ELEVATION_100)}>
      <div className={cn("flex h-9 items-center gap-2 border-b pr-1.5 pl-2.5", HAIRLINE)}>
        {props.insert === "inserted" ? (
          <p className="flex min-w-0 flex-1 items-center gap-1 text-[11px] font-medium text-[#15803D]">
            <CheckIcon size={14} />
            <span className="truncate">Inserted into note</span>
          </p>
        ) : (
          <p
            className={cn(
              "min-w-0 flex-1 truncate text-[11px] font-medium",
              pending ? "text-[#3F3F46]" : MUTED,
            )}
          >
            {pending ? "Confirm insert" : "Not inserted"}
          </p>
        )}
        {pending ? (
          <span className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              aria-label="Discard"
              title="Discard"
              onClick={() => props.dispatch({ type: "discard" })}
              className={cn(
                "flex size-6 items-center justify-center rounded-[6px] text-[#71717A] transition-colors duration-150 hover:bg-[#F4F4F5] hover:text-[#3F3F46]",
                FOCUS,
              )}
            >
              <XIcon size={16} />
            </button>
            <button
              type="button"
              onClick={() => props.dispatch({ type: "insert" })}
              className={cn(
                "flex h-6 items-center gap-1 rounded-[6px] bg-[#18181B] pr-2 pl-1.5 text-[11px] font-medium text-white transition-[background-color,scale] duration-150 hover:bg-[#3F3F46] active:scale-[0.97]",
                FOCUS,
              )}
            >
              <CheckIcon size={14} />
              Insert
            </button>
          </span>
        ) : null}
      </div>
      <pre
        className={cn(
          "px-2.5 py-2 text-[10.5px]/4 wrap-break-word whitespace-pre-wrap text-[#27272A] transition-opacity duration-200",
          props.insert === "discarded" && "opacity-50",
          MONO_FONT,
        )}
      >
        {KEY_RESULTS_MARKDOWN}
      </pre>
    </div>
  );
}

function ChatPanel(props: {
  state: State;
  dispatch: (action: Action) => void;
  active: boolean;
  className: string;
}) {
  const { state, dispatch } = props;
  const [draft, setDraft] = useState("");
  const list = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const count = state.messages.length;

  useEffect(() => {
    const node = list.current;
    if (props.active && node) node.scrollTop = node.scrollHeight;
  }, [props.active]);

  useEffect(() => {
    const node = list.current;
    if (!node || count === 0) return;
    node.scrollTo({
      top: node.scrollHeight,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  }, [count, state.thinking]);

  const onSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text || state.thinking) return;
    dispatch({ type: "send", text });
    setDraft("");
  };

  return (
    <aside
      aria-label="Chat"
      className={cn(
        "min-h-0 w-full flex-col bg-[#FAFAFA] @lg:w-[232px] @lg:shrink-0 @lg:border-l",
        HAIRLINE,
        props.className,
      )}
    >
      <div
        ref={list}
        onScroll={(event) => setScrolled(event.currentTarget.scrollTop > 4)}
        className={cn(
          "flex min-h-0 flex-1 scrollbar-none flex-col overflow-y-auto px-3 pt-3",
          scrolled && "mask-[linear-gradient(to_bottom,transparent,#000_40px)]",
        )}
      >
        <div className="mt-auto flex flex-col gap-3 pb-1">
          <UserMessage attachment>Summarize the key results and add them to my notes.</UserMessage>
          <div className="flex flex-col gap-2">
            <AssistantText label>
              Here are the key results from the paper. Insert them into your note?
            </AssistantText>
            <InsertCard insert={state.insert} dispatch={dispatch} />
          </div>
          {state.messages.map((message) =>
            message.role === "user" ? (
              <UserMessage key={message.id}>{message.text}</UserMessage>
            ) : (
              <AssistantText key={message.id} label>
                {message.text}
              </AssistantText>
            ),
          )}
          {state.thinking ? (
            <p className={cn("text-[12px] leading-[18px] motion-safe:animate-pulse", MUTED)}>
              Thinking…
            </p>
          ) : null}
        </div>
      </div>
      <form onSubmit={onSubmit} className="p-2">
        <div
          className={cn(
            "flex items-center gap-1 rounded-[10px] bg-white py-1 pr-1 pl-3 transition-shadow duration-150 focus-within:shadow-[0_0_0_0.5px_rgba(0,0,0,0.3),0_1px_3px_rgba(0,0,0,0.15),0_0_0_3px_rgba(59,130,246,0.25)]",
            ELEVATION_100,
          )}
        >
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            aria-label="Message Flow"
            placeholder="Ask Flow a question…"
            className={cn(
              "h-7 min-w-0 flex-1 bg-transparent text-[12px] outline-none placeholder:text-[#A1A1AA]",
              FG,
            )}
          />
          <span
            aria-hidden="true"
            className="flex size-7 items-center justify-center text-[#A1A1AA]"
          >
            <PaperclipIcon size={16} />
          </span>
          <button
            type="submit"
            aria-label="Send"
            disabled={!draft.trim() || state.thinking}
            className={cn(
              "flex size-7 items-center justify-center rounded-[7px] bg-[#18181B] text-white transition-colors duration-150 hover:bg-[#3F3F46] disabled:bg-[#F4F4F5] disabled:text-[#A1A1AA]",
              FOCUS,
            )}
          >
            <ArrowUpIcon size={16} />
          </button>
        </div>
      </form>
    </aside>
  );
}

function TitleBar(props: {
  state: State;
  dispatch: (action: Action) => void;
  chatOpen: boolean;
  onToggleChat: () => void;
  pane: "note" | "chat";
  onTogglePane: () => void;
}) {
  const { state } = props;
  const dirty =
    state.accepted !== "" ||
    state.ghost !== initialState.ghost ||
    state.insert !== "pending" ||
    state.messages.length > 0;

  return (
    <div
      className={cn(
        "flex h-[38px] shrink-0 items-center gap-3 border-b bg-[#FAFAFA] pr-2 pl-3",
        HAIRLINE,
      )}
    >
      <TrafficLights />
      <span aria-hidden="true" className="hidden text-[#A1A1AA] @md:block">
        <SidebarIcon size={16} />
      </span>
      <p className="flex min-w-0 items-center gap-1.5 text-[12px]/4">
        <span className={cn("hidden @md:inline", MUTED)}>Notes</span>
        <span className="hidden text-[#D4D4D8] @md:inline">/</span>
        <span className={cn("truncate font-medium", FG)}>Attention Is All You Need</span>
      </p>
      <span className="ml-auto flex shrink-0 items-center gap-1">
        {dirty ? (
          <button
            type="button"
            aria-label="Reset demo"
            title="Reset demo"
            onClick={() => props.dispatch({ type: "reset" })}
            className={cn(
              "flex size-6 items-center justify-center rounded-[6px] text-[#A1A1AA] transition-colors duration-150 hover:bg-[#F0F0F1] hover:text-[#3F3F46]",
              FOCUS,
            )}
          >
            <RefreshIcon size={15} />
          </button>
        ) : null}
        <button
          type="button"
          aria-pressed={props.chatOpen}
          onClick={props.onToggleChat}
          className={cn(
            "hidden h-6 items-center gap-1.5 rounded-[6px] px-2 text-[11px] font-medium transition-colors duration-150 @lg:flex",
            props.chatOpen
              ? "bg-white text-[#18181B] shadow-[0_0_0_0.5px_rgba(0,0,0,0.18),0_1px_2px_rgba(0,0,0,0.08)]"
              : "text-[#71717A] hover:bg-[#F0F0F1]",
            FOCUS,
          )}
        >
          <BubbleChatIcon size={14} />
          Chat
        </button>
        <button
          type="button"
          aria-pressed={props.pane === "chat"}
          onClick={props.onTogglePane}
          className={cn(
            "flex h-6 items-center gap-1.5 rounded-[6px] px-2 text-[11px] font-medium transition-colors duration-150 @lg:hidden",
            props.pane === "chat"
              ? "bg-white text-[#18181B] shadow-[0_0_0_0.5px_rgba(0,0,0,0.18),0_1px_2px_rgba(0,0,0,0.08)]"
              : "text-[#71717A] hover:bg-[#F0F0F1]",
            FOCUS,
          )}
        >
          <BubbleChatIcon size={14} />
          Chat
          {state.insert === "pending" && props.pane === "note" ? (
            <span className="size-1.5 rounded-full bg-[#3B82F6]">
              <span className="sr-only">, 1 pending insert</span>
            </span>
          ) : null}
        </button>
        <span
          aria-hidden="true"
          className="ml-1 hidden size-6 items-center justify-center rounded-full bg-[#E4E4E7] text-[10px] font-medium text-[#52525B] @xs:flex"
        >
          D
        </span>
      </span>
    </div>
  );
}

export function FlowWriting() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [chatOpen, setChatOpen] = useState(true);
  const [pane, setPane] = useState<"note" | "chat">("note");

  useEffect(() => {
    if (!state.loading) return;
    const timer = window.setTimeout(() => dispatch({ type: "suggest" }), 700);
    return () => window.clearTimeout(timer);
  }, [state.loading, state.next]);

  useEffect(() => {
    if (!state.flash) return;
    const timer = window.setTimeout(() => dispatch({ type: "unflash" }), 1200);
    return () => window.clearTimeout(timer);
  }, [state.flash]);

  useEffect(() => {
    if (!state.thinking) return;
    const timer = window.setTimeout(() => dispatch({ type: "reply" }), 900);
    return () => window.clearTimeout(timer);
  }, [state.thinking]);

  const act = (action: Action) => {
    if (action.type === "insert") setPane("note");
    if (action.type === "reset") setPane("note");
    dispatch(action);
  };

  return (
    <div className="@container w-full">
      <style href="flow-mock-caret" precedence="default">
        {"@keyframes flow-caret{50%{opacity:0}}"}
      </style>
      <div
        className={cn(
          "flex aspect-2/3 w-full flex-col overflow-hidden rounded-[10px] bg-white antialiased @xs:aspect-3/4 @md:aspect-4/3 @lg:aspect-16/10",
          WINDOW_SHADOW,
          FG,
          UI_FONT,
        )}
      >
        <TitleBar
          state={state}
          dispatch={act}
          chatOpen={chatOpen}
          onToggleChat={() => setChatOpen((open) => !open)}
          pane={pane}
          onTogglePane={() => setPane((current) => (current === "note" ? "chat" : "note"))}
        />
        <div className="flex min-h-0 flex-1">
          <Editor
            key={`note-${state.round}`}
            state={state}
            dispatch={act}
            hidden={pane === "chat"}
          />
          <ChatPanel
            key={`chat-${state.round}`}
            state={state}
            dispatch={act}
            active={pane === "chat"}
            className={cn(
              pane === "chat" ? "flex" : "hidden",
              chatOpen ? "@lg:flex" : "@lg:hidden",
            )}
          />
        </div>
        <p className="sr-only" aria-live="polite">
          {state.status}
        </p>
      </div>
    </div>
  );
}
