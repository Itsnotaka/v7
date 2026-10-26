"use client";

import { IconSignature } from "@central-icons-react/round-outlined-radius-2-stroke-1.5";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { cn } from "cn";
import { useState } from "react";

import { FooterSignDialog } from "~/components/footer-sign-dialog";
import { signaturesKey } from "~/components/footer-signature-list";
import { Text } from "~/components/ui";
import {
  unwrap,
  type FooterSignatureInput,
  type FooterSignatureResponse,
} from "~/lib/footer-signature";
import { signFooter } from "~/lib/footer-signature-actions";

export function FooterSignButton(props: { count: number; limit: number }) {
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const save = useMutation({
    mutationFn: async (input: FooterSignatureInput) => unwrap(await signFooter(input)),
    onError: (value) => {
      setError(value.message);
    },
    onSuccess: (record) => {
      setError(null);
      setOpen(false);
      queryClient.setQueryData<FooterSignatureResponse>(signaturesKey, (old) =>
        old ? { ...old, items: [...old.items, record] } : { items: [record], limit: props.limit },
      );
      void queryClient.invalidateQueries({ queryKey: signaturesKey });
    },
  });

  return (
    <>
      <div className="col-span-full flex items-center justify-between">
        <span className="font-serif text-xs/[1.5] tracking-wide text-muted-foreground/50 italic">
          {props.count} {props.count === 1 ? "person" : "people"} left their trails here
        </span>

        {props.count >= props.limit ? (
          <span
            className="flex items-center gap-1.5 font-serif text-xs/[1.5] tracking-wide text-muted-foreground/30 italic"
            title={`The guestbook has reached its limit of ${props.limit} signatures. Thank you to everyone who signed!`}
          >
            <IconSignature size={14} />
            <span>Guestbook full</span>
          </span>
        ) : (
          <button
            className={cn(
              "flex items-center gap-1.5 font-serif text-xs/[1.5] tracking-wide italic transition-colors",
              save.isPending
                ? "pointer-events-none text-muted-foreground/50"
                : "text-muted-foreground hover:text-foreground",
            )}
            disabled={save.isPending}
            onClick={() => {
              setError(null);
              setOpen(true);
            }}
            type="button"
          >
            <IconSignature size={14} />
            <span>Leave your trail</span>
          </button>
        )}
      </div>

      {error ? (
        <div className="col-span-full">
          <Text variant="error" size="sm">
            {error}
          </Text>
        </div>
      ) : null}

      <FooterSignDialog
        error={error}
        open={open}
        onOpenChange={(value) => {
          setOpen(value);

          if (value) return;

          setError(null);
        }}
        onSubmit={(value) => {
          setError(null);
          save.mutate(value);
        }}
        saving={save.isPending}
      />
    </>
  );
}
