"use client";

import type { KeyboardEvent, ReactNode } from "react";

import {
  AnimatePresence,
  animate,
  motion,
  useIsPresent,
  useMotionValue,
  useTransform,
} from "motion/react";
import { useEffect, useRef, useState } from "react";

import { cn } from "~/lib/cn";

import { NavBar, Spinner, pressable, useTimers } from "./openpoke-device";
import { Lucide } from "./openpoke-icons";

type Account = {
  id: string;
  email: string;
  label: string;
  status: "connecting" | "connected";
};

const SEED: Account[] = [
  { id: "a1", email: "min@gmail.com", label: "Personal", status: "connected" },
  { id: "a2", email: "min@company.com", label: "Work", status: "connected" },
  { id: "a3", email: "min@school.edu", label: "School", status: "connected" },
];

const MORE = [
  { email: "min.kim@gmail.com", label: "Personal" },
  { email: "hello@minkim.studio", label: "Studio" },
  { email: "min@sideproject.dev", label: "Side project" },
];

type Access = "mail" | "calendar" | "contacts";

const ACCESS: { key: Access; title: string; detail: string }[] = [
  { key: "mail", title: "Email", detail: "Read, draft and send" },
  { key: "calendar", title: "Calendar", detail: "Create and answer invites" },
  { key: "contacts", title: "Contacts", detail: "Look people up by name" },
];

export function useAccounts(notify: (message: string) => void) {
  const [accounts, setAccounts] = useState<Account[]>(SEED);
  const [primary, setPrimary] = useState("a1");
  const [access, setAccess] = useState<Record<Access, boolean>>({
    mail: true,
    calendar: true,
    contacts: false,
  });
  const serial = useRef(0);
  const hinted = useRef(false);
  const after = useTimers();

  const spare = MORE.find((extra) => !accounts.some((a) => a.email === extra.email)) ?? null;

  function add() {
    if (!spare) return;
    serial.current += 1;
    const id = `n${serial.current}`;
    setAccounts((list) => [...list, { id, ...spare, status: "connecting" }]);
    after(1400, () => {
      setAccounts((list) => list.map((a) => (a.id === id ? { ...a, status: "connected" } : a)));
      notify(`${spare.email} connected`);
    });
  }

  function remove(id: string) {
    const gone = accounts.find((a) => a.id === id);
    const rest = accounts.filter((a) => a.id !== id);
    setAccounts(rest);
    if (id === primary) setPrimary(rest.find((a) => a.status === "connected")?.id ?? "");
    if (gone) notify(`Disconnected ${gone.email}`);
  }

  function makePrimary(id: string) {
    setPrimary(id);
    notify("Primary account updated");
  }

  function allow(key: Access, on: boolean) {
    setAccess((current) => ({ ...current, [key]: on }));
  }

  function takeHint() {
    if (hinted.current) return false;
    hinted.current = true;
    return true;
  }

  return {
    accounts,
    primary,
    access,
    takeHint,
    canAdd: spare !== null,
    add,
    remove,
    makePrimary,
    allow,
  };
}

type Accounts = ReturnType<typeof useAccounts>;

function Avatar(props: { email: string }) {
  const tint = props.email.endsWith("gmail.com")
    ? "from-[#5AA9FF] to-[#0A6CFF]"
    : props.email.endsWith(".edu")
      ? "from-[#FF8A7A] to-[#E5484D]"
      : props.email.endsWith("company.com")
        ? "from-[#4B4B52] to-[#1C1C1E]"
        : "from-[#B9A4FF] to-[#7B61FF]";

  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-[34px] shrink-0 items-center justify-center rounded-full bg-linear-to-b text-[14px] font-semibold text-white",
        tint,
      )}
    >
      M
    </span>
  );
}

const SPRING = { type: "spring", duration: 0.4, bounce: 0 } as const;
const OPEN = -84;

