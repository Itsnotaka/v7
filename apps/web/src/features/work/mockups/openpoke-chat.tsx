"use client";

import type { KeyboardEvent, PointerEvent } from "react";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

import { cn } from "~/lib/cn";

import { BLUE, NavBar, pressable, useTimers } from "./openpoke-device";
import { Lucide, Phosphor } from "./openpoke-icons";
import { REACTION_ORDER, REACTIONS, type Reaction } from "./openpoke-reactions";

type Who = "me" | "poke";

type Message = {
  id: string;
  from: Who;
  text: string;
  mine: Reaction | null;
  theirs: Reaction | null;
};

type Receipt = { kind: "delivered" } | { kind: "read"; at: string };

function say(id: string, from: Who, text: string, mine: Reaction | null = null): Message {
  return { id, from, text, mine, theirs: null };
}

const SEED: Message[] = [
  say("s1", "me", "morning"),
  say("s2", "me", "anything important in my inbox?"),
  say("s3", "poke", "morning. give me a sec"),
  say(
    "s4",
    "poke",
    "two worth a look: stripe flagged a disputed charge, and sarah sent back the redlines",
  ),
  say("s5", "me", "reply to sarah, i'll have notes to her by friday"),
  say(
    "s6",
    "poke",
    "drafted from your work account: “thanks sarah, notes on the redlines by friday.” send it?",
    "heart",
  ),
  say("s7", "me", "send it"),
];

const SENT = say(
  "s8",
  "poke",
  "sent from min@company.com. i'll nudge you thursday if your notes aren't out",
);

const CHIPS = ["what's the stripe thing?", "anything on my calendar?", "thanks!"];

type Answer = { texts: [string, ...string[]]; heart?: boolean };

const ANSWERS: { match: RegExp; answer: Answer }[] = [
  {
    match: /\b(thanks?|thx|ty|appreciate|legend|nice|perfect)\b/,
    answer: { texts: ["anytime"], heart: true },
  },
  {
    match: /stripe|charge|dispute|invoice|refund/,
    answer: {
      texts: [
        "the $240 northbeam charge from oct 12. you paid the same invoice in september, so it looks like a double bill",
        "want me to send stripe the receipt?",
      ],
    },
  },
  {
    match: /calendar|meeting|schedule|today|tomorrow|free|busy/,
    answer: { texts: ["design review at 11, coffee with jun at 3. nothing clashes"] },
  },
  {
    match: /sarah|redline|notes|friday/,
    answer: { texts: ["already sent. i'll check in thursday if your notes aren't out"] },
  },
  {
    match: /^(yes|yep|yeah|sure|do it|go|ok|okay|please|send)/,
    answer: { texts: ["on it. handed that to a background agent, i'll text you when it's done"] },
  },
  {
    match: /inbox|email|mail|else|anything/,
    answer: { texts: ["nothing else urgent. 14 newsletters, i archived them"] },
  },
  { match: /^(hi|hey|hello|yo|morning|gm)\b/, answer: { texts: ["hey min. what do you need?"] } },
];

const FALLBACK: Answer = {
  texts: ["on it. handed that to a background agent, i'll text you when it's done"],
};

function answerTo(text: string): Answer {
  const said = text.toLowerCase().trim();
  return ANSWERS.find((entry) => entry.match.test(said))?.answer ?? FALLBACK;
}

function typingTime(text: string) {
  return 700 + Math.min(text.length * 16, 1300);
}

