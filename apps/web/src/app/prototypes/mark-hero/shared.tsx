"use client";

import type { CSSProperties, PointerEvent as ReactPointerEvent, ReactNode } from "react";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useMemo, useRef, useState } from "react";

import type { Signature } from "~/lib/signature-wall";

let audioContext: AudioContext | null = null;
let audioUnlocked = false;

function getAudioContext() {
  if (typeof window === "undefined") return null;
  if (!audioContext) {
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;
    audioContext = new AudioCtor();
  }
  if (audioContext.state === "suspended") {
    void audioContext.resume();
  }
  return audioContext;
}

export function useUnlockAudio() {
  useEffect(() => {
    const unlock = () => {
      audioUnlocked = true;
      void getAudioContext();
    };
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);
}

export function playHoverChime() {
  if (!audioUnlocked || typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(880, now);
  osc.frequency.exponentialRampToValueAtTime(1320, now + 0.065);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.055, now + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.09);
}

export function playTactileTick(high = 2400, low = 1350) {
  if (!audioUnlocked || typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(high, now);
  osc.frequency.exponentialRampToValueAtTime(low, now + 0.042);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.085, now + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.048);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.06);
}

export function SpeechTail(props: { color: string; className?: string; size?: number }) {
  const size = props.size ?? 10;
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={Math.round(size * 1.2)}
      viewBox="0 0 12 14"
      fill="none"
      className={props.className}
    >
      <path
        d="M1 1c1.2 4.6 3.4 8.6 8.6 11.4.9.5 1.7-.2 1.3-1.1C9.3 8 8.6 4.4 8.8 1H1Z"
        fill={props.color}
      />
    </svg>
  );
}

