"use client";

import { Dialog } from "@base-ui/react/dialog";

const deckKeys = [
  ["H  ←", "Previous bay"],
  ["L  →", "Next bay"],
  ["J  ↓", "Next strip"],
  ["K  ↑", "Previous strip"],
  ["Enter", "Open strip"],
  ["C", "Collapse or expand bay"],
  ["D", "Toggle density"],
  ["?", "Show this sheet"],
];

const panelKeys = [
  ["J  →", "Next in bay"],
  ["K  ←", "Previous in bay"],
  ["Esc", "Close panel"],
];

function KeyList({ label, keys }: { label: string; keys: string[][] }) {
  return (
    <section>
      <h3 className="font-v4-mono text-[10px] tracking-[0.14em] text-v4-faint uppercase">{label}</h3>
      <dl className="mt-2 flex flex-col">
        {keys.map(([key, action]) => (
          <div
            key={action}
            className="flex items-center justify-between gap-4 border-b border-v4-line py-2 last:border-b-0"
          >
            <dt className="text-base text-v4-dim">{action}</dt>
            <dd>
              <kbd className="rounded-[3px] bg-v4-paper px-1.5 py-0.5 font-v4-mono text-xs font-bold whitespace-pre text-v4-ink shadow-[0_2px_0_var(--v4-paper-edge)]">
                {key}
              </kbd>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function Shortcuts({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={(next) => onOpenChange(next)}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-[oklch(0.1_0.03_294/0.55)] transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 w-[min(24rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-md bg-v4-rack p-5 font-v4-display text-v4-text shadow-2xl ring-1 ring-v4-line outline-none transition-[opacity,scale] duration-200 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0">
          <Dialog.Title className="text-xl font-semibold v4-casual">Keyboard</Dialog.Title>
          <Dialog.Description className="mt-1 text-base text-v4-dim">
            The deck is built to be flown without a mouse.
          </Dialog.Description>
          <div className="mt-5 flex flex-col gap-5">
            <KeyList label="Deck" keys={deckKeys} />
            <KeyList label="Panel" keys={panelKeys} />
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