export function useChat(props: { onScreen: boolean; inView: boolean }) {
  const [messages, setMessages] = useState<Message[]>(SEED);
  const [receipt, setReceipt] = useState<Receipt>({ kind: "delivered" });
  const [typing, setTyping] = useState(0);
  const [chips, setChips] = useState(CHIPS);
  const [unread, setUnread] = useState(0);
  const played = useRef(false);
  const looking = useRef(props.onScreen);
  const serial = useRef(0);
  const minute = useRef(41);
  const after = useTimers();
  const { onScreen, inView } = props;

  useEffect(() => {
    looking.current = onScreen;
    if (!onScreen || !inView || played.current) return;
    played.current = true;
    after(900, () => setReceipt({ kind: "read", at: "9:41" }));
    after(1500, () => setTyping((n) => n + 1));
    after(1500 + typingTime(SENT.text), () => {
      setTyping((n) => n - 1);
      setMessages((list) => [...list, SENT]);
    });
  }, [onScreen, inView, after]);

  function arrive(message: Message) {
    setMessages((list) => [...list, message]);
    if (!looking.current) setUnread((n) => n + 1);
  }

  function nextId() {
    serial.current += 1;
    return `m${serial.current}`;
  }

  function markRead() {
    setUnread(0);
  }

  function send(raw: string) {
    const text = raw.trim();
    if (!text) return;
    played.current = true;
    const id = nextId();
    setMessages((list) => [...list, say(id, "me", text)]);
    setReceipt({ kind: "delivered" });
    setChips((list) => list.filter((chip) => chip !== text));

    minute.current = Math.min(minute.current + 1, 59);
    const at = `9:${minute.current}`;
    const answer = answerTo(text);
    let t = 650;
    after(t, () => setReceipt({ kind: "read", at }));
    t += 450;
    after(t, () => setTyping((n) => n + 1));
    answer.texts.forEach((reply, index) => {
      t += typingTime(reply) + (index > 0 ? 500 : 0);
      const last = index === answer.texts.length - 1;
      after(t, () => {
        if (index === 0 && answer.heart) {
          setMessages((list) => list.map((m) => (m.id === id ? { ...m, theirs: "heart" } : m)));
        }
        arrive(say(nextId(), "poke", reply));
        if (last) setTyping((n) => n - 1);
      });
    });
  }

  function react(id: string, reaction: Reaction) {
    setMessages((list) =>
      list.map((m) => (m.id === id ? { ...m, mine: m.mine === reaction ? null : reaction } : m)),
    );
  }

  function clear() {
    setMessages([]);
    setChips(CHIPS);
  }

  const lastFromMe = messages.findLast((m) => m.from === "me");
  const preview = messages.at(-1) ?? null;

  return {
    messages,
    receipt,
    typing: typing > 0,
    chips,
    unread,
    lastFromMe: lastFromMe?.id ?? null,
    preview,
    sentToSarah: messages.some((m) => m.id === SENT.id),
    send,
    react,
    clear,
    markRead,
  };
}

export type Chat = ReturnType<typeof useChat>;

const LABEL: Record<Reaction, string> = {
  heart: "Love",
  like: "Like",
  dislike: "Dislike",
  laugh: "Ha ha",
  emphasize: "Emphasize",
  question: "Question",
};

const VERB: Record<Reaction, string> = {
  heart: "loved",
  like: "liked",
  dislike: "disliked",
  laugh: "laughed at",
  emphasize: "emphasized",
  question: "questioned",
};

const TAPBACK_LEFT_DOTS =
  "M15.5 51C15.5 59.7503 17.7255 67.9808 21.6414 75.1563C16.8065 77.6464 13.5 82.6871 13.5 88.5C13.5 96.7843 20.2157 103.5 28.5 103.5C34.3129 103.5 39.3536 100.193 41.8437 95.3586C49.0192 99.2745 57.2497 101.5 66 101.5C93.8904 101.5 116.5 78.8904 116.5 51C116.5 23.1096 93.8904 0.5 66 0.5C38.1096 0.5 15.5 23.1096 15.5 51ZM8.5 114.5C12.9183 114.5 16.5 110.918 16.5 106.5C16.5 102.082 12.9183 98.5 8.5 98.5C4.08172 98.5 0.5 102.082 0.5 106.5C0.5 110.918 4.08172 114.5 8.5 114.5Z";