export function ArrowUpRightIcon(props: { size?: number; className?: string }) {
  const size = props.size ?? 12;
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      className={props.className}
    >
      <path
        d="M5.667 3.667h6.666v6.666m0-6.667L4 12"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function buildSquigglePath(width: number, height: number, roughness: number) {
  if (!width) return "";
  let seed = 17;
  const steps = Math.max(8, Math.round(width / 12));
  const mid = height / 2;
  let d = "";
  for (let i = 0; i <= steps; i++) {
    seed = (seed * 16807) % 2147483647;
    const rand = seed / 2147483647;
    const x = (width / steps) * i;
    const wave = Math.sin((i / steps) * Math.PI * 2 * Math.max(1.2, width / 64)) * 1.3;
    const jitter = (rand - 0.5) * 2 * roughness * 1.5;
    const y = mid + wave + jitter;
    d += i === 0 ? `M ${x.toFixed(1)} ${y.toFixed(1)}` : ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d;
}

/** Animated hand-drawn SVG underline matching the guestbook ink stroke aesthetic. */
export function HandUnderline(props: {
  children: ReactNode;
  active?: boolean;
  strokeWidth?: number;
  roughness?: number;
  color?: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [width, setWidth] = useState(0);
  const reduced = useReducedMotion() === true;
  const strokeWidth = props.strokeWidth ?? 1.8;
  const roughness = props.roughness ?? 0.65;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setWidth(el.offsetWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const height = Math.max(8, strokeWidth * 3 + 4);

  const path = useMemo(
    () => buildSquigglePath(width, height, roughness),
    [width, height, roughness],
  );

  const show = props.active ?? true;

  return (
    <span ref={ref} className={props.className ?? "relative inline-flex items-baseline"}>
      {props.children}
      {width > 0 ? (
        <svg
          aria-hidden="true"
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          fill="none"
          className="pointer-events-none absolute top-full left-0 -mt-0.5 overflow-visible"
        >
          <motion.path
            d={path}
            stroke={props.color ?? "currentColor"}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: reduced ? (show ? 1 : 0) : 0, opacity: show ? 1 : 0 }}
            animate={{ pathLength: show ? 1 : 0, opacity: show ? 1 : 0 }}
            transition={{
              duration: reduced ? 0.12 : 0.36,
              ease: [0.23, 1, 0.32, 1],
            }}
          />
        </svg>
      ) : null}
    </span>
  );
}

/** Inline prose link with wavy hover underline, audio chime, and curved speech-bubble pill. */
export function InlineCraftLink(props: {
  href?: string;
  onClick?: () => void;
  pillLabel?: string;
  pillBg: string;
  pillFg: string;
  children: ReactNode;
  external?: boolean;
  className?: string;
}) {
  const [hovered, setHovered] = useState(false);
  const reduced = useReducedMotion() === true;

  const enter = (e: ReactPointerEvent<HTMLElement>) => {
    setHovered(true);
    if (e.pointerType === "mouse") playHoverChime();
  };

  const leave = () => setHovered(false);

  const sharedClass = `proto-wavy-link relative inline-block cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-3 ${props.className ?? ""}`;

  const pill = (
    <AnimatePresence>
      {hovered ? (
        <motion.span
          aria-hidden="true"
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.9 }}
          animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: 3, scale: 0.94 }}
          transition={{ duration: reduced ? 0.1 : 0.2, ease: [0.215, 0.61, 0.355, 1] }}
          style={{
            backgroundColor: props.pillBg,
            color: props.pillFg,
            transformOrigin: "bottom center",
            willChange: "transform, opacity",
          }}
          className="proto-popover-shadow pointer-events-none absolute bottom-full left-1/2 z-40 mb-2 hidden -translate-x-1/2 items-center gap-1 rounded-full px-2.5 py-1 font-chapter-mono text-[11px]/3.5 whitespace-nowrap select-none sm:inline-flex"
        >
          <span>{props.pillLabel ?? "visit"}</span>
          {props.external !== false ? <ArrowUpRightIcon size={11} /> : null}
          <SpeechTail
            color={props.pillBg}
            size={9}
            className="absolute -bottom-2 left-1/2 -translate-x-1/2 -scale-x-100"
          />
        </motion.span>
      ) : null}
    </AnimatePresence>
  );

  if (props.onClick) {
    return (
      <span className="relative inline-block">
        {pill}
        <button
          type="button"
          onPointerEnter={enter}
          onPointerLeave={leave}
          onFocus={() => setHovered(true)}
          onBlur={leave}
          onClick={() => {
            playTactileTick(1900, 1200);
            props.onClick?.();
          }}
          className={sharedClass}
        >
          {props.children}
        </button>
      </span>
    );
  }

  return (
    <span className="relative inline-block">
      {pill}
      <a
        href={props.href}
        target={props.external !== false ? "_blank" : undefined}
        rel={props.external !== false ? "noreferrer" : undefined}
        onPointerEnter={enter}
        onPointerLeave={leave}
        onFocus={() => setHovered(true)}
        onBlur={leave}
        className={sharedClass}
      >
        {props.children}
      </a>
    </span>
  );
}