function Row(props: {
  account: Account;
  primary: boolean;
  divider: boolean;
  peek: boolean;
  onOpen: () => void;
  onRemove: () => void;
  onFocusLost: () => void;
}) {
  const x = useMotionValue(0);
  const width = useTransform(x, (v) => Math.max(-OPEN, -v));
  const reveal = useTransform(x, (v) => (v < -1 ? 1 : 0));
  const [open, setOpen] = useState(false);
  const dragged = useRef(false);
  const row = useRef<HTMLButtonElement>(null);
  const del = useRef<HTMLButtonElement>(null);
  const ready = props.account.status === "connected";
  const item = useRef<HTMLLIElement>(null);
  const present = useIsPresent();
  const { onFocusLost } = props;

  useEffect(() => {
    if (!present && item.current?.contains(document.activeElement)) onFocusLost();
  }, [present, onFocusLost]);

  useEffect(() => {
    if (!props.peek || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const controls = animate(x, [0, OPEN, OPEN, 0], {
      duration: 1.4,
      times: [0, 0.3, 0.6, 1],
      ease: [0.32, 0.72, 0, 1],
      delay: 0.5,
    });
    return () => controls.stop();
  }, [props.peek, x]);

  function settle(next: boolean) {
    setOpen(next);
    animate(x, next ? OPEN : 0, SPRING);
  }

  function remove() {
    animate(x, -320, { duration: 0.2, ease: "easeIn" });
    props.onRemove();
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (!ready) return;
    if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault();
      settle(true);
      requestAnimationFrame(() => del.current?.focus());
    }
    if (event.key === "Escape" && open) {
      event.preventDefault();
      settle(false);
    }
  }

  return (
    <motion.li
      ref={item}
      inert={!present}
      layout="position"
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={{ height: 0, opacity: 0, transition: { duration: 0.28, ease: [0.32, 0.72, 0, 1] } }}
      transition={{ type: "spring", duration: 0.45, bounce: 0 }}
      className="relative overflow-hidden bg-white"
    >
      <motion.div
        style={{ width, opacity: reveal }}
        className="absolute inset-y-0 right-0 flex items-stretch justify-end bg-[#FF3B30]"
      >
        <button
          ref={del}
          type="button"
          tabIndex={open ? 0 : -1}
          aria-hidden={!open}
          onClick={remove}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.preventDefault();
              settle(false);
              row.current?.focus();
            }
          }}
          className="flex w-[84px] shrink-0 flex-col items-center justify-center gap-0.5 text-[11.5px] font-medium text-white focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
        >
          <Lucide icon="trash2" className="size-[18px]" strokeWidth={2} />
          Delete
        </button>
      </motion.div>

      <motion.div
        drag={ready ? "x" : false}
        dragDirectionLock
        dragConstraints={{ left: -300, right: 0 }}
        dragElastic={{ left: 0.04, right: 0.02 }}
        dragMomentum={false}
        onDragStart={() => {
          dragged.current = true;
        }}
        onDragEnd={(_, info) => {
          const at = x.get();
          if (at < -170 || (info.velocity.x < -900 && at < -110)) remove();
          else settle(at < -36 || info.velocity.x < -350);
        }}
        style={{ x, touchAction: "pan-y" }}
        className="relative bg-white"
      >
        {props.divider ? (
          <span aria-hidden="true" className="absolute top-0 right-0 left-[60px] h-px bg-black/8" />
        ) : null}
        <button
          ref={row}
          type="button"
          data-opens={`account-${props.account.id}`}
          disabled={!ready}
          aria-keyshortcuts={ready ? "Delete" : undefined}
          aria-description={ready ? "Swipe left or press Delete to remove" : undefined}
          onKeyDown={onKeyDown}
          onClick={() => {
            if (dragged.current) {
              dragged.current = false;
              return;
            }
            if (open) {
              settle(false);
              return;
            }
            props.onOpen();
          }}
          className="flex w-full items-center gap-3 py-[8px] pr-3 pl-[14px] text-left transition-colors duration-150 outline-none hover:bg-black/2 focus-visible:bg-[#0A7CFF]/[0.07] active:bg-black/5 disabled:cursor-default"
        >
          <Avatar email={props.account.email} />
          <span className="flex min-w-0 flex-1 flex-col gap-px">
            <span className="truncate text-[14px] leading-[18px] font-medium tracking-[-0.01em] text-black">
              {props.account.email}
            </span>
            <span className="flex h-[18px] items-center gap-1.5 text-[12px] leading-[16px] text-[#8E8E93]">
              {ready ? (
                <>
                  {props.account.label}
                  <AnimatePresence initial={false}>
                    {props.primary ? (
                      <motion.span
                        initial={{ opacity: 0, scale: 0.6 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.6 }}
                        transition={{ type: "spring", duration: 0.35, bounce: 0.3 }}
                        className="inline-flex h-[17px] shrink-0 items-center rounded-full bg-[#0A7CFF]/10 px-[7px] text-[10.5px] font-semibold text-[#0A7CFF]"
                      >
                        Primary
                      </motion.span>
                    ) : null}
                  </AnimatePresence>
                </>
              ) : (
                <>
                  <Spinner className="size-3" />
                  Connecting to Gmail…
                </>
              )}
            </span>
          </span>
          <Lucide
            icon="chevronRight"
            className="size-4 shrink-0 text-[#C4C4C7]"
            strokeWidth={2.4}
          />
        </button>
      </motion.div>
    </motion.li>
  );
}