const TAPBACK =
  "M101.5 51C101.5 59.7503 99.2745 67.9808 95.3586 75.1563C100.193 77.6464 103.5 82.6871 103.5 88.5C103.5 96.7843 96.7843 103.5 88.5 103.5C82.6871 103.5 77.6464 100.193 75.1563 95.3586C67.9808 99.2745 59.7503 101.5 51 101.5C23.1096 101.5 0.5 78.8904 0.5 51C0.5 23.1096 23.1096 0.5 51 0.5C78.8904 0.5 101.5 23.1096 101.5 51ZM108.5 114.5C104.082 114.5 100.5 110.918 100.5 106.5C100.5 102.082 104.082 98.5 108.5 98.5C112.918 98.5 116.5 102.082 116.5 106.5C116.5 110.918 112.918 114.5 108.5 114.5Z";

const CONTROL_SHADOW =
  "shadow-[inset_0_2px_2px_rgb(255_255_255/0.3),inset_0_-1px_2px_rgb(0_0_0/0.12)]";

function Glyph(props: {
  reaction: Reaction;
  color: string;
  className?: string;
  x?: number;
  y?: number;
  size?: number;
}) {
  const glyph = REACTIONS[props.reaction];
  return (
    <svg
      viewBox={glyph.viewBox}
      x={props.x}
      y={props.y}
      width={props.size}
      height={props.size}
      aria-hidden="true"
      className={props.className}
    >
      {glyph.paths.map((path) => (
        <path
          key={path.d.slice(0, 24)}
          d={path.d}
          fill={props.reaction === "heart" && props.color !== "#FFFFFF" ? "#FF2D55" : props.color}
          fillRule={path.evenodd ? "evenodd" : undefined}
          clipRule={path.evenodd ? "evenodd" : undefined}
        />
      ))}
    </svg>
  );
}

function Tapback(props: {
  reaction: Reaction;
  fromMe: boolean;
  corner: "left" | "right";
  nudge?: boolean;
}) {
  const dotsLeft = props.corner === "right";
  const fill = props.fromMe ? BLUE : "#E9E9EB";
  const glyphColor = props.fromMe ? "#FFFFFF" : "#8E8E93";

  return (
    <motion.span
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0, opacity: 0 }}
      transition={{ type: "spring", duration: 0.4, bounce: 0.45 }}
      style={{ transformOrigin: dotsLeft ? "15% 90%" : "85% 90%" }}
      className={cn(
        "pointer-events-none absolute top-[-18px] z-10 block size-[32px]",
        props.corner === "right"
          ? props.nudge
            ? "right-[-30px]"
            : "right-[-17px]"
          : props.nudge
            ? "left-[-30px]"
            : "left-[-17px]",
      )}
    >
      <svg viewBox="0 0 117 115" aria-hidden="true" className="size-full overflow-visible">
        <path
          d={dotsLeft ? TAPBACK_LEFT_DOTS : TAPBACK}
          fill={fill}
          stroke="#FFFFFF"
          strokeWidth="4"
        />
        <Glyph
          reaction={props.reaction}
          color={props.fromMe && props.reaction === "heart" ? "#FF69B4" : glyphColor}
          x={dotsLeft ? 44 : 29}
          y={29}
          size={44}
        />
      </svg>
    </motion.span>
  );
}

