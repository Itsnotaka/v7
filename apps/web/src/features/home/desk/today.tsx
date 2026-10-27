"use client";

import { io } from "next/cache";
import { use, useState } from "react";

const newYork = "America/New_York";
const longDate = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: newYork,
});
const isoDate = new Intl.DateTimeFormat("en-CA", { timeZone: newYork });

/** Today in New York, read in the browser so the prerendered page never bakes in a date. */
export function Today() {
  use(io());

  const [now] = useState(() => new Date());

  return <time dateTime={isoDate.format(now)}>{longDate.format(now)}</time>;
}
