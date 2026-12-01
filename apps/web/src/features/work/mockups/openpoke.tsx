"use client";

import type { ReactNode } from "react";

import { useInView } from "motion/react";
import { useEffect, useState } from "react";

import { cn } from "~/lib/cn";

import { ChatScreen, useChat, type Chat } from "./openpoke-chat";
import {
  AccountScreen,
  ConnectionsScreen,
  SettingsScreen,
  useAccounts,
} from "./openpoke-connections";
import {
  Phone,
  Spinner,
  Stack,
  Toast,
  pressable,
  useNav,
  useTimers,
  useToast,
} from "./openpoke-device";
import { Lucide } from "./openpoke-icons";

const EVENING = [
  "radial-gradient(circle at 42% 41.5%, #fffdf2 0, #fff3c4 1.9%, rgb(255 205 110 / 0.95) 3.4%, rgb(255 170 70 / 0) 11%)",
  "radial-gradient(ellipse 85% 14% at 42% 44%, rgb(255 168 64 / 0.75), rgb(255 150 60 / 0) 70%)",
  "radial-gradient(ellipse 9% 15% at 45% 62%, rgb(255 178 84 / 0.5), rgb(255 178 84 / 0) 70%)",
  "linear-gradient(transparent 51.5%, rgb(255 255 255 / 0.1) 53.2%, transparent 55% 56.5%, rgb(255 255 255 / 0.09) 58.2%, transparent 60% 63.6%, rgb(255 255 255 / 0.16) 65.4%, transparent 67.4%)",
  "linear-gradient(transparent 70.2%, rgb(255 176 82 / 0.55) 70.8%, rgb(255 176 82 / 0.15) 72%, transparent 72.6%)",
  "linear-gradient(#4a5153 0%, #5b5e5c 14%, #7b7065 26%, #b98352 34%, #ec963d 40%, #f6a446 45.6%, #575650 46%, #66635e 54%, #77736c 62%, #5b5750 69.5%, #3c362f 72.6%, #2f2a24 86%, #241f1a 100%)",
].join(", ");

const GLASS =
  "rounded-[22px] border border-white/25 bg-white/[0.14] shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_8px_24px_rgb(0_0_0/0.12)] backdrop-blur-xl backdrop-saturate-150";

function Task(props: { done: boolean; title: string; detail: string; busyDetail: string }) {
  return (
    <li className="flex items-center gap-2.5 py-[7px]">
      <span
        className={cn(
          "flex size-[22px] shrink-0 items-center justify-center rounded-full transition-colors duration-300",
          props.done ? "bg-[#34C759] text-white" : "bg-white/20 text-white",
        )}
      >
        {props.done ? (
          <Lucide icon="check" className="size-3" strokeWidth={3.4} />
        ) : (
          <Spinner className="size-3" />
        )}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-[13px] leading-[17px] font-semibold text-white">
          {props.title}
        </span>
        <span className="truncate text-[11.5px] leading-[15px] text-white/70">
          {props.done ? props.detail : props.busyDetail}
        </span>
      </span>
    </li>
  );
}