function TapbackMenu(props: {
  current: Reaction | null;
  align: "left" | "right";
  below: boolean;
  onPick: (reaction: Reaction) => void;
  onClose: () => void;
}) {
  const start = props.current ? REACTION_ORDER.indexOf(props.current) : 0;
  const [focus, setFocus] = useState(start);
  const items = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    items.current[start]?.focus({ preventScroll: true });
  }, [start]);

  function move(index: number) {
    const next = (index + REACTION_ORDER.length) % REACTION_ORDER.length;
    setFocus(next);
    items.current[next]?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const keys: Record<string, () => void> = {
      ArrowRight: () => move(focus + 1),
      ArrowDown: () => move(focus + 1),
      ArrowLeft: () => move(focus - 1),
      ArrowUp: () => move(focus - 1),
      Home: () => move(0),
      End: () => move(REACTION_ORDER.length - 1),
      Escape: props.onClose,
    };
    const run = keys[event.key];
    if (event.key === "Tab") {
      props.onClose();
      return;
    }
    if (!run) return;
    event.preventDefault();
    event.stopPropagation();
    run();
  }

  return (
    <motion.div
      role="menu"
      aria-label="Tapback"
      aria-orientation="horizontal"
      onKeyDown={onKeyDown}
      initial={{ opacity: 0, scale: 0.6, y: props.below ? -6 : 6 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.12 } }}
      transition={{ type: "spring", duration: 0.35, bounce: 0.3 }}
      style={{
        transformOrigin: `${props.align === "left" ? "12%" : "88%"} ${props.below ? "0%" : "100%"}`,
      }}
      className={cn(
        "absolute z-40 flex gap-0.5 rounded-full bg-white p-[5px] shadow-[0_0_0_0.5px_rgb(0_0_0/0.06),0_8px_28px_rgb(0_0_0/0.16)]",
        props.align === "left" ? "left-0" : "right-0",
        props.below ? "top-full mt-2" : "bottom-full mb-2",
      )}
    >
      {REACTION_ORDER.map((reaction, index) => {
        const on = props.current === reaction;
        return (
          <button
            key={reaction}
            ref={(node) => {
              items.current[index] = node;
            }}
            type="button"
            role="menuitemradio"
            aria-checked={on}
            aria-label={LABEL[reaction]}
            tabIndex={index === focus ? 0 : -1}
            onClick={() => props.onPick(reaction)}
            className={cn(
              "flex size-[30px] items-center justify-center rounded-full transition-[transform,background-color] duration-150 ease-out hover:scale-115 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0A7CFF] active:scale-95",
              on ? "bg-[#0A7CFF]" : "hover:bg-black/4",
            )}
          >
            <Glyph
              reaction={reaction}
              color={on ? "#FFFFFF" : "#8E8E93"}
              className={cn(
                "size-[15px]",
                reaction === "emphasize" && "scale-90",
                reaction === "question" && "scale-[0.8]",
              )}
            />
          </button>
        );
      })}
    </motion.div>
  );
}

function Bubble(props: {
  message: Message;
  tail: boolean;
  open: boolean;
  onOpen: (target: HTMLElement) => void;
}) {
  const me = props.message.from === "me";
  const press = useRef<{ timer: number | null; fired: boolean }>({ timer: null, fired: false });

  function cancel() {
    if (press.current.timer !== null) window.clearTimeout(press.current.timer);
    press.current.timer = null;
  }

  function onPointerDown(event: PointerEvent<HTMLButtonElement>) {
    if (event.button !== 0) return;
    const target = event.currentTarget;
    press.current.fired = false;
    cancel();
    press.current.timer = window.setTimeout(() => {
      press.current.fired = true;
      press.current.timer = null;
      props.onOpen(target);
    }, 420);
  }

  const reactions = [props.message.mine, props.message.theirs].filter(Boolean).length;

  return (
    <div className={cn("relative max-w-[76%]", reactions > 0 && "mt-[14px]")}>
      <button
        type="button"
        data-msg={props.message.id}
        aria-haspopup="menu"
        aria-expanded={props.open}
        aria-label={`${me ? "You" : "Poke"}: ${props.message.text}`}
        onPointerDown={onPointerDown}
        onPointerUp={cancel}
        onPointerLeave={cancel}
        onPointerCancel={cancel}
        onContextMenu={(event) => {
          event.preventDefault();
          cancel();
          press.current.fired = true;
          props.onOpen(event.currentTarget);
        }}
        onClick={(event) => {
          if (press.current.fired) {
            press.current.fired = false;
            return;
          }
          props.onOpen(event.currentTarget);
        }}
        className={cn(
          "relative block cursor-default rounded-[17px] px-[11px] py-[6px] text-left text-[14px] leading-[19px] wrap-break-word whitespace-pre-wrap select-none [-webkit-touch-callout:none]",
          "transition-transform duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A7CFF] active:scale-[0.98]",
          me
            ? "bg-[linear-gradient(#2B94FF,#0A7CFF_calc(100%-18px))] text-white"
            : "bg-[#E9E9EB] text-black",
        )}
      >
        {props.message.text}
      </button>
      {props.tail ? (
        <>
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute bottom-0 h-[17px] w-[18px]",
              me
                ? "right-[-6px] rounded-bl-[15px] bg-[#0A7CFF]"
                : "left-[-6px] rounded-br-[15px] bg-[#E9E9EB]",
            )}
          />
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute bottom-0 h-[18px] w-[10px] bg-white",
              me ? "right-[-10px] rounded-bl-[10px]" : "left-[-10px] rounded-br-[10px]",
            )}
          />
        </>
      ) : null}
      <AnimatePresence>
        {props.message.mine ? (
          <Tapback
            key={`mine-${props.message.mine}`}
            reaction={props.message.mine}
            fromMe
            corner={me ? "left" : "right"}
          />
        ) : null}
        {props.message.theirs ? (
          <Tapback
            key={`theirs-${props.message.theirs}`}
            reaction={props.message.theirs}
            fromMe={false}
            corner={me ? "left" : "right"}
            nudge={Boolean(props.message.mine)}
          />
        ) : null}
      </AnimatePresence>
      {props.message.mine || props.message.theirs ? (
        <span className="sr-only">
          {[
            props.message.mine ? `You ${VERB[props.message.mine]} this message.` : "",
            props.message.theirs ? `Poke ${VERB[props.message.theirs]} this message.` : "",
          ].join(" ")}
        </span>
      ) : null}
    </div>
  );
}

