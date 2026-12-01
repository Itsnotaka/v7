"use client";
/* oxlint-disable shadcn/no-restyle -- @nyte-ai/ui's chat parts ship unstyled cn-* hooks; these classes are their only look. */

import { Bubble, BubbleContent } from "@nyte-ai/ui/bubble";
import { Button } from "@nyte-ai/ui/button";
import { Icon, type IconName } from "@nyte-ai/ui/icon";
import { Textarea } from "@nyte-ai/ui/input";
import { Marker, MarkerContent, MarkerIcon } from "@nyte-ai/ui/marker";
import { Message, MessageAvatar, MessageContent } from "@nyte-ai/ui/message";
import {
  MessageScroller,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@nyte-ai/ui/message-scroller";
import {
  Questionnaire,
  QuestionnaireChoice,
  QuestionnaireChoices,
  QuestionnaireItem,
  QuestionnaireTitle,
} from "@nyte-ai/ui/questionnaire";
import { Spinner } from "@nyte-ai/ui/spinner";
import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";

type Note = { id: string; text: string; tone: "work" | "restart" };

type Turn = {
  id: string;
  role: "user" | "agent";
  text: string;
  notes: readonly Note[];
  ask?: boolean;
};

type Script = { prompt: string; notes: readonly string[]; reply: string; ask?: boolean };

const scripts: readonly Script[] = [
  {
    prompt: "What is Nyte, in one breath?",
    notes: ["Read README.md"],
    reply:
      "Nyte runs coding agents in a host on your machine. The chat keeps going after you close the window, and the desktop app, the terminal and your phone all open the same one.",
  },
  {
    prompt: "Write a haiku about closing the window.",
    notes: [],
    reply: "The window closes.\nThe agent keeps on working.\nThe chat waits for you.",
  },
  {
    prompt: "Open this chat on my phone.",
    notes: ["Found 2 devices on your tailnet"],
    reply: "",
    ask: true,
  },
];

const hosts = [
  { value: "phone", label: "iPhone", detail: "Nyte for iOS" },
  { value: "laptop", label: "MacBook Air", detail: "Browser" },
] as const;

const handoff = [{ name: "host", choices: hosts.map((host) => ({ value: host.value })) }];

const CHUNK = 2;
const TICK = 18;

/**
 * A replayed Nyte session built from @nyte-ai/ui's chat parts. The parts carry no look of their
 * own, so each gets its classes here, drawn from Nyte's tokens. It brings its own white card, so
 * it reads the same on any page it sits on.
 */
export function NyteSession() {
  const [turns, setTurns] = useState<readonly Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [streaming, setStreaming] = useState(false);
  const stream = useRef({ timer: 0, full: "", shown: 0, id: "", paused: false });
  const ids = useRef(0);
  const nextId = () => {
    ids.current += 1;

    return String(ids.current);
  };

  useEffect(() => () => window.clearInterval(stream.current.timer), []);

  const updateAgent = (id: string, change: (turn: Turn) => Turn) =>
    setTurns((all) => all.map((turn) => (turn.id === id ? change(turn) : turn)));

  const play = (id: string, full: string) => {
    const state = stream.current;
    window.clearInterval(state.timer);
    state.full = full;
    state.shown = 0;
    state.id = id;
    state.paused = false;
    setStreaming(true);

    state.timer = window.setInterval(() => {
      if (state.paused) return;
      state.shown = Math.min(state.full.length, state.shown + CHUNK);
      const text = state.full.slice(0, state.shown);
      updateAgent(id, (turn) => ({ ...turn, text }));

      if (state.shown < state.full.length) return;
      window.clearInterval(state.timer);
      setStreaming(false);
    }, TICK);
  };

  const send = (prompt: string) => {
    if (streaming || prompt.trim() === "") return;
    const script = scripts.find((item) => item.prompt === prompt);
    const agentId = nextId();

    const agent: Turn = {
      id: agentId,
      role: "agent",
      text: "",
      notes: (script?.notes ?? []).map((text) => ({ id: nextId(), text, tone: "work" })),
      ask: script?.ask,
    };

    setTurns((all) => [...all, { id: nextId(), role: "user", text: prompt, notes: [] }, agent]);
    setDraft("");

    if (script?.ask) return;
    play(
      agentId,
      script?.reply ??
        "This replay only knows the three prompts below. The real Nyte answers anything: nyte.sh.",
    );
  };

  const kill = () => {
    const state = stream.current;
    if (!streaming || state.paused) return;

    state.paused = true;

    const note: Note = {
      id: nextId(),
      text: `Host restarted. The reply carried on from character ${state.shown}.`,
      tone: "restart",
    };

    updateAgent(state.id, (turn) => ({ ...turn, notes: [...turn.notes, note] }));
    window.setTimeout(() => {
      state.paused = false;
    }, 900);
  };

  const choose = (id: string, value: string) => {
    const host = hosts.find((item) => item.value === value);
    if (!host) return;

    updateAgent(id, (turn) => ({
      ...turn,
      ask: false,
      notes: [...turn.notes, { id: nextId(), text: `Opened on ${host.label}`, tone: "work" }],
    }));
    play(
      id,
      `It's open on your ${host.label} now. Same chat, still running on this computer, so you can close this window.`,
    );
  };

  return (
    <div className="flex w-[min(100%,44rem)] flex-col overflow-hidden rounded-[14px] border border-[oklch(0%_0_0deg/0.08)] bg-[oklch(100%_0_0deg)] text-start text-[14px]/[1.55] shadow-[0_12px_40px_oklch(0%_0_0deg/0.12)]">
      <MessageScrollerProvider autoScroll>
        <MessageScroller className="mx-5">
          <MessageScrollerViewport className="h-[380px]">
            <MessageScrollerContent>
              <div className="flex flex-col gap-4 py-5">
                {turns.length === 0 ? (
                  <StatusLine icon="new-chat">
                    New chat. Pick a prompt below or type one.
                  </StatusLine>
                ) : null}
                {turns.map((turn) => (
                  <MessageScrollerItem key={turn.id} messageId={turn.id}>
                    {turn.role === "user" ? (
                      <Bubble align="end" className="flex justify-end">
                        <BubbleContent className="max-w-4/5 rounded-[16px] bg-muted px-3 py-[7px] text-foreground">
                          {turn.text}
                        </BubbleContent>
                      </Bubble>
                    ) : (
                      <Message className="flex items-start gap-2.5">
                        <MessageAvatar className="grid size-6 flex-none place-items-center overflow-hidden rounded-[7px] bg-[oklch(0.17_0.035_272)]">
                          <Image src="/nyte.svg" alt="Nyte" width={24} height={24} unoptimized />
                        </MessageAvatar>
                        <MessageContent className="min-w-0 flex-1 pt-0.5 text-foreground">
                          <div className="flex flex-col gap-2">
                            {turn.notes.map((note) => (
                              <StatusLine
                                key={note.id}
                                icon={note.tone === "restart" ? "arrow-wall-left" : "file-text"}
                              >
                                {note.text}
                              </StatusLine>
                            ))}
                            {turn.ask ? (
                              <Questionnaire items={handoff}>
                                <QuestionnaireItem name="host">
                                  <QuestionnaireTitle>
                                    Where should this chat open?
                                  </QuestionnaireTitle>
                                  <QuestionnaireChoices>
                                    {hosts.map((host) => (
                                      <QuestionnaireChoice
                                        key={host.value}
                                        value={host.value}
                                        onChange={() => choose(turn.id, host.value)}
                                      >
                                        {host.label} · {host.detail}
                                      </QuestionnaireChoice>
                                    ))}
                                  </QuestionnaireChoices>
                                </QuestionnaireItem>
                              </Questionnaire>
                            ) : null}
                            {turn.text ? <p className="whitespace-pre-line">{turn.text}</p> : null}
                            {!turn.text && !turn.ask ? <Spinner /> : null}
                          </div>
                        </MessageContent>
                      </Message>
                    )}
                  </MessageScrollerItem>
                ))}
              </div>
            </MessageScrollerContent>
          </MessageScrollerViewport>
        </MessageScroller>
      </MessageScrollerProvider>

      <div className="flex flex-col gap-3 border-t p-4">
        <div className="flex flex-wrap gap-2">
          {scripts.map((script) => (
            <Button
              key={script.prompt}
              variant="outline"
              size="sm"
              disabled={streaming}
              onClick={() => send(script.prompt)}
            >
              {script.prompt}
            </Button>
          ))}
        </div>
        <form
          className="flex items-end gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            send(draft);
          }}
        >
          <div className="min-w-0 flex-1">
            <Textarea
              className="w-full"
              aria-label="Message"
              placeholder="Message Nyte"
              rows={1}
              value={draft}
              onChange={(event: ChangeEvent<HTMLTextAreaElement>) => setDraft(event.target.value)}
              onKeyDown={(event: KeyboardEvent<HTMLTextAreaElement>) => {
                if (event.key !== "Enter" || event.shiftKey) return;
                event.preventDefault();
                send(draft);
              }}
            />
          </div>
          {streaming ? (
            <Button type="button" variant="outline" icon="arrow-wall-left" onClick={kill}>
              Stop the host
            </Button>
          ) : (
            <Button type="submit" icon="arrow-up" iconOnly aria-label="Send" />
          )}
        </form>
      </div>
    </div>
  );
}

function StatusLine(props: { icon: IconName; children: ReactNode }) {
  return (
    <Marker role="status" className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
      <MarkerIcon className="inline-flex text-tertiary-foreground">
        <Icon name={props.icon} size={12} />
      </MarkerIcon>
      <MarkerContent>{props.children}</MarkerContent>
    </Marker>
  );
}
