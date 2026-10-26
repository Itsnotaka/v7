"use client";

import { useQuery } from "@tanstack/react-query";

import { FooterSignButton } from "~/components/footer-sign-button";
import { FooterSignaturePreview } from "~/components/footer-signature-preview";
import { FOOTER_SIGNATURE_HEIGHT, type FooterSignatureResponse } from "~/lib/footer-signature";

export const signaturesKey = ["footer-signatures"];

export async function fetchSignatures(): Promise<FooterSignatureResponse> {
  const res = await fetch("/api/footer-signatures");

  if (!res.ok) {
    throw new Error("Failed to fetch signatures");
  }

  return res.json();
}

/** Every guestbook view shares this query, so a new signature shows up everywhere at once. */
export function useSignatures(initial: FooterSignatureResponse) {
  return useQuery({
    initialData: initial,
    queryFn: fetchSignatures,
    queryKey: signaturesKey,
    staleTime: 60_000,
  }).data;
}

export function FooterSignatureList(props: { initial: FooterSignatureResponse }) {
  const data = useSignatures(props.initial);

  return (
    <>
      <FooterSignButton count={data.items.length} limit={data.limit} />

      {data.items.length > 0 ? (
        <div className="col-span-full flex flex-wrap items-end gap-x-8 gap-y-4">
          {data.items.map((item) => (
            <div key={item.id} className="group flex flex-col items-center gap-1">
              <div
                className="overflow-hidden"
                style={{ height: FOOTER_SIGNATURE_HEIGHT, aspectRatio: item.aspect }}
              >
                <FooterSignaturePreview svg={item.svg} scale={item.scale} x={item.x} y={item.y} />
              </div>
              <span className="text-xs text-muted-foreground">{item.name}</span>
            </div>
          ))}
        </div>
      ) : null}
    </>
  );
}