function Typing() {
  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.12 } }}
      transition={{ type: "spring", duration: 0.35, bounce: 0.2 }}
      style={{ transformOrigin: "0% 100%" }}
      className="mt-[10px] flex"
    >
      <span className="sr-only">Poke is typing</span>
      <div
        aria-hidden="true"
        className="relative ml-[2px] flex h-[34px] items-center gap-[4px] rounded-[17px] bg-[#E9E9EB] px-[13px]"
      >
        {[0, 1, 2].map((dot) => (
          <span
            key={dot}
            className="size-[7px] animate-[poke-typing_1.2s_ease-in-out_infinite] rounded-full bg-[#8E8E93] motion-reduce:animate-none motion-reduce:opacity-60"
            style={{ animationDelay: `${dot * 0.18}s` }}
          />
        ))}
        <span className="absolute -bottom-px left-[-2px] size-[11px] rounded-full bg-[#E9E9EB]" />
        <span className="absolute bottom-[-6px] left-[-7px] size-[5px] rounded-full bg-[#E9E9EB]" />
      </div>
      <style>{`@keyframes poke-typing{0%,60%,100%{opacity:.35;transform:translateY(0)}30%{opacity:1;transform:translateY(-2px)}}`}</style>
    </motion.div>
  );
}

function PokeAvatar(props: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-linear-to-b from-[#A5ABB8] to-[#858994] font-semibold text-white",
        props.className,
      )}
    >
      P
    </span>
  );
}

type Menu = { id: string; below: boolean };

