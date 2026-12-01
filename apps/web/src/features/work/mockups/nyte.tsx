"use client";

import "@nyte-ai/ui/ui.css";
import type { CSSProperties, ReactNode } from "react";

import { Button } from "@nyte-ai/ui/button";
import { Icon } from "@nyte-ai/ui/icon";
import { Kbd } from "@nyte-ai/ui/kbd";
import {
  MessageScroller,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
  useMessageScroller,
} from "@nyte-ai/ui/message-scroller";
import { Spinner } from "@nyte-ai/ui/spinner";
import { Tooltip, TooltipContent, TooltipTrigger } from "@nyte-ai/ui/tooltip";
import { useEffect, useState } from "react";

import { cn } from "~/lib/cn";

import type { Choice } from "./nyte-script";

import { Composer } from "./nyte-composer";
import { QuestionTray } from "./nyte-question";
import {
  BENCH_BEFORE,
  DEFAULT_CHOICE,
  FIRST_REPLY,
  FOLLOW_UP_REPLY,
  PROMPT,
  QUESTION,
  benchAfter,
  diffFor,
  finalReply,
} from "./nyte-script";
import {
  ChangeStats,
  DiffBlock,
  OutputBlock,
  PromptCard,
  Prose,
  QuestionRecord,
  ReplyFooter,
  StepGroup,
  ThinkingLine,
  ToolLine,
} from "./nyte-transcript";
import {
  BG_BASE,
  BG_CHROME,
  BORDER,
  TEXT_PRIMARY,
  TEXT_SECONDARY,
  TEXT_TERTIARY,
  tone,
} from "./nyte-ui";

const CHAT_TITLE = "Throttle row pushes";

const SCALE = {
  "--nyte-font-size-base": "12px",
  "--nyte-font-size-code": "10.5px",
  "--nyte-btn-height-2xs": "16px",
  "--nyte-btn-padding-inline-2xs": "4px",
  "--nyte-btn-radius-2xs": "4px",
  "--nyte-btn-gap-2xs": "4px",
  "--nyte-btn-height-xs": "20px",
  "--nyte-btn-padding-inline-xs": "6px",
  "--nyte-btn-pill-padding-inline-xs": "6px",
  "--nyte-btn-radius-xs": "5px",
  "--nyte-btn-gap-xs": "4px",
  "--nyte-btn-height-sm": "22px",
  "--nyte-btn-padding-inline-sm": "8px",
  "--nyte-btn-pill-padding-inline-sm": "10px",
  "--nyte-btn-radius-sm": "6px",
  "--nyte-btn-gap-sm": "6px",
  "--nyte-target-min": "20px",
  "--nyte-target-gap": "2px",
  "--nyte-glyph-sm": "13px",
  "--nyte-glyph-md": "14px",
  "--nyte-checkbox-size-md": "14px",
} as CSSProperties;

type Phase = "asking" | "working" | "done";

type Answer = { choice: Choice; skipped: boolean };

type FollowUp = { id: number; text: string; stage: "queued" | "thinking" | "replied" };

const STEP_MS = [600, 1200, 1400, 700] as const;
const LAST_STEP = STEP_MS.length;

function TrafficLights() {
  return (
    <span aria-hidden="true" className="flex shrink-0 items-center gap-[6px]">
      <span className="size-[9px] rounded-full bg-[#FF5F57] shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.12)]" />
      <span className="size-[9px] rounded-full bg-[#FEBC2E] shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.12)]" />
      <span className="size-[9px] rounded-full bg-[#28C840] shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.12)]" />
    </span>
  );
}

function AskMark(props: { size: number }) {
  return (
    <span className={cn(tone.warning, "inline-flex text-(--nyte-theme-90)")}>
      <Icon name="bubble-question" variant="filled" size={props.size} />
    </span>
  );
}

function ChatMark(props: { status: "asking" | "working" | "idle" }) {
  if (props.status === "asking") return <AskMark size={13} />;

  if (props.status === "working") {
    return (
      <span className={cn("inline-flex size-[13px] items-center justify-center", TEXT_SECONDARY)}>
        <Spinner />
      </span>
    );
  }

  return <span className="size-[13px]" />;
}

