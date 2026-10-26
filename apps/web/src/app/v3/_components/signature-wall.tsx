"use client";

import type { FooterSignatureResponse } from "~/lib/footer-signature";

import { FooterSignButton } from "~/components/footer-sign-button";
import { useSignatures } from "~/components/footer-signature-list";
import { FooterSignaturePreview } from "~/components/footer-signature-preview";

import { formatDate } from "../_lib/format";

export function SignatureWall({ initial }: { initial: FooterSignatureResponse }) {
  const { items, limit } = useSignatures(initial);

  return (
    <>
      <div className="grid gap-3 rounded-3xl bg-v3-surface px-5 py-4 ring-1 ring-v3-line">
        <FooterSignButton count={items.length} limit={limit} />
      </div>

      {items.length ? (
        <ul className="grid grid-cols-2 gap-3">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex flex-col items-center gap-3 rounded-2xl bg-v3-surface px-4 pt-6 pb-4 ring-1 ring-v3-line"
            >
              <span
                className="block h-12 max-w-full overflow-hidden"
                style={{ aspectRatio: item.aspect }}
              >
                <FooterSignaturePreview svg={item.svg} scale={item.scale} x={item.x} y={item.y} />
              </span>
              <span className="flex w-full flex-col items-center font-hand text-lg/5">
                <span className="w-full truncate text-center text-v3-fg">{item.name}</span>
                <span className="text-base text-v3-muted">
                  {formatDate(new Date(item.createdAt).toISOString())}
                </span>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-lg text-v3-muted">No signatures yet. Be the first.</p>
      )}
    </>
  );
}