export function ChatScreen(props: { chat: Chat; onBack?: () => void }) {
  const { chat } = props;
  const [draft, setDraft] = useState("");
  const [menu, setMenu] = useState<Menu | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);

  function toBottom() {
    const node = scroller.current;
    if (!node) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    requestAnimationFrame(() => node.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }));
  }

  function submit() {
    if (!draft.trim()) return;
    chat.send(draft);
    setDraft("");
    toBottom();
  }

  function open(id: string, target: HTMLElement) {
    const box = scroller.current?.getBoundingClientRect();
    const rect = target.getBoundingClientRect();
    const below = box ? rect.top - box.top < 150 : false;
    setMenu({ id, below });
  }

  function close(refocus: boolean) {
    const id = menu?.id;
    setMenu(null);
    if (!refocus || !id) return;
    requestAnimationFrame(() => {
      const node = root.current?.querySelector(`[data-msg="${id}"]`);
      if (node instanceof HTMLElement) node.focus({ preventScroll: true });
    });
  }

  const list = chat.messages;
  const last = list.at(-1);

  return (
    <div ref={root} className="relative flex h-full flex-col bg-white">
      <NavBar
        className="absolute inset-x-0 top-0"
        onBack={props.onBack}
        backLabel="Back to home"
        title={
          <span className="flex flex-col items-center gap-[2px] pt-[2px]">
            <PokeAvatar className="size-[26px] text-[12px]" />
            <span className="flex items-center gap-px text-[10.5px] leading-[12px] font-medium text-black">
              Poke
              <Lucide icon="chevronRight" className="size-[9px] text-[#8E8E93]" strokeWidth={3} />
            </span>
          </span>
        }
      />

      <motion.div
        ref={scroller}
        layoutScroll
        className="flex min-h-0 flex-1 scrollbar-none flex-col-reverse overflow-y-auto overscroll-contain px-3 pt-[96px] pb-2 [&::-webkit-scrollbar]:hidden"
      >
        <div
          role="log"
          aria-live="polite"
          aria-label="Conversation with Poke"
          className="flex flex-col"
        >
          {list.length === 0 && !chat.typing ? (
            <p className="py-24 text-center text-[13px] text-[#8E8E93]">Start a conversation</p>
          ) : (
            <p className="mb-2 text-center text-[10.5px] leading-[14px] font-medium text-[#8E8E93]">
              Today <span className="font-normal">9:38</span>
            </p>
          )}
          <AnimatePresence initial={false}>
            {list.map((message, index) => {
              const prev = list[index - 1];
              const next = list[index + 1];
              const me = message.from === "me";
              const first = prev?.from !== message.from;
              const tail = next ? next.from !== message.from : !(chat.typing && !me);
              const receipt = me && message === last;

              return (
                <motion.div
                  key={message.id}
                  layout="position"
                  initial={me ? { opacity: 0, y: 18, scale: 0.94 } : { opacity: 0, scale: 0.86 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ type: "spring", duration: 0.4, bounce: 0.18 }}
                  style={{ transformOrigin: me ? "100% 100%" : "0% 100%" }}
                  className={cn(
                    "relative flex flex-col",
                    me ? "items-end pr-[2px]" : "items-start pl-[2px]",
                    first && index > 0 ? "mt-[10px]" : "mt-[2px]",
                    menu?.id === message.id && "z-30",
                  )}
                >
                  {!me && first ? (
                    <span className="pb-[2px] pl-[12px] text-[10px] leading-[13px] text-[#8E8E93]">
                      Poke
                    </span>
                  ) : null}
                  <Bubble
                    message={message}
                    tail={tail}
                    open={menu?.id === message.id}
                    onOpen={(target) => open(message.id, target)}
                  />
                  <AnimatePresence>
                    {menu?.id === message.id ? (
                      <TapbackMenu
                        current={message.mine}
                        align={me ? "right" : "left"}
                        below={menu.below}
                        onPick={(reaction) => {
                          chat.react(message.id, reaction);
                          close(true);
                        }}
                        onClose={() => close(true)}
                      />
                    ) : null}
                  </AnimatePresence>
                  {receipt ? (
                    <motion.span
                      key={chat.receipt.kind}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.2 }}
                      className="pt-[3px] pr-[4px] text-[10px] leading-[13px] text-[#8E8E93]"
                    >
                      {chat.receipt.kind === "read" ? (
                        <>
                          <span className="font-medium">Read</span> {chat.receipt.at}
                        </>
                      ) : (
                        <span className="font-medium">Delivered</span>
                      )}
                    </motion.span>
                  ) : null}
                </motion.div>
              );
            })}
            {chat.typing ? <Typing key="typing" /> : null}
          </AnimatePresence>
        </div>
      </motion.div>

      <AnimatePresence>
        {menu ? (
          <motion.button
            type="button"
            tabIndex={-1}
            aria-label="Close tapbacks"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => close(false)}
            className="absolute inset-0 z-20 cursor-default bg-white/65 backdrop-blur-[3px]"
          />
        ) : null}
      </AnimatePresence>

      <div className="relative z-10 bg-linear-to-t from-white via-white to-white/0 pt-1">
        <AnimatePresence initial={false}>
          {chat.chips.length > 0 ? (
            <motion.div
              key="chips"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="flex scrollbar-none gap-1.5 overflow-x-auto mask-[linear-gradient(to_right,#000_85%,transparent)] px-3 pb-1.5 [&::-webkit-scrollbar]:hidden">
                <AnimatePresence initial={false} mode="popLayout">
                  {chat.chips.map((chip) => (
                    <motion.button
                      key={chip}
                      layout
                      type="button"
                      exit={{ opacity: 0, scale: 0.8 }}
                      onClick={() => {
                        chat.send(chip);
                        toBottom();
                      }}
                      className={cn(
                        "h-[26px] shrink-0 rounded-full border border-[#0A7CFF]/25 bg-white px-2.5 text-[12px] leading-none font-medium whitespace-nowrap text-[#0A7CFF] hover:bg-[#0A7CFF]/6",
                        pressable,
                      )}
                    >
                      {chip}
                    </motion.button>
                  ))}
                </AnimatePresence>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
        <Composer value={draft} onChange={setDraft} onSubmit={submit} />
      </div>
    </div>
  );
}