function SectionTitle(props: { children: ReactNode }) {
  return (
    <h2 className="px-4 pb-[6px] text-[11.5px] leading-[14px] font-normal tracking-[0.02em] text-[#6D6D72]">
      {props.children}
    </h2>
  );
}

function Footnote(props: { children: ReactNode }) {
  return (
    <p className="px-4 pt-[7px] text-[11.5px] leading-[15px] text-pretty text-[#6D6D72]">
      {props.children}
    </p>
  );
}

export function ConnectionsScreen(props: {
  accounts: Accounts;
  onBack: () => void;
  onOpen: (id: string) => void;
}) {
  const { accounts } = props;
  const [peek, setPeek] = useState(false);
  const addRef = useRef<HTMLButtonElement>(null);

  return (
    <div className="flex h-full flex-col bg-[#F2F2F7]">
      <NavBar
        title={<span className="text-[14px] font-semibold tracking-[-0.01em]">Connections</span>}
        onBack={props.onBack}
        backLabel="Back to settings"
      />
      <div className="min-h-0 flex-1 scrollbar-none overflow-y-auto overscroll-contain px-3 pt-4 pb-8">
        <SectionTitle>EMAIL ACCOUNTS</SectionTitle>
        <motion.ul
          className="overflow-hidden rounded-[12px] bg-white"
          aria-label="Email accounts"
          viewport={{ once: true, amount: 0.8 }}
          onViewportEnter={() => {
            if (accounts.takeHint()) setPeek(true);
          }}
        >
          <AnimatePresence initial={false}>
            {accounts.accounts.map((account, index) => (
              <Row
                key={account.id}
                account={account}
                primary={account.id === accounts.primary}
                divider={index > 0}
                peek={peek && index === 1}
                onOpen={() => props.onOpen(account.id)}
                onRemove={() => accounts.remove(account.id)}
                onFocusLost={() => addRef.current?.focus({ preventScroll: true })}
              />
            ))}
          </AnimatePresence>
        </motion.ul>
        <AnimatePresence initial={false}>
          {accounts.accounts.length === 0 ? (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="py-6 text-center text-[13px] text-[#8E8E93]"
            >
              No connected accounts
            </motion.p>
          ) : null}
        </AnimatePresence>

        <button
          ref={addRef}
          type="button"
          data-autofocus
          onClick={accounts.add}
          disabled={!accounts.canAdd}
          className={cn(
            "mt-3 flex h-[44px] w-full items-center gap-2.5 rounded-[12px] bg-white px-[14px] text-[14px] font-medium text-[#0A7CFF] hover:bg-[#FAFAFC] disabled:text-[#8E8E93] disabled:active:scale-100",
            pressable,
          )}
        >
          <span className="flex size-[22px] items-center justify-center rounded-full bg-[#0A7CFF] text-white [button:disabled_&]:bg-[#C7C7CC]">
            <Lucide icon="plus" className="size-3.5" strokeWidth={3} />
          </span>
          {accounts.canAdd ? "Add Account" : "All accounts added"}
        </button>
        <Footnote>
          Replies go out from the account a thread came in on, new mail from your primary.
        </Footnote>

        <div className="mt-5">
          <SectionTitle>POKE CAN USE</SectionTitle>
          <ul className="overflow-hidden rounded-[12px] bg-white">
            {ACCESS.map((item, index) => (
              <li
                key={item.key}
                className="relative flex items-center gap-3 py-[5px] pr-3 pl-[14px]"
              >
                {index > 0 ? (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 right-0 left-[14px] h-px bg-black/8"
                  />
                ) : null}
                <span className="flex min-w-0 flex-1 flex-col">
                  <span
                    id={`access-${item.key}`}
                    className="text-[14px] leading-[18px] font-medium"
                  >
                    {item.title}
                  </span>
                  <span className="text-[11.5px] leading-[15px] text-[#8E8E93]">{item.detail}</span>
                </span>
                <Switch
                  on={accounts.access[item.key]}
                  labelledBy={`access-${item.key}`}
                  onChange={(on) => accounts.allow(item.key, on)}
                />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function Switch(props: { on: boolean; labelledBy: string; onChange: (on: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={props.on}
      aria-labelledby={props.labelledBy}
      onClick={() => props.onChange(!props.on)}
      className={cn(
        "relative h-[25px] w-[42px] shrink-0 rounded-full transition-colors duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A7CFF]",
        props.on ? "bg-[#34C759]" : "bg-[#E9E9EA]",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "absolute top-[2px] left-[2px] size-[21px] rounded-full bg-white shadow-[0_2px_6px_rgb(0_0_0/0.15),0_0_0_0.5px_rgb(0_0_0/0.04)] transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
          props.on && "translate-x-[17px]",
        )}
      />
    </button>
  );
}

function DetailRow(props: { icon: ReactNode; title: string; detail: string; divider?: boolean }) {
  return (
    <li className="relative flex items-center gap-3 py-[9px] pr-3 pl-[14px]">
      {props.divider ? (
        <span aria-hidden="true" className="absolute top-0 right-0 left-[48px] h-px bg-black/8" />
      ) : null}
      <span className="flex size-[22px] items-center justify-center text-[#3C3C43]">
        {props.icon}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-[14px] leading-[18px] font-medium">{props.title}</span>
        <span className="text-[11px] leading-[14px] text-[#8E8E93]">{props.detail}</span>
      </span>
      <span className="shrink-0 rounded-full bg-[#34C759]/12 px-[6px] py-[2px] text-[10px] font-semibold text-[#248A3D]">
        Connected
      </span>
    </li>
  );
}

export function AccountScreen(props: { accounts: Accounts; id: string; onBack: () => void }) {
  const account = props.accounts.accounts.find((a) => a.id === props.id);
  const primary = props.accounts.primary === props.id;
  const after = useTimers();
  const [busy, setBusy] = useState(false);

  return (
    <div className="flex h-full flex-col bg-[#F2F2F7]">
      <NavBar
        title={
          <span className="truncate text-[14px] font-semibold tracking-[-0.01em]">
            {account?.email ?? "Account"}
          </span>
        }
        onBack={props.onBack}
        backLabel="Back to connections"
      />
      <div className="min-h-0 flex-1 scrollbar-none overflow-y-auto px-3 pt-5 pb-10">
        <SectionTitle>PERMISSIONS</SectionTitle>
        <ul className="overflow-hidden rounded-[12px] bg-white">
          <DetailRow
            title="Email"
            detail="Send and receive emails"
            icon={<Lucide icon="mail" className="size-[17px]" />}
          />
          <DetailRow
            divider
            title="Calendar"
            detail="Create and respond to events"
            icon={<Lucide icon="calendar" className="size-[17px]" />}
          />
          <DetailRow
            divider
            title="Contacts"
            detail="Access and search contacts"
            icon={<Lucide icon="contact" className="size-[17px]" />}
          />
        </ul>

        <div className="mt-6">
          <SectionTitle>ACTIONS</SectionTitle>
          <div className="overflow-hidden rounded-[12px] bg-white">
            {primary ? (
              <p className="flex h-[44px] items-center gap-2.5 px-[14px] text-[14px] text-[#8E8E93]">
                <Lucide icon="check" className="size-[17px] text-[#0A7CFF]" strokeWidth={2.4} />
                Primary account
              </p>
            ) : (
              <button
                type="button"
                data-autofocus
                disabled={busy}
                onClick={() => {
                  setBusy(true);
                  props.accounts.makePrimary(props.id);
                  props.onBack();
                }}
                className="flex h-[44px] w-full items-center gap-2.5 px-[14px] text-left text-[14px] font-medium text-[#0A7CFF] outline-none hover:bg-[#FAFAFC] focus-visible:bg-[#0A7CFF]/[0.07] active:bg-black/5"
              >
                <Lucide icon="star" className="size-[17px]" strokeWidth={2.2} />
                Make Primary
              </button>
            )}
            <span aria-hidden="true" className="ml-[48px] block h-px bg-black/8" />
            <button
              type="button"
              data-autofocus={primary ? "" : undefined}
              disabled={busy}
              onClick={() => {
                setBusy(true);
                props.onBack();
                after(320, () => props.accounts.remove(props.id));
              }}
              className="flex h-[44px] w-full items-center gap-2.5 px-[14px] text-left text-[14px] font-medium text-[#FF3B30] outline-none hover:bg-[#FAFAFC] focus-visible:bg-[#FF3B30]/[0.07] active:bg-black/5"
            >
              <Lucide icon="trash2" className="size-[17px]" strokeWidth={2.2} />
              Delete Connection
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SettingsScreen(props: {
  onClose: () => void;
  onConnections: () => void;
  onClear: () => void;
  accounts: number;
}) {
  return (
    <div className="flex h-full flex-col bg-[#F2F2F7]">
      <NavBar
        title={<span className="text-[14px] font-semibold tracking-[-0.01em]">Settings</span>}
        onBack={props.onClose}
        close
        backLabel="Close settings"
      />
      <div className="min-h-0 flex-1 scrollbar-none overflow-y-auto px-3 pt-6 pb-10">
        <div className="flex flex-col items-center gap-2.5 pb-6">
          <span className="flex size-16 items-center justify-center rounded-full bg-linear-to-br from-blue-400 to-blue-600 text-[24px] font-semibold text-white shadow-[0_4px_12px_rgb(10_124_255/0.25)]">
            M
          </span>
          <span className="flex flex-col items-center gap-0.5">
            <span className="flex items-center gap-1 text-[18px] leading-[22px] font-semibold tracking-[-0.01em]">
              Min Kim
              <span role="img" aria-label="Verified" className="flex">
                <Lucide icon="badgeCheck" className="size-[18px] text-[#8E8E93]" />
              </span>
            </span>
            <span className="text-[13px] text-[#8E8E93]">@min</span>
          </span>
        </div>

        <div className="overflow-hidden rounded-[12px] bg-white">
          <button
            type="button"
            data-opens="connections"
            data-autofocus
            onClick={props.onConnections}
            className="flex h-[46px] w-full items-center gap-3 px-[14px] text-left outline-none hover:bg-[#FAFAFC] focus-visible:bg-[#0A7CFF]/[0.07] active:bg-black/5"
          >
            <span className="flex size-[26px] items-center justify-center rounded-[7px] bg-[#0A7CFF] text-white">
              <Lucide icon="user" className="size-[15px]" strokeWidth={2.4} />
            </span>
            <span className="flex-1 text-[14px] font-medium">Connections</span>
            <span className="text-[13px] text-[#8E8E93] tabular-nums">{props.accounts}</span>
            <Lucide icon="chevronRight" className="size-4 text-[#C4C4C7]" strokeWidth={2.4} />
          </button>
          <span aria-hidden="true" className="ml-[52px] block h-px bg-black/8" />
          <button
            type="button"
            onClick={props.onClear}
            className="flex h-[46px] w-full items-center gap-3 px-[14px] text-left outline-none hover:bg-[#FAFAFC] focus-visible:bg-[#FF3B30]/[0.07] active:bg-black/5"
          >
            <span className="flex size-[26px] items-center justify-center rounded-[7px] bg-[#FF3B30] text-white">
              <Lucide icon="trash2" className="size-[15px]" strokeWidth={2.4} />
            </span>
            <span className="flex-1 text-[14px] font-medium text-[#FF3B30]">Clear History</span>
          </button>
        </div>
        <Footnote>Clearing history starts a fresh thread. Poke keeps your connections.</Footnote>
      </div>
    </div>
  );
}
