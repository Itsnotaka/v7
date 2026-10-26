"use client";

import { Tooltip } from "@v7/ui/components";
import { useRef, useSyncExternalStore } from "react";

const COLUMN_WIDTH = { min: 360, max: 840, initial: 480, step: 24 };

const STORAGE_KEY = "v3:column-widths";
/** Written when every column is resized at once; per-column entries override it. */
const ALL = "*";

type Widths = Readonly<Record<string, number>>;

const empty: Widths = {};
const listeners = new Set<() => void>();
let cache: Widths | null = null;

function isWidths(value: unknown): value is Widths {
  return (
    typeof value === "object" &&
    value !== null &&
    Object.values(value).every((width) => typeof width === "number")
  );
}

function read(): Widths {
  if (cache) return cache;

  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
    cache = isWidths(parsed) ? parsed : empty;
  } catch {
    cache = empty;
  }

  return cache;
}

function write(next: Widths) {
  cache = next;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Private mode or a full quota: keep the in-memory widths for this session.
  }

  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return;

    cache = null;
    listener();
  };

  listeners.add(listener);
  window.addEventListener("storage", onStorage);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useColumnWidth(id: string) {
  const widths = useSyncExternalStore(subscribe, read, () => empty);

  return widths[id] ?? widths[ALL] ?? COLUMN_WIDTH.initial;
}

function resizeColumn(id: string, width: number, all: boolean) {
  const next = Math.round(Math.min(COLUMN_WIDTH.max, Math.max(COLUMN_WIDTH.min, width)));

  write(all ? { [ALL]: next } : { ...read(), [id]: next });
}

const keySteps: Record<string, number> = {
  ArrowLeft: -COLUMN_WIDTH.step,
  ArrowRight: COLUMN_WIDTH.step,
};

function stopResizing() {
  delete document.documentElement.dataset.v3Resizing;
}

export function ColumnResizer({ id, label }: { id: string; label: string }) {
  const width = useColumnWidth(id);
  const drag = useRef<{ x: number; width: number } | null>(null);

  const stop = () => {
    drag.current = null;
    stopResizing();
  };

  return (
    <Tooltip label="Drag to resize. Hold ⌥ to resize every column." side="left" delay={700}>
      <div
        role="separator"
        tabIndex={0}
        aria-label={`${label} column width`}
        aria-orientation="vertical"
        aria-valuemin={COLUMN_WIDTH.min}
        aria-valuemax={COLUMN_WIDTH.max}
        aria-valuenow={width}
        onPointerDown={(event) => {
          if (event.button !== 0) return;

          event.preventDefault();
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { x: event.clientX, width };
          document.documentElement.dataset.v3Resizing = "";
        }}
        onPointerMove={(event) => {
          if (!drag.current) return;

          resizeColumn(id, drag.current.width + event.clientX - drag.current.x, event.altKey);
        }}
        onPointerUp={stop}
        onPointerCancel={stop}
        onLostPointerCapture={stop}
        onDoubleClick={(event) => resizeColumn(id, COLUMN_WIDTH.initial, event.altKey)}
        onKeyDown={(event) => {
          const step = keySteps[event.key];
          const next =
            step !== undefined
              ? width + step
              : event.key === "Home"
                ? COLUMN_WIDTH.min
                : event.key === "End"
                  ? COLUMN_WIDTH.max
                  : null;

          if (next === null) return;

          event.preventDefault();
          resizeColumn(id, next, event.altKey);
        }}
        className="group absolute inset-y-0 right-0 z-20 w-2 cursor-col-resize touch-none outline-none select-none max-md:hidden"
      >
        <span className="absolute inset-y-0 right-0 w-px bg-transparent transition-colors group-hover:bg-v3-subtle group-focus-visible:bg-ui-accent group-active:bg-ui-accent" />
      </div>
    </Tooltip>
  );
}