/** Realistic fallback signatures so every variant renders full density even without Redis. */
export const SAMPLE_SIGNATURES: Signature[] = [
  {
    id: "sig-1",
    w: 140,
    h: 58,
    d: "M12 40 C22 10 38 10 28 46 C22 56 6 52 18 42 C32 34 44 44 56 34 C66 28 76 44 92 36",
  },
  {
    id: "sig-2",
    w: 150,
    h: 56,
    d: "M16 14 L8 50 M12 20 C42 12 48 46 8 50 M54 38 C64 28 74 46 88 34 C100 26 114 40 130 34",
  },
  {
    id: "sig-3",
    w: 146,
    h: 56,
    d: "M12 46 L26 12 L38 44 M16 32 C38 28 62 24 86 30 C98 36 110 22 126 34",
  },
  {
    id: "sig-4",
    w: 156,
    h: 56,
    d: "M18 16 L8 50 M30 16 L20 50 M10 34 L42 28 C52 40 64 24 76 38 C88 44 104 28 124 36",
  },
  {
    id: "sig-5",
    w: 148,
    h: 62,
    d: "M26 20 C8 18 2 42 24 44 C40 46 52 28 64 40 C74 46 88 26 104 38 M12 54 C48 48 84 46 112 48",
  },
  {
    id: "sig-6",
    w: 138,
    h: 54,
    d: "M12 46 L24 12 L40 44 L54 12 M60 36 C72 26 84 42 102 32",
  },
  {
    id: "sig-7",
    w: 132,
    h: 58,
    d: "M20 12 L10 52 M40 16 L14 36 L36 52 M54 28 L80 22 M66 25 L58 52 C68 48 84 42 98 48",
  },
  {
    id: "sig-8",
    w: 154,
    h: 56,
    d: "M38 14 C18 8 6 24 24 34 C42 44 18 56 4 46 M48 40 C60 28 72 48 84 34 C96 24 110 46 130 36",
  },
  {
    id: "sig-9",
    w: 144,
    h: 56,
    d: "M10 48 L24 10 C46 6 52 24 20 30 L46 48 C60 42 72 28 86 40 C98 46 114 32 130 38",
  },
  {
    id: "sig-10",
    w: 152,
    h: 58,
    d: "M28 10 C16 30 8 48 4 56 C20 54 40 48 54 40 C64 36 70 48 84 42 C96 36 110 44 128 40",
  },
  {
    id: "sig-11",
    w: 140,
    h: 58,
    d: "M26 20 C6 18 2 32 20 34 C2 38 2 52 26 50 C38 48 52 28 64 12 L54 50 M42 26 L76 22 C88 36 104 26 122 36",
  },
  {
    id: "sig-12",
    w: 146,
    h: 54,
    d: "M16 14 L6 50 M12 20 L26 38 L44 14 L34 50 C48 42 66 32 86 42 C96 46 110 36 122 40",
  },
  {
    id: "sig-13",
    w: 162,
    h: 56,
    d: "M8 32 C26 14 42 56 62 22 C74 8 90 48 110 30 C124 20 140 38 156 30 M24 48 C64 42 112 38 150 42",
  },
  {
    id: "sig-14",
    w: 136,
    h: 58,
    d: "M18 16 C32 4 50 8 40 40 C34 56 14 58 10 46 C8 36 30 30 58 34 C72 36 86 22 102 34",
  },
  {
    id: "sig-15",
    w: 144,
    h: 54,
    d: "M8 14 L40 8 M24 12 L12 50 M40 40 C54 26 66 46 80 32 C94 22 110 42 128 34",
  },
  {
    id: "sig-16",
    w: 148,
    h: 54,
    d: "M10 46 L24 8 L38 46 M14 30 L52 26 C64 40 78 24 92 36 C106 44 120 28 136 34",
  },
];