function SidebarRow(props: {
  title: string;
  meta?: string;
  mark?: ReactNode;
  ask?: string;
  selected?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex min-w-0 gap-1.5 rounded-[7px] px-1.5 py-[3px]",
        props.selected && "bg-(--nyte-bg-interactive-secondary-translucent)",
      )}
    >
      <span className="flex h-[17px] w-[13px] shrink-0 items-center justify-center">
        {props.mark}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="flex min-w-0 items-center gap-1.5">
          <span className={cn("min-w-0 flex-1 truncate", TEXT_PRIMARY)}>{props.title}</span>
          {props.meta === undefined ? null : (
            <span className={cn("shrink-0 text-[11px] tabular-nums", TEXT_TERTIARY)}>
              {props.meta}
            </span>
          )}
        </span>
        {props.ask === undefined ? null : (
          <span className={cn(tone.warning, "truncate text-[11px] text-(--nyte-theme-100)")}>
            {props.ask}
          </span>
        )}
      </span>
    </div>
  );
}

function SidebarLink(props: { icon: "new-chat" | "search"; label: string; shortcut?: string[] }) {
  return (
    <div className={cn("flex h-[24px] items-center gap-1.5 rounded-[7px] px-1.5", TEXT_PRIMARY)}>
      <span className={cn("inline-flex w-[13px] justify-center", TEXT_SECONDARY)}>
        <Icon name={props.icon} size={13} />
      </span>
      <span className="flex-1">{props.label}</span>
      {props.shortcut === undefined ? null : (
        <Kbd keys={props.shortcut} className={cn("text-[10px]", TEXT_TERTIARY)} />
      )}
    </div>
  );
}

function Sidebar(props: { status: "asking" | "working" | "idle" }) {
  return (
    <aside
      aria-hidden="true"
      inert
      className={cn(
        "hidden w-[164px] shrink-0 flex-col px-1.5 pb-2 select-none @[520px]:flex",
        BG_CHROME,
      )}
    >
      <div className="flex flex-col gap-px pt-1">
        <SidebarLink icon="new-chat" label="New Chat" shortcut={["⌘", "N"]} />
        <SidebarLink icon="search" label="Search" />
      </div>
      <div className={cn("mt-3 mb-1 px-1.5 text-[11px]", TEXT_TERTIARY)}>Chats</div>
      <div className="flex flex-col gap-px">
        <SidebarRow
          selected
          title={CHAT_TITLE}
          mark={<ChatMark status={props.status} />}
          ask={props.status === "asking" ? "Needs an answer" : undefined}
        />
        <SidebarRow title="Sidecar or dylib" meta="2h" />
        <SidebarRow title="Audit stop paths" meta="1d" />
        <SidebarRow title="Code window LSP" meta="3d" />
      </div>
      <div className={cn("mt-auto flex items-center gap-1.5 px-1.5", TEXT_PRIMARY)}>
        <span className={cn("inline-flex", TEXT_SECONDARY)}>
          <Icon name="laptop" size={13} />
        </span>
        <span className="flex-1">This Mac</span>
        <span className={cn("inline-flex", TEXT_TERTIARY)}>
          <Icon name="settings" size={13} />
        </span>
      </div>
    </aside>
  );
}

function TitleBar(props: { status: "asking" | "working" | "idle" }) {
  return (
    <div
      aria-hidden="true"
      className={cn("flex h-[32px] shrink-0 items-center select-none", BG_CHROME)}
    >
      <div className="flex w-auto shrink-0 items-center gap-3 px-3 @[520px]:w-[164px]">
        <TrafficLights />
        <span className={cn("hidden @[520px]:inline-flex", TEXT_SECONDARY)}>
          <Icon name="panel-left" size={14} />
        </span>
      </div>
      <div className="flex min-w-0 flex-1 items-center gap-1.5 pr-3">
        <span
          className={cn(
            "flex h-[24px] min-w-0 items-center gap-1.5 rounded-[7px] border px-2",
            BORDER,
            BG_BASE,
            TEXT_PRIMARY,
          )}
        >
          {props.status === "idle" ? null : <ChatMark status={props.status} />}
          <span className="truncate">{CHAT_TITLE}</span>
        </span>
        <span className={cn("inline-flex px-1", TEXT_TERTIARY)}>
          <Icon name="plus" size={13} />
        </span>
        <span className={cn("ml-auto hidden items-center gap-2.5 @[420px]:flex", TEXT_SECONDARY)}>
          <Icon name="split-right" size={14} />
          <Icon name="panel-right" size={14} />
        </span>
      </div>
    </div>
  );
}

function StatusPill(props: { status: "asking" | "working" | "idle" }) {
  if (props.status === "idle") return null;

  return (
    <span
      className={cn(
        "flex h-[22px] items-center gap-1.5 rounded-full px-2 text-[11.5px]",
        "bg-(--nyte-bg-muted-translucent)",
        TEXT_SECONDARY,
      )}
    >
      {props.status === "asking" ? <AskMark size={12} /> : <Spinner />}
      {props.status === "asking" ? "Needs an answer" : "Working"}
    </span>
  );
}