function Composer(props: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
}) {
  const empty = props.value.trim().length === 0;

  return (
    <form
      className="flex items-end gap-[6px] px-2 pb-[24px]"
      onSubmit={(event) => {
        event.preventDefault();
        props.onSubmit();
      }}
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex size-[34px] shrink-0 items-center justify-center rounded-full bg-[#F2F2F7] text-[#8E8E93]",
          CONTROL_SHADOW,
        )}
      >
        <Phosphor icon="paperclip" className="size-[19px]" />
      </span>
      <div
        className={cn(
          "flex min-h-[34px] min-w-0 flex-1 items-center rounded-full bg-[#F2F2F7] pr-[4px] pl-[12px] transition-shadow focus-within:ring-2 focus-within:ring-[#0A7CFF]/35",
          CONTROL_SHADOW,
        )}
      >
        <input
          value={props.value}
          onChange={(event) => props.onChange(event.target.value)}
          aria-label="Message Poke"
          placeholder="Message"
          autoComplete="off"
          autoCorrect="off"
          enterKeyHint="send"
          maxLength={160}
          className="h-[34px] min-w-0 flex-1 bg-transparent text-[16px] leading-[20px] font-medium text-black outline-none placeholder:text-[#8E8E93]"
        />
        <AnimatePresence initial={false} mode="popLayout">
          {empty ? (
            <motion.span
              key="sticker"
              aria-hidden="true"
              initial={{ scale: 0.4, opacity: 0, filter: "blur(4px)" }}
              animate={{ scale: 1, opacity: 1, filter: "blur(0px)" }}
              exit={{ scale: 0.4, opacity: 0, filter: "blur(4px)" }}
              transition={{ type: "spring", duration: 0.3, bounce: 0 }}
              className="flex size-[26px] items-center justify-center text-[#8E8E93]"
            >
              <Phosphor icon="sticker" className="size-[19px]" />
            </motion.span>
          ) : (
            <motion.button
              key="send"
              type="submit"
              aria-label="Send"
              initial={{ scale: 0.4, opacity: 0, filter: "blur(4px)" }}
              animate={{ scale: 1, opacity: 1, filter: "blur(0px)" }}
              exit={{ scale: 0.4, opacity: 0, filter: "blur(4px)" }}
              transition={{ type: "spring", duration: 0.3, bounce: 0.2 }}
              className="flex size-[26px] items-center justify-center rounded-full bg-[#0A7CFF] text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A7CFF] active:scale-90"
            >
              <Phosphor icon="paperPlaneTilt" className="size-[15px]" />
            </motion.button>
          )}
        </AnimatePresence>
      </div>
      <span
        aria-hidden="true"
        className={cn(
          "flex size-[34px] shrink-0 items-center justify-center rounded-full bg-[#F2F2F7] text-[#8E8E93]",
          CONTROL_SHADOW,
        )}
      >
        <Phosphor icon="microphone" className="size-[21px]" />
      </span>
    </form>
  );
}

export { PokeAvatar };
