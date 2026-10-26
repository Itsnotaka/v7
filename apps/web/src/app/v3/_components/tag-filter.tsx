"use client";

import {
  IconCheckmark1Small,
  IconDotGrid1x3Horizontal,
} from "@central-icons-react/round-outlined-radius-2-stroke-1.5";
import { Popover } from "@v7/ui/components";

export function TagFilter({
  tags,
  selected,
  onChange,
}: {
  tags: string[];
  selected: string[];
  onChange: (next: string[]) => void;
}) {
  const toggle = (tag: string) =>
    onChange(selected.includes(tag) ? selected.filter((item) => item !== tag) : [...selected, tag]);

  return (
    <Popover.Root>
      <Popover.Trigger
        aria-label="Filter by tag"
        className="relative grid size-9 shrink-0 place-items-center rounded-full text-v3-muted ring-1 ring-v3-line transition-colors outline-none hover:bg-v3-fill hover:text-v3-fg focus-visible:ring-2 focus-visible:ring-ui-accent data-popup-open:bg-v3-fill data-popup-open:text-v3-fg"
      >
        <IconDotGrid1x3Horizontal size={18} />
        {selected.length ? (
          <span className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-ui-accent ring-2 ring-v3-canvas" />
        ) : null}
      </Popover.Trigger>
      <Popover.Popup align="end" className="w-56">
        <Popover.Title className="px-2 pb-2 text-ui-caption text-ui-muted">Filter by tag</Popover.Title>
        <ul className="flex flex-col">
          {tags.map((tag) => {
            const checked = selected.includes(tag);

            return (
              <li key={tag}>
                <button
                  type="button"
                  aria-pressed={checked}
                  onClick={() => toggle(tag)}
                  className="flex w-full items-center justify-between gap-2 rounded-ui-control px-2 py-1.5 text-left capitalize hover:bg-ui-state-hover"
                >
                  {tag}
                  {checked ? <IconCheckmark1Small size={16} /> : null}
                </button>
              </li>
            );
          })}
        </ul>
        {selected.length ? (
          <button
            type="button"
            onClick={() => onChange([])}
            className="mt-1 w-full rounded-ui-control px-2 py-1.5 text-left text-ui-muted hover:bg-ui-state-hover"
          >
            Clear filter
          </button>
        ) : null}
      </Popover.Popup>
    </Popover.Root>
  );
}
