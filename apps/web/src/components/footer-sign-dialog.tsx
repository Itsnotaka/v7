"use client";

import { Button } from "@nyte-ai/ui/button";
import { Dialog } from "@nyte-ai/ui/dialog";
import { Input } from "@nyte-ai/ui/input";
import { useForm } from "@tanstack/react-form";
import { useId, useRef, useState } from "react";

import { FooterSignCanvas, type FooterSignCanvasHandle } from "~/components/footer-sign-canvas";
import {
  FOOTER_SIGNATURE_NAME_LIMIT,
  type FooterSignatureInput,
  type FooterSignatureMark,
} from "~/lib/footer-signature";

function SignDialogContent(props: {
  error: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (value: FooterSignatureInput) => void;
  saving: boolean;
}) {
  const canvas = useRef<FooterSignCanvasHandle>(null);
  const nameId = useId();

  const form = useForm({
    defaultValues: {
      name: "",
      mark: null as FooterSignatureMark | null,
    },
    onSubmit: ({ value }) => {
      if (!value.mark) return;
      props.onSubmit({
        name: value.name.trim(),
        svg: value.mark.svg,
      });
    },
  });

  const clear = () => {
    canvas.current?.clear();
    form.setFieldValue("mark", null);
  };

  return (
    <Dialog.Root open={props.open} onOpenChange={(value) => props.onOpenChange(value)}>
      <Dialog.Popup className="w-[min(32rem,calc(100%-2rem))]">
        <Dialog.Title>Sign the footer</Dialog.Title>
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            void form.handleSubmit();
          }}
        >
          <div className="grid gap-3">
            <form.Field
              name="name"
              validators={{
                onSubmit: ({ value }) => {
                  if (!value.trim()) return "Name is required";
                  if (value.trim().length > FOOTER_SIGNATURE_NAME_LIMIT)
                    return `Name must be ${FOOTER_SIGNATURE_NAME_LIMIT} characters or less`;
                  return undefined;
                },
              }}
            >
              {(field) => {
                const error = field.state.meta.errors[0];

                return (
                  <div className="grid gap-2">
                    <label htmlFor={nameId} className="text-base font-medium text-foreground">
                      Name
                    </label>
                    <Input
                      id={nameId}
                      maxLength={FOOTER_SIGNATURE_NAME_LIMIT}
                      placeholder="Your name"
                      value={field.state.value}
                      aria-invalid={error ? true : undefined}
                      aria-describedby={error ? `${nameId}-error` : undefined}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                    />
                    {error ? (
                      <p id={`${nameId}-error`} className="text-sm text-destructive">
                        {String(error)}
                      </p>
                    ) : null}
                  </div>
                );
              }}
            </form.Field>

            <form.Field
              name="mark"
              validators={{
                onSubmit: ({ value }) => (value ? undefined : "Draw your signature"),
              }}
            >
              {(field) => (
                <div className="grid gap-1">
                  <FooterSignCanvas ref={canvas} onChange={field.handleChange} />
                  {field.state.meta.errors.length > 0 ? (
                    <p className="text-sm text-destructive">{String(field.state.meta.errors[0])}</p>
                  ) : null}
                </div>
              )}
            </form.Field>

            {props.error ? <p className="text-sm text-destructive">{props.error}</p> : null}
          </div>

          <Dialog.Footer>
            <Dialog.Close
              disabled={props.saving}
              render={
                <Button size="sm" variant="ghost">
                  Cancel
                </Button>
              }
            />
            <Button size="sm" variant="outline" disabled={props.saving} onClick={clear}>
              Clear
            </Button>
            <Button size="sm" type="submit" variant="solid" tone="primary" loading={props.saving}>
              Save
            </Button>
          </Dialog.Footer>
        </form>
      </Dialog.Popup>
    </Dialog.Root>
  );
}

export function FooterSignDialog(props: {
  error: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (value: FooterSignatureInput) => void;
  saving: boolean;
}) {
  const [resetKey, setResetKey] = useState(0);

  const onOpenChange = (open: boolean) => {
    props.onOpenChange(open);
    if (!open) {
      setResetKey((k) => k + 1);
    }
  };

  return <SignDialogContent key={resetKey} {...props} onOpenChange={onOpenChange} />;
}
