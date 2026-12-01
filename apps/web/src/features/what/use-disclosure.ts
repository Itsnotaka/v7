"use client";

import type { ComponentProps } from "react";

import { useEffect, useId, useRef, useState } from "react";

/**
 * Open and closed for the peeled sheet, as a disclosure: the trigger toggles and says whether it
 * is expanded, Escape closes, and a press outside both the trigger and the panel closes. Closing
 * with Escape, or with `close(true)`, hands focus back to the trigger once it can take it again.
 * Nothing traps focus.
 */
export function useDisclosure() {
  const [open, setOpen] = useState(false);
  const restore = useRef(false);
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const [panel, setPanel] = useState<HTMLElement | null>(null);

  const close = (back: boolean) => {
    restore.current = back;
    setOpen(false);
  };

  useEffect(() => {
    if (open || !restore.current) return;
    restore.current = false;
    trigger.current?.focus({ preventScroll: true });
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      restore.current = true;
      setOpen(false);
    };
    const onPress = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (panel?.contains(target) || trigger.current?.contains(target)) return;
      setOpen(false);
    };

    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPress);

    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPress);
    };
  }, [open, panel]);

  return {
    open,
    close,
    trigger: {
      ref: trigger,
      type: "button",
      "aria-expanded": open,
      "aria-controls": id,
      onClick: () => setOpen((now) => !now),
    } satisfies ComponentProps<"button">,
    panel: { ref: setPanel, id },
    panelElement: panel,
  };
}
