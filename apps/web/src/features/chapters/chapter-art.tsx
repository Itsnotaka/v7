import Image from "next/image";

import { cn } from "~/lib/cn";

import type { Art } from "./chapters";

type Mode = "backdrop" | "thumb" | "hero";

const lines = [
  "$ node cop.js --size 9.5 --sku DD1391-100",
  "→ monitoring 4 sites · proxy pool 32",
  "→ restock detected · adding to cart",
  "→ checkout · captcha solved in 1.8s",
  "✓ order confirmed · #38211",
] as const;

/**
 * A chapter's picture at one of three scales: blurred behind the stage, small in the strip, or
 * whole at the top of its page. Drawn art is laid out in container units so it reads the same
 * at every size.
 */
export function ChapterArt(props: { art: Art; mode: Mode; photos?: readonly string[] }) {
  const art = props.art;
  const veil = props.mode === "backdrop" ? "scale-110 blur-2xl brightness-[0.55] saturate-125" : "";

  if (art.kind === "image") {
    return (
      <Image
        src={art.src}
        alt={props.mode === "hero" ? art.alt : ""}
        fill
        sizes={props.mode === "hero" ? "80vw" : "240px"}
        priority={props.mode === "hero"}
        className={cn("object-cover", veil)}
      />
    );
  }

  if (art.kind === "photos") {
    return (
      <div
        className={cn(
          "absolute inset-0 grid grid-cols-3 grid-rows-2 gap-px bg-chapter-stage",
          veil,
        )}
      >
        {(props.photos ?? []).slice(0, 6).map((src) => (
          <Image
            key={src}
            src={src}
            alt=""
            width={400}
            height={300}
            unoptimized
            className="size-full object-cover"
          />
        ))}
      </div>
    );
  }

  if (art.kind === "nyte") {
    return (
      <div className={cn("@container absolute inset-0 bg-chapter-night", veil)}>
        <div className="flex size-full flex-col items-center justify-center gap-[4cqw]">
          <Image
            src="/nyte.svg"
            alt=""
            width={256}
            height={256}
            unoptimized
            className="size-[22cqw] drop-shadow-2xl"
          />
          <span className="text-[7cqw]/none font-semibold tracking-tight text-chapter-glow">
            Nyte
          </span>
        </div>
      </div>
    );
  }

  if (art.kind === "letters") {
    return (
      <div className={cn("@container absolute inset-0 bg-chapter-paper", veil)}>
        <div className="flex size-full flex-col justify-end gap-[2cqw] p-[7cqw]">
          {art.titles.map((title, index) => (
            <span
              key={title}
              className={cn(
                "font-chapter-serif text-[6.5cqw]/[1] tracking-tight text-balance text-chapter-type",
                index > 0 && "text-chapter-type-muted",
              )}
            >
              {title}
            </span>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={cn("@container absolute inset-0 bg-chapter-stage", veil)}>
      <div className="flex size-full flex-col justify-center gap-[1.6cqw] px-[8cqw] font-chapter-mono text-[3cqw]/[1.3] text-chapter-terminal">
        {lines.map((line) => (
          <span key={line} className="truncate">
            {line}
          </span>
        ))}
      </div>
    </div>
  );
}
