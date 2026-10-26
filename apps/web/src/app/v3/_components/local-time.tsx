"use client";

import { useSyncExternalStore } from "react";

import { cn } from "cn";

const formats = new Map<string, Intl.DateTimeFormat>();

function formatTime(timeZone: string) {
  let format = formats.get(timeZone);

  if (!format) {
    format = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone });
    formats.set(timeZone, format);
  }

  return format.format(Date.now());
}

/** Ticks on each minute boundary rather than polling. */
function subscribe(onChange: () => void) {
  let timer = 0;

  const schedule = () => {
    timer = window.setTimeout(() => {
      onChange();
      schedule();
    }, 60_000 - (Date.now() % 60_000));
  };

  schedule();

  return () => window.clearTimeout(timer);
}

export function LocalTime({
  city,
  timeZone,
  className,
}: {
  city: string;
  timeZone: string;
  className?: string;
}) {
  // The server snapshot is null so the clock never renders a stale prerendered time.
  const time = useSyncExternalStore(subscribe, () => formatTime(timeZone), () => null);

  return (
    <p className={cn("text-base text-v3-subtle tabular-nums", className)}>
      {time ? `It's ${time} in ${city}.` : " "}
    </p>
  );
}
