import { IconArrowRight } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/IconArrowRight";
import Link from "next/link";

import type { Artwork } from "~/content/logo-artwork";
import type { Href } from "~/lib/chapters";

import { cn } from "~/lib/cn";

import { GlassLayer } from "./liquid-glass/glass-layer";
import { LogoMark } from "./logo-mark";

const tones = {
  paper: {
    link: "text-type outline-stage",
    caption: "text-type-muted",
    title: "group-hover/next:text-stage",
    button: "bg-paper-sunk group-hover/next:bg-stage group-hover/next:text-ink",
  },
  stage: {
    link: "text-ink outline-ink",
    caption: "text-ink-muted",
    title: "group-hover/next:text-ink-muted",
    button: "bg-ink/12 group-hover/next:bg-ink group-hover/next:text-stage",
  },
};

export function NextUp(props: {
  caption: string;
  title: string;
  href: Href | `/#${string}`;
  mark?: Artwork;
  transitionTypes: string[];
  tone?: keyof typeof tones;
}) {
  const tone = tones[props.tone ?? "paper"];

  return (
    <Link
      href={props.href}
      prefetch
      transitionTypes={props.transitionTypes}
      data-next=""
      className={cn(
        "group/next -mx-3 flex flex-col gap-3 rounded-xl px-3 py-4 focus-ring-2",
        tone.link,
      )}
    >
      <span className={cn("font-mono text-kicker", tone.caption)}>{props.caption}</span>

      <span className="flex items-center justify-between gap-6">
        <span
          className={cn(
            "flex min-w-0 items-center gap-3 text-title font-medium transition-colors sm:text-display",
            tone.title,
          )}
        >
          {props.mark ? <LogoMark mark={props.mark} size="display" /> : null}
          <span className="text-balance">{props.title}</span>
        </span>

        <span
          aria-hidden="true"
          data-glass-host=""
          className={cn(
            "grid size-11 shrink-0 place-items-center rounded-full transition-colors sm:size-13",
            tone.button,
          )}
        >
          <GlassLayer material="tinted" trigger="[data-next]" pull={false} />
          <IconArrowRight className="size-5 transition-transform duration-200 ease-out-quint group-hover/next:translate-x-0.5 motion-reduce:transition-none" />
        </span>
      </span>
    </Link>
  );
}