function HomeScreen(props: {
  chat: Chat;
  stripeDone: boolean;
  onChat: () => void;
  onSettings: () => void;
}) {
  const { chat } = props;
  const preview = chat.preview;

  return (
    <div className="relative flex h-full flex-col text-white">
      <div aria-hidden="true" className="absolute inset-0" style={{ backgroundImage: EVENING }} />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-b from-black/30 via-black/0 via-35% to-black/45"
      />

      <div className="relative flex h-full flex-col px-4 pt-[44px] pb-[26px]">
        <div className="flex h-[44px] items-center justify-between">
          <span className="flex size-9 items-center justify-center text-white/85">
            <Lucide icon="treePalm" className="size-[19px]" />
          </span>
          <p className="text-[13px] leading-[18px] font-medium tracking-[-0.01em] text-white/75">
            Wed, Oct 15
          </p>
          <button
            type="button"
            aria-label="Settings"
            data-opens="settings"
            onClick={props.onSettings}
            className={cn("flex size-9 items-center justify-center rounded-full", pressable)}
          >
            <span className="flex size-[32px] items-center justify-center rounded-full bg-linear-to-br from-blue-400 to-blue-600 text-[12px] font-semibold text-white ring-2 ring-white/50">
              M
            </span>
          </button>
        </div>

        <div className="pt-6 text-center [text-shadow:0_1px_12px_rgb(0_0_0/0.18)]">
          <h3 className="text-[25px] leading-[30px] font-semibold tracking-[-0.02em]">
            Good morning, Min
          </h3>
          <p className="mt-1 flex items-center justify-center gap-1.5 text-[13px] leading-[18px] text-white/80">
            <Lucide icon="sun" className="size-[14px]" />
            21°C and clear sky
          </p>
        </div>

        <div className="flex-1" />

        <section
          aria-label="In the background"
          className={cn(GLASS, "mb-2.5 px-3.5 pt-2.5 pb-1.5")}
        >
          <h4 className="flex items-center justify-between gap-2 text-[10.5px] leading-[14px] font-semibold tracking-[0.04em] whitespace-nowrap text-white/65">
            IN THE BACKGROUND
            <span className="font-medium tracking-[0em] tabular-nums">
              {Number(chat.sentToSarah) + Number(props.stripeDone)} of 2 done
            </span>
          </h4>
          <ul aria-live="polite" className="mt-1">
            <Task
              done={chat.sentToSarah}
              title="Reply to Sarah"
              detail="Sent from min@company.com"
              busyDetail="Waiting on your go-ahead"
            />
            <Task
              done={props.stripeDone}
              title="Stripe dispute"
              detail="Found the September receipt"
              busyDetail="Looking for the original invoice"
            />
          </ul>
        </section>

        <button
          type="button"
          data-opens="chat"
          data-autofocus
          onClick={props.onChat}
          className={cn(
            GLASS,
            "flex w-full items-center gap-3 p-3 text-left transition-[transform,background-color] duration-150 ease-out hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-[0.98]",
          )}
        >
          <span className="flex size-[38px] shrink-0 items-center justify-center rounded-full bg-white text-[#0A7CFF] shadow-[0_2px_8px_rgb(0_0_0/0.15)]">
            <Lucide icon="messageCircle" className="size-[19px]" strokeWidth={2.2} />
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-[15px] leading-[19px] font-semibold tracking-[-0.01em]">
              Text Poke
            </span>
            <span className="truncate text-[12px] leading-[16px] text-white/70">
              {preview
                ? `${preview.from === "me" ? "You: " : ""}${preview.text}`
                : "Ask about your inbox"}
            </span>
          </span>
          {chat.unread > 0 ? (
            <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-[#0A7CFF] px-1.5 text-[11px] font-semibold tabular-nums">
              <span className="sr-only">Unread: </span>
              {chat.unread}
            </span>
          ) : null}
          <Lucide icon="chevronRight" className="size-4 shrink-0 text-white/70" strokeWidth={2.4} />
        </button>
      </div>
    </div>
  );
}

type Route =
  | { kind: "home"; key: "home" }
  | { kind: "chat"; key: "chat" }
  | { kind: "settings"; key: "settings" }
  | { kind: "connections"; key: "connections" }
  | { kind: "account"; key: string; id: string };

const HOME: Route = { kind: "home", key: "home" };
const CHAT: Route = { kind: "chat", key: "chat" };
const SETTINGS: Route = { kind: "settings", key: "settings" };
const CONNECTIONS: Route = { kind: "connections", key: "connections" };

function OpenPoke(props: { label: string; start: readonly [Route, ...Route[]] }) {
  const nav = useNav(props.start);
  const route = nav.route;
  const inView = useInView(nav.rootRef, { amount: 0.55 });
  const toast = useToast();
  const chat = useChat({ onScreen: route.kind === "chat", inView });
  const accounts = useAccounts(toast.show);
  const after = useTimers();
  const [stripeDone, setStripeDone] = useState(false);
  const home = route.kind === "home";

  useEffect(() => {
    if (home && inView) after(3800, () => setStripeDone(true));
  }, [home, inView, after]);

  function openChat() {
    chat.markRead();
    nav.push(CHAT);
  }

  let screen: ReactNode;
  switch (route.kind) {
    case "home":
      screen = (
        <HomeScreen
          chat={chat}
          stripeDone={stripeDone}
          onChat={openChat}
          onSettings={() => nav.push(SETTINGS)}
        />
      );
      break;
    case "chat":
      screen = <ChatScreen chat={chat} onBack={nav.pop} />;
      break;
    case "settings":
      screen = (
        <SettingsScreen
          accounts={accounts.accounts.length}
          onClose={nav.pop}
          onConnections={() => nav.push(CONNECTIONS)}
          onClear={() => {
            chat.clear();
            toast.show("Chat history cleared");
          }}
        />
      );
      break;
    case "connections":
      screen = (
        <ConnectionsScreen
          accounts={accounts}
          onBack={nav.pop}
          onOpen={(id) => nav.push({ kind: "account", key: `account-${id}`, id })}
        />
      );
      break;
    case "account":
      screen = <AccountScreen accounts={accounts} id={route.id} onBack={nav.pop} />;
      break;
    default: {
      const _exhaustive: never = route;
      screen = _exhaustive;
    }
  }

  return (
    <Phone label={props.label} tone={home ? "light" : "dark"} rootRef={nav.rootRef}>
      <Stack routeKey={route.key} direction={nav.direction}>
        {screen}
      </Stack>
      <Toast message={toast.message} id={toast.id} />
    </Phone>
  );
}

export function OpenpokeHome() {
  return <OpenPoke label="OpenPoke home screen, interactive" start={[HOME]} />;
}

export function OpenpokeChat() {
  return <OpenPoke label="OpenPoke chat with Poke, interactive" start={[HOME, CHAT]} />;
}

export function OpenpokeConnections() {
  return (
    <OpenPoke
      label="OpenPoke connections screen, interactive"
      start={[HOME, SETTINGS, CONNECTIONS]}
    />
  );
}