function Devices() {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button size="xs" className="hidden gap-[3px] @[320px]:inline-flex">
            <Icon name="laptop" size={13} />
            <Icon name="phone" size={13} />
            <Icon name="console" size={13} />
            <span className="sr-only">Open on 3 devices</span>
          </Button>
        }
      />
      <TooltipContent side="bottom" className="max-w-[220px]">
        Open on This Mac, an iPhone and a terminal. The host runs the chat, so closing any of them
        doesn&rsquo;t stop it.
      </TooltipContent>
    </Tooltip>
  );
}

export function NyteSession() {
  const [run, setRun] = useState(0);

  return <Session key={run} onReplay={() => setRun((value) => value + 1)} />;
}

function Session(props: { onReplay: () => void }) {
  const [phase, setPhase] = useState<Phase>("asking");
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [step, setStep] = useState(0);
  const [followUps, setFollowUps] = useState<readonly FollowUp[]>([]);

  useEffect(() => {
    if (phase !== "working") return undefined;

    const timer = setTimeout(() => {
      if (step + 1 >= LAST_STEP) setPhase("done");
      setStep(step + 1);
    }, STEP_MS[step]);

    return () => clearTimeout(timer);
  }, [phase, step]);

  const waiting = followUps.find((item) => item.stage !== "replied");

  useEffect(() => {
    if (waiting === undefined || phase !== "done") return undefined;

    const timer = setTimeout(
      () =>
        setFollowUps((list) =>
          list.map((item) =>
            item.id === waiting.id
              ? { ...item, stage: item.stage === "queued" ? "thinking" : "replied" }
              : item,
          ),
        ),
      waiting.stage === "queued" ? 300 : 1100,
    );

    return () => clearTimeout(timer);
  }, [waiting, phase]);

  const resolve = (next: Answer) => {
    setAnswer(next);
    setPhase("working");
  };

  const status =
    phase === "asking"
      ? "asking"
      : phase === "working" || waiting?.stage === "thinking"
        ? "working"
        : "idle";

  const choice = answer?.choice ?? DEFAULT_CHOICE;

  return (
    <div
      style={SCALE}
      className={cn(
        "@container w-full overflow-hidden rounded-[10px] [font-family:var(--nyte-font-family-sans)] text-[12px] leading-[17px] antialiased shadow-[0_1px_2px_rgba(0,0,0,0.06),0_8px_24px_-12px_rgba(0,0,0,0.18),0_0_0_0.5px_rgba(0,0,0,0.14)]",
        BG_CHROME,
        TEXT_PRIMARY,
      )}
    >
      <div className="flex aspect-2/3 max-h-[540px] min-h-[440px] w-full flex-col @[520px]:aspect-16/10 @[520px]:max-h-none @[520px]:min-h-0">
        <TitleBar status={status} />
        <div className="flex min-h-0 flex-1">
          <Sidebar status={status} />
          <main
            aria-label={`${CHAT_TITLE} chat`}
            className={cn(
              "mx-1.5 mb-1.5 flex min-w-0 flex-1 flex-col overflow-hidden rounded-[9px] border @[520px]:ml-0",
              BORDER,
              BG_BASE,
            )}
          >
            <header className="flex h-[30px] shrink-0 items-center gap-1.5 pr-1.5 pl-3">
              <span className={cn("flex min-w-0 flex-1 items-center gap-1.5", TEXT_SECONDARY)}>
                <Icon name="folder" size={13} />
                <span className="truncate">nyte</span>
              </span>
              <span role="status" className="contents">
                <StatusPill status={status} />
              </span>
              <Devices />
              {phase === "done" ? (
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button
                        size="xs"
                        iconOnly
                        icon="refresh"
                        aria-label="Replay"
                        onClick={props.onReplay}
                      />
                    }
                  />
                  <TooltipContent side="bottom">Replay</TooltipContent>
                </Tooltip>
              ) : null}
            </header>
            <Transcript
              phase={phase}
              step={step}
              answer={answer}
              choice={choice}
              followUps={followUps}
            />
            <div className="mx-auto flex w-full max-w-[460px] shrink-0 flex-col gap-2 px-3 pt-1 pb-2">
              {phase === "asking" ? (
                <QuestionTray
                  onAnswer={(picked) => resolve({ choice: picked, skipped: false })}
                  onDismiss={() => resolve({ choice: DEFAULT_CHOICE, skipped: true })}
                />
              ) : null}
              <Composer
                onSend={(text) =>
                  setFollowUps((list) => [...list, { id: list.length + 1, text, stage: "queued" }])
                }
              />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

function FollowEnd(props: { revision: string }) {
  const scroller = useMessageScroller();

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const frame = requestAnimationFrame(() =>
      scroller.scrollToEnd({ behavior: reduce ? "auto" : "smooth" }),
    );

    return () => cancelAnimationFrame(frame);
  }, [props.revision, scroller]);

  return null;
}