/** Self-contained interactive signature pad that returns an SVG path matching SignatureWall. */
export function InteractiveSignPad(props: {
  inkColor: string;
  surfaceBg: string;
  borderColor: string;
  textColor: string;
  mutedColor: string;
  accentBg: string;
  accentFg: string;
  onSave: (entry: { name: string; signature: Signature }) => void;
  onClose?: () => void;
}) {
  const nameId = useId();
  const [name, setName] = useState("");
  const [strokes, setStrokes] = useState<{ x: number; y: number }[][]>([]);
  const drawing = useRef(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const [error, setError] = useState<string | null>(null);

  const getPoint = (e: ReactPointerEvent<SVGSVGElement>) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: Math.round(((e.clientX - rect.left) / rect.width) * 320 * 10) / 10,
      y: Math.round(((e.clientY - rect.top) / rect.height) * 140 * 10) / 10,
    };
  };

  const onPointerDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawing.current = true;
    setError(null);
    const pt = getPoint(e);
    setStrokes((prev) => [...prev, [pt]]);
    playTactileTick(1800, 1200);
  };

  const onPointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!drawing.current) return;
    const pt = getPoint(e);
    setStrokes((prev) => {
      const next = [...prev];
      const last = next[next.length - 1];
      if (!last) return prev;
      const tail = last[last.length - 1];
      if (tail && Math.hypot(pt.x - tail.x, pt.y - tail.y) < 2) return prev;
      next[next.length - 1] = [...last, pt];
      return next;
    });
  };

  const onPointerUp = () => {
    drawing.current = false;
  };

  const pathData = useMemo(() => {
    return strokes
      .map((stroke) => {
        if (stroke.length === 0) return "";
        const [first, ...rest] = stroke;
        if (!first) return "";
        if (rest.length === 0) return `M${first.x} ${first.y}h0.1`;
        return `M${first.x} ${first.y} ` + rest.map((p) => `L${p.x} ${p.y}`).join(" ");
      })
      .join(" ");
  }, [strokes]);

  const handleSubmit = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Add your name first.");
      return;
    }
    if (strokes.length === 0) {
      setError("Draw a mark on the pad.");
      return;
    }

    const all = strokes.flat();
    const minX = Math.min(...all.map((p) => p.x));
    const maxX = Math.max(...all.map((p) => p.x));
    const minY = Math.min(...all.map((p) => p.y));
    const maxY = Math.max(...all.map((p) => p.y));
    const w = Math.max(24, Math.round(maxX - minX + 12));
    const h = Math.max(24, Math.round(maxY - minY + 12));

    const normalized = strokes
      .map((stroke) => {
        const shifted = stroke.map((p) => ({
          x: Math.round((p.x - minX + 6) * 10) / 10,
          y: Math.round((p.y - minY + 6) * 10) / 10,
        }));
        const [first, ...rest] = shifted;
        if (!first) return "";
        if (rest.length === 0) return `M${first.x} ${first.y}h0.1`;
        return `M${first.x} ${first.y} ` + rest.map((p) => `L${p.x} ${p.y}`).join(" ");
      })
      .join(" ");

    playTactileTick(2600, 1500);
    props.onSave({
      name: trimmed,
      signature: {
        id: `local-${Date.now()}`,
        w,
        h,
        d: normalized,
      },
    });
    setName("");
    setStrokes([]);
    setError(null);
  };

  const inputStyle: CSSProperties = {
    backgroundColor: props.surfaceBg,
    borderColor: props.borderColor,
    color: props.textColor,
  };

  return (
    <div className="flex w-full max-w-[22rem] flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor={nameId}
          style={{ color: props.mutedColor }}
          className="font-chapter-mono text-[11px]/4"
        >
          your name
        </label>
        <input
          id={nameId}
          type="text"
          value={name}
          maxLength={40}
          placeholder="Alexandria Konstantinos"
          onChange={(e) => {
            setName(e.target.value);
            if (error) setError(null);
          }}
          style={inputStyle}
          className="h-9 w-full rounded-md border px-3 font-chapter-mono text-xs outline-none focus-visible:ring-2"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <span style={{ color: props.mutedColor }} className="font-chapter-mono text-[11px]/4">
            draw your mark
          </span>
          {strokes.length > 0 ? (
            <button
              type="button"
              onClick={() => setStrokes([])}
              style={{ color: props.mutedColor }}
              className="cursor-pointer font-chapter-mono text-[11px]/4 underline-offset-2 hover:underline"
            >
              clear
            </button>
          ) : null}
        </div>
        <div
          style={{
            backgroundColor: props.surfaceBg,
            borderColor: props.borderColor,
          }}
          className="relative overflow-hidden rounded-lg border"
        >
          <svg
            ref={svgRef}
            viewBox="0 0 320 140"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            className="h-32 w-full cursor-crosshair touch-none select-none"
          >
            {pathData ? (
              <path
                d={pathData}
                fill="none"
                stroke={props.inkColor}
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : null}
          </svg>
          {strokes.length === 0 ? (
            <span
              aria-hidden="true"
              style={{ color: props.mutedColor }}
              className="pointer-events-none absolute inset-0 flex items-center justify-center font-chapter-mono text-[11px] opacity-60"
            >
              sign here with mouse or touch
            </span>
          ) : null}
        </div>
      </div>

      {error ? (
        <p style={{ color: props.inkColor }} className="font-chapter-mono text-[11px]">
          {error}
        </p>
      ) : null}

      <div className="flex items-center justify-between gap-2 pt-1">
        {props.onClose ? (
          <button
            type="button"
            onClick={props.onClose}
            style={{ color: props.mutedColor }}
            className="cursor-pointer px-2 py-1.5 font-chapter-mono text-xs underline-offset-3 hover:underline"
          >
            close
          </button>
        ) : (
          <span />
        )}
        <button
          type="button"
          onClick={handleSubmit}
          style={{ backgroundColor: props.accentBg, color: props.accentFg }}
          className="cursor-pointer rounded-full px-4 py-1.5 font-chapter-mono text-xs font-medium transition-opacity duration-150 hover:opacity-90 active:scale-[0.98]"
        >
          leave mark
        </button>
      </div>
    </div>
  );
}

