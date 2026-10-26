"use client";

import type { Route } from "next";

import { Dot, Text, theme } from "@v7/ui";
import { cn } from "cn";
import { useTheme } from "next-themes";
import Link from "next/link";
import {
  createContext,
  type ComponentProps,
  type ReactNode,
  use,
  useState,
  useSyncExternalStore,
} from "react";

import { ConnectSheet } from "./connect-sheet";

const MonoContext = createContext<{ mono: boolean; setMono: (value: boolean) => void }>({
  mono: false,
  setMono: () => {},
});

export function useMono() {
  return use(MonoContext);
}

const noop = () => () => {};

export function useNight() {
  const theme = useTheme();
  // The theme is only known on the client; render night until hydration settles.
  const mounted = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );

  return {
    night: (mounted ? theme.resolvedTheme : "dark") !== "light",
    toggle: () => theme.setTheme(theme.resolvedTheme === "light" ? "dark" : "light"),
  };
}

function Control(props: ComponentProps<"button">) {
  return (
    <Text
      as="button"
      variant="control"
      type="button"
      className={cn("min-h-9 px-2 text-primary/70 hover:text-primary", theme.ring)}
      {...props}
    />
  );
}

function NavItem({ children, href }: { children: ReactNode; href: Route }) {
  return (
    <Text as="li" variant="control" className="text-2xl">
      <Link
        href={href}
        className={cn(
          "group flex min-h-9 items-center gap-2 px-4 text-primary hover:bg-primary hover:text-primary-foreground sm:px-6",
          theme.ringInset,
        )}
      >
        <Dot className="bg-primary/45 group-hover:bg-primary-foreground" />
        {children}
      </Link>
    </Text>
  );
}

function Navbar({ name, title }: { name: string; title: string }) {
  const { mono, setMono } = useMono();
  const { night, toggle } = useNight();

  return (
    <header className={cn("border-b bg-background", theme.hairline)}>
      <div
        className={cn(
          "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-b px-4 text-primary sm:px-6",
          theme.hairline,
        )}
      >
        <Link
          href="/v2"
          aria-label="Homepage"
          className={cn("flex min-h-9 min-w-0 items-center", theme.ring)}
        >
          <Text variant="brand" className="truncate text-2xl">
            {name}
            <span className="ml-2 text-primary/55">{title}</span>
          </Text>
        </Link>
        <div className="flex items-center gap-1 sm:gap-2">
          <Control aria-pressed={mono} onClick={() => setMono(!mono)}>
            [{mono ? "spectrum" : "mono"}]
          </Control>
          <Control onClick={toggle}>[{night ? "day" : "night"}]</Control>
          <ConnectSheet>
            <Text
              as="button"
              variant="control"
              type="button"
              className={cn("min-h-9 cursor-pointer px-2 text-primary", theme.link, theme.ring)}
            >
              connect &#8599;
            </Text>
          </ConnectSheet>
        </div>
      </div>
      <nav aria-label="Site">
        <ul role="list" className="grid grid-cols-2 sm:grid-cols-4">
          <NavItem href="/v2#projects">Projects</NavItem>
          <NavItem href="/v2/writing">Writing</NavItem>
          <NavItem href="/v2/photos">Photos</NavItem>
          <NavItem href="/v2/index">Index</NavItem>
        </ul>
      </nav>
    </header>
  );
}

export function SiteChrome({
  name,
  title,
  children,
}: {
  name: string;
  title: string;
  children: ReactNode;
}) {
  const [mono, setMono] = useState(false);

  return (
    <MonoContext value={{ mono, setMono }}>
      <div className="min-h-svh bg-background text-foreground">
        <Navbar name={name} title={title} />
        <main>{children}</main>
      </div>
    </MonoContext>
  );
}