function Transcript(props: {
  phase: Phase;
  step: number;
  answer: Answer | null;
  choice: Choice;
  followUps: readonly FollowUp[];
}) {
  const { phase, step, answer, choice } = props;
  const answered = answer !== null;
  const editing = step <= 1;
  const benchRunning = step === 2;

  return (
    <MessageScrollerProvider defaultScrollPosition="end">
      <FollowEnd
        revision={`${phase}:${String(step)}:${props.followUps.map((item) => item.stage).join(",")}`}
      />
      <MessageScroller className="relative min-h-0 flex-1 after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-3 after:bg-linear-to-t after:from-(--nyte-bg-base) after:to-transparent">
        <MessageScrollerViewport
          aria-label="Transcript"
          className="h-full scrollbar-thin overflow-y-auto overscroll-contain focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--nyte-focus-ring)"
        >
          <MessageScrollerContent className="mx-auto flex w-full max-w-[460px] flex-col px-3 pb-3">
            <MessageScrollerItem messageId="turn-1">
              <section className="relative">
                <PromptCard text={PROMPT} />
                <div className="flex flex-col gap-2">
                  <StepGroup verb="Explored" detail="socket.ts, ran 1 command" defaultOpen>
                    <ToolLine verb="Read" detail="socket.ts" label="socket.ts" />
                    <ToolLine
                      verb="Ran"
                      detail="pnpm bench sessions-feed"
                      label="output of pnpm bench sessions-feed"
                    >
                      <OutputBlock command="pnpm bench sessions-feed" output={BENCH_BEFORE} />
                    </ToolLine>
                  </StepGroup>
                  <Prose>{FIRST_REPLY}</Prose>
                  {answered ? (
                    <QuestionRecord
                      question={QUESTION}
                      answer={answer.skipped ? null : answer.choice.label}
                      skipped={answer.skipped}
                    />
                  ) : null}
                  {answered && step === 0 ? <ThinkingLine /> : null}
                  {answered && step > 0 ? (
                    <StepGroup
                      verb={phase === "working" ? (editing ? "Editing" : "Running") : "Edited"}
                      detail={
                        phase === "working"
                          ? editing
                            ? "socket.ts"
                            : "1 command"
                          : "socket.ts, ran 1 command"
                      }
                      stats={editing ? undefined : <ChangeStats added={5} />}
                      running={phase === "working"}
                      defaultOpen
                    >
                      <ToolLine
                        verb={editing ? "Editing" : "Edited"}
                        detail="socket.ts"
                        label="socket.ts diff"
                        running={editing}
                        stats={editing ? undefined : <ChangeStats added={5} />}
                      >
                        <DiffBlock
                          path="packages/host/src/serve/socket.ts"
                          lines={diffFor(choice)}
                        />
                      </ToolLine>
                      {step >= 2 ? (
                        <ToolLine
                          verb={benchRunning ? "Running" : "Ran"}
                          detail="pnpm bench sessions-feed"
                          label="output of pnpm bench sessions-feed"
                          running={benchRunning}
                        >
                          <OutputBlock
                            command="pnpm bench sessions-feed"
                            output={benchAfter(choice)}
                          />
                        </ToolLine>
                      ) : null}
                    </StepGroup>
                  ) : null}
                  {step >= LAST_STEP ? (
                    <>
                      <Prose>{finalReply(choice, answer?.skipped ?? false)}</Prose>
                      <ReplyFooter text={finalReply(choice, answer?.skipped ?? false)} />
                    </>
                  ) : null}
                </div>
              </section>
            </MessageScrollerItem>
            {props.followUps.map((item) => (
              <MessageScrollerItem key={item.id} messageId={`follow-up-${String(item.id)}`}>
                <section className="relative mt-2">
                  <PromptCard
                    text={item.text}
                    pending={item.stage === "queued" && phase !== "done"}
                  />
                  <div className="flex flex-col gap-2">
                    {item.stage === "thinking" ? <ThinkingLine /> : null}
                    {item.stage === "replied" ? (
                      <>
                        <Prose>{FOLLOW_UP_REPLY}</Prose>
                        <ReplyFooter text={FOLLOW_UP_REPLY} />
                      </>
                    ) : null}
                  </div>
                </section>
              </MessageScrollerItem>
            ))}
          </MessageScrollerContent>
        </MessageScrollerViewport>
      </MessageScroller>
    </MessageScrollerProvider>
  );
}
