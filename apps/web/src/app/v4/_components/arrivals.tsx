"use client";

import type { FooterSignatureResponse } from "~/lib/footer-signature";

import { formatDate } from "~/app/v3/_lib/format";
import { FooterSignButton } from "~/components/footer-sign-button";
import { useSignatures } from "~/components/footer-signature-list";
import { FooterSignaturePreview } from "~/components/footer-signature-preview";

import { pad } from "../_lib/deck";

/** Boarding-pass stubs, newest first. */
export function Arrivals({ initial }: { initial: FooterSignatureResponse }) {
  const { items, limit } = useSignatures(initial);

  return (
    <>
      <div className="grid gap-2 rounded-[3px] bg-v4-raise px-3 py-2.5 ring-1 ring-v4-line [&_button]:text-v4-lime [&_span]:text-v4-dim">
        <FooterSignButton count={items.length} limit={limit} />
      </div>

      {items.length ? (
        <ol className="flex flex-col gap-1.5">
          {items
            .map((item, index) => ({ item, seat: pad(index + 1, 3) }))
            .toReversed()
            .map(({ item, seat }) => (
              <li
                key={item.id}
                className="flex items-stretch rounded-[3px] bg-v4-paper text-v4-ink shadow-[0_1px_0_var(--v4-paper-edge)]"
              >
                <span className="flex w-16 shrink-0 flex-col justify-between border-r border-dashed border-v4-ink/30 px-2 py-2 font-v4-mono">
                  <span className="text-[10px] tracking-[0.1em] text-v4-ink-dim">SEAT</span>
                  <span className="text-sm font-bold">{seat}</span>
                </span>
                <span className="flex min-w-0 flex-1 items-center gap-3 px-3 py-2">
                  <span
                    className="block h-10 max-w-[55%] shrink-0 overflow-hidden [&_.text-foreground]:text-v4-ink"
                    style={{ aspectRatio: item.aspect }}
                  >
                    <FooterSignaturePreview svg={item.svg} scale={item.scale} x={item.x} y={item.y} />
                  </span>
                  <span className="ml-auto flex min-w-0 flex-col items-end font-v4-mono text-[10px] tracking-[0.06em] uppercase">
                    <span className="max-w-full truncate font-bold">{item.name}</span>
                    <span className="text-v4-ink-dim">
                      {formatDate(new Date(item.createdAt).toISOString())}
                    </span>
                  </span>
                </span>
              </li>
            ))}
        </ol>
      ) : (
        <p className="px-1 text-base text-v4-dim">No arrivals yet. The first seat is yours.</p>
      )}
    </>
  );
}
