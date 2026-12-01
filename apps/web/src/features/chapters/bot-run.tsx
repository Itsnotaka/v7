"use client";

import { useEffect, useRef, useState } from "react";

import { PillButton } from "~/components/ui/pill";

const run = [
  { at: 0, text: "$ node cop.js --size 9.5 --sku DD1391-100" },
  { at: 500, text: "→ watching 4 stores through 32 proxies" },
  { at: 1400, text: "→ restock on store 3, adding to cart" },
  { at: 2100, text: "→ checkout, captcha solved in 1.8s" },
  { at: 2900, text: "✓ order confirmed #38211. You were asleep." },
] as const;

/** The first program, replayed: press Run and the bot does its night's work in three seconds. */
export function BotRun() {
  const [shown, setShown] = useState(0);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach((timer) => window.clearTimeout(timer)), []);

  const start = () => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    setShown(0);
    timers.current = run.map((line, index) =>
      window.setTimeout(() => setShown(index + 1), line.at),
    );
  };

  return (
    <div className="flex w-full max-w-[40rem] flex-col gap-4">
      <div
        className="min-h-56 rounded-lg bg-chapter-stage p-5 font-chapter-mono text-sm/relaxed text-chapter-terminal"
        aria-live="polite"
      >
        {run.slice(0, shown).map((line) => (
          <p key={line.text} className="animate-in duration-300 fade-in motion-reduce:animate-none">
            {line.text}
          </p>
        ))}
        {shown < run.length ? <span className="animate-pulse">▍</span> : null}
      </div>
      <PillButton variant="ink" onClick={start}>
        {shown === 0 ? "Run the bot" : "Run it again"}
      </PillButton>
    </div>
  );
}