/** Shared editorial essay paragraphs (real content from Canopy / Paper 01c). */
export function PersonalEssay(props: {
  headingColor: string;
  bodyColor: string;
  ruleColor: string;
  mutedColor: string;
  inkColor: string;
  compact?: boolean;
}) {
  return (
    <article
      style={{ borderColor: props.ruleColor }}
      className="flex w-full max-w-[35rem] flex-col gap-5 border-t pt-9 pb-10 text-left"
    >
      <h2
        style={{ color: props.headingColor }}
        className="font-canopy-display text-[1.85rem]/[1.16] font-medium tracking-[-0.025em] text-balance"
      >
        On making software you don’t have to babysit.
      </h2>
      <p style={{ color: props.bodyColor }} className="font-chapter-sans text-[15px]/[1.7]">
        I learned to code by writing sneaker bots in high school and have been pulling interfaces
        apart ever since. Over the last few years I built real-time edge demos at PartyKit, agent
        investigation traces at Firetiger, and AI compliance workflows at Comp AI.
      </p>
      <p style={{ color: props.bodyColor }} className="font-chapter-sans text-[15px]/[1.7]">
        Right now I am building Nyte while finishing my M.S. in Human-Computer Interaction at NYU.
        The premise is simple: a coding agent should keep running on your machine even after you
        close the laptop, and your desktop, terminal, and phone should attach to the same live
        conversation without losing a step.
      </p>
      <p style={{ color: props.bodyColor }} className="font-chapter-sans text-[15px]/[1.7]">
        Outside of work I walk around New York with a camera, hunt for a good flat white, play chess
        around 1200, and still cheer for Ferrari on Sundays. If you stopped by, leave a mark on the
        wall.
      </p>
      <div className="flex flex-col items-center gap-2 pt-4">
        <svg
          aria-hidden="true"
          width="156"
          height="54"
          viewBox="0 0 168 58"
          fill="none"
          style={{ color: props.inkColor }}
        >
          <path
            d="M24 44 L36 12 C62 8, 68 38, 22 44 M58 34 C66 24, 76 24, 72 38 C76 32, 86 22, 88 38 C94 28, 102 26, 104 38 C110 34, 118 24, 126 30 C120 38, 134 40, 146 14 L138 42 C144 40, 154 36, 160 36"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="90" cy="18" r="1.5" fill="currentColor" />
        </svg>
        <span style={{ color: props.mutedColor }} className="font-chapter-mono text-[11px]/4">
          Min Chun Fu · New York
        </span>
      </div>
    </article>
  );
}
