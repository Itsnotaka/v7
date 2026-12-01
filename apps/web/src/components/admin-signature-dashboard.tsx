"use client";

import { IconSubscriptionTick1 } from "@central-icons-react/round-outlined-radius-2-stroke-1.5";
import { Button } from "@nyte-ai/ui/button";
import { Input } from "@nyte-ai/ui/input";
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
} from "@nyte-ai/ui/number-field";
import { Slider } from "@nyte-ai/ui/slider";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { fetchSignatures, signaturesKey } from "~/components/footer-signature-list";
import { FooterSignaturePreview } from "~/components/footer-signature-preview";
import {
  FOOTER_SIGNATURE_HEIGHT,
  FOOTER_SIGNATURE_NAME_LIMIT,
  FOOTER_SIGNATURE_OFFSET_DEFAULT,
  FOOTER_SIGNATURE_OFFSET_MAX,
  FOOTER_SIGNATURE_OFFSET_MIN,
  FOOTER_SIGNATURE_SCALE_DEFAULT,
  FOOTER_SIGNATURE_SCALE_MAX,
  FOOTER_SIGNATURE_SCALE_MIN,
  footerSignatureSrc,
  type FooterSignature,
  type FooterSignatureResponse,
  type FooterSignatureUpdateInput,
  unwrap,
} from "~/lib/footer-signature";
import {
  deleteSignature,
  reorderSignatures,
  setSignatureLimit,
  updateSignature,
} from "~/lib/footer-signature-actions";

function formatDate(ts: number) {
  return new Date(ts).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function replaceItem(old: FooterSignatureResponse | undefined, item: FooterSignature) {
  if (!old) return undefined;
  return {
    ...old,
    items: old.items.map((row) => (row.id === item.id ? item : row)),
  } satisfies FooterSignatureResponse;
}

function removeItem(old: FooterSignatureResponse | undefined, id: string) {
  if (!old) return undefined;
  return {
    ...old,
    items: old.items.filter((row) => row.id !== id),
  } satisfies FooterSignatureResponse;
}

function LimitControl(props: { limit: number }) {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<number | null>(props.limit);

  const mutation = useMutation({
    mutationFn: async (value: number) => unwrap(await setSignatureLimit(value)),
    onSuccess: (limit) => {
      queryClient.setQueryData<FooterSignatureResponse>(signaturesKey, (old) =>
        old ? { ...old, limit } : undefined,
      );
      void queryClient.invalidateQueries({ queryKey: signaturesKey });
    },
  });

  const valid = draft !== null && Number.isInteger(draft) && draft > 0;
  const changed = valid && draft !== props.limit;

  return (
    <div className="flex items-center gap-3">
      <label htmlFor="sig-limit" className="text-sm font-medium">
        Limit
      </label>
      <NumberField
        id="sig-limit"
        min={1}
        value={draft}
        onValueChange={(value: number | null) => setDraft(value)}
      >
        <NumberFieldGroup>
          <NumberFieldDecrement />
          <NumberFieldInput />
          <NumberFieldIncrement />
        </NumberFieldGroup>
      </NumberField>
      <Button
        size="sm"
        variant="solid"
        tone="primary"
        disabled={!changed || mutation.isPending}
        onClick={() => {
          if (changed && draft !== null) mutation.mutate(draft);
        }}
      >
        {mutation.isPending ? "Saving..." : "Save"}
      </Button>
      {mutation.isError ? (
        <span className="text-sm text-red-500">{mutation.error.message}</span>
      ) : null}
    </div>
  );
}

function move<T>(arr: T[], from: number, to: number) {
  const next = [...arr];
  const [item] = next.splice(from, 1);
  if (item !== undefined) next.splice(to, 0, item);
  return next;
}

function ReorderPanel(props: { items: FooterSignature[] }) {
  const queryClient = useQueryClient();
  const [order, setOrder] = useState<FooterSignature[] | null>(null);
  const active = order !== null;
  const display = order ?? props.items;

  const mutation = useMutation({
    mutationFn: async (ids: string[]) => unwrap(await reorderSignatures(ids)),
    onSuccess: () => {
      setOrder(null);
      void queryClient.invalidateQueries({ queryKey: signaturesKey });
    },
  });

  const dirty = active && display.some((item, i) => item.id !== props.items[i]?.id);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Order</h2>
        <div className="flex gap-2">
          {active ? (
            <>
              <Button size="sm" variant="ghost" onClick={() => setOrder(null)}>
                Cancel
              </Button>
              <Button
                size="sm"
                variant="solid"
                tone="primary"
                disabled={!dirty || mutation.isPending}
                onClick={() => {
                  if (dirty) mutation.mutate(display.map((s) => s.id));
                }}
              >
                {mutation.isPending ? "Saving..." : "Save order"}
              </Button>
            </>
          ) : (
            <Button size="sm" variant="outline" onClick={() => setOrder([...props.items])}>
              Reorder
            </Button>
          )}
        </div>
      </div>

      {mutation.isError ? <p className="text-sm text-red-500">{mutation.error.message}</p> : null}

      {active ? (
        <ol className="space-y-1">
          {display.map((item, i) => (
            <li
              key={item.id}
              className="flex items-center gap-2 rounded-md border bg-card px-3 py-2 text-sm"
            >
              <span className="w-6 text-right text-muted-foreground">{i + 1}</span>
              <span className="flex-1 truncate">{item.name}</span>
              <Button
                size="xs"
                iconOnly
                icon="arrow-up"
                aria-label="Move up"
                disabled={i === 0}
                onClick={() => setOrder(move(display, i, i - 1))}
              />
              <Button
                size="xs"
                iconOnly
                icon="arrow-down"
                aria-label="Move down"
                disabled={i === display.length - 1}
                onClick={() => setOrder(move(display, i, i + 1))}
              />
            </li>
          ))}
        </ol>
      ) : null}
    </div>
  );
}

function Range(props: {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  valueLabel: string;
  onChange: (value: number) => void;
}) {
  return (
    <Slider.Root
      min={props.min}
      max={props.max}
      step={props.step}
      value={props.value}
      onValueChange={(value) => props.onChange(value)}
    >
      <div className="mb-1.5 flex items-center justify-between gap-3">
        <Slider.Label>{props.label}</Slider.Label>
        <Slider.Value>{() => props.valueLabel}</Slider.Value>
      </div>
      <Slider.Control>
        <Slider.Track>
          <Slider.Indicator />
          <Slider.Thumb getAriaValueText={() => props.valueLabel} />
        </Slider.Track>
      </Slider.Control>
    </Slider.Root>
  );
}

function SignatureCard(props: { signature: FooterSignature }) {
  const queryClient = useQueryClient();
  const [name, setName] = useState(props.signature.name);
  const [scale, setScale] = useState(props.signature.scale);
  const [tick, setTick] = useState(0);
  const [x, setX] = useState(props.signature.x);
  const [y, setY] = useState(props.signature.y);

  const nextName = name.trim();
  const title = nextName || props.signature.name;
  const nameValid = nextName.length > 0 && nextName.length <= FOOTER_SIGNATURE_NAME_LIMIT;
  const dirty =
    nextName !== props.signature.name ||
    scale !== props.signature.scale ||
    x !== props.signature.x ||
    y !== props.signature.y;

  const apply = useMutation({
    mutationFn: async (value: FooterSignatureUpdateInput) =>
      unwrap(await updateSignature(props.signature.id, value)),
    onSuccess: (item) => {
      queryClient.setQueryData<FooterSignatureResponse>(signaturesKey, (old) =>
        replaceItem(old, item),
      );
    },
  });

  const verify = useMutation({
    mutationFn: async (value: boolean) =>
      unwrap(await updateSignature(props.signature.id, { verified: value })),
    onSuccess: (item) => {
      queryClient.setQueryData<FooterSignatureResponse>(signaturesKey, (old) =>
        replaceItem(old, item),
      );
    },
  });

  const remove = useMutation({
    mutationFn: async () => unwrap(await deleteSignature(props.signature.id)),
    onSuccess: () => {
      queryClient.setQueryData<FooterSignatureResponse>(signaturesKey, (old) =>
        removeItem(old, props.signature.id),
      );
      void queryClient.invalidateQueries({ queryKey: signaturesKey });
    },
  });

  const busy = apply.isPending || verify.isPending || remove.isPending;
  const error = apply.error?.message || verify.error?.message || remove.error?.message;
  const state = dirty ? "Draft" : props.signature.verified ? "Verified" : "Unverified";

  return (
    <div className="grid gap-4 rounded-lg border bg-card p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          {props.signature.verified ? (
            <IconSubscriptionTick1 className="h-4 w-4 flex-shrink-0 text-blue-500" />
          ) : null}
          <span className="truncate text-sm font-medium">{title}</span>
        </div>
        <span className={`text-xs ${dirty ? "text-amber-600" : "text-muted-foreground"}`}>
          {state}
        </span>
      </div>

      <label className="grid gap-1.5">
        <span className="text-xs text-muted-foreground">Author</span>
        <Input value={name} onChange={(e) => setName(e.target.value)} disabled={busy} />
      </label>

      <div className="grid gap-3">
        <div className="grid gap-1.5">
          <span className="text-xs text-muted-foreground">Footer preview</span>
          <div className="rounded-md border bg-background px-3 py-2">
            <div
              className="mx-auto overflow-hidden"
              style={{ height: FOOTER_SIGNATURE_HEIGHT, aspectRatio: props.signature.aspect }}
            >
              <FooterSignaturePreview
                src={footerSignatureSrc(props.signature.id)}
                scale={scale}
                x={x}
                y={y}
                animate={tick}
              />
            </div>
          </div>
        </div>

        <div className="grid gap-1.5">
          <span className="text-xs text-muted-foreground">Editor preview</span>
          <div className="rounded-md border bg-muted/20 px-4 py-4">
            <div
              className="mx-auto overflow-hidden"
              style={{ height: FOOTER_SIGNATURE_HEIGHT * 4, aspectRatio: props.signature.aspect }}
            >
              <FooterSignaturePreview
                src={footerSignatureSrc(props.signature.id)}
                scale={scale}
                x={x}
                y={y}
                animate={tick}
              />
            </div>
          </div>
        </div>

        <div className="grid gap-3">
          <Range
            label="Size"
            min={FOOTER_SIGNATURE_SCALE_MIN}
            max={FOOTER_SIGNATURE_SCALE_MAX}
            step={0.05}
            value={scale}
            valueLabel={`${scale.toFixed(2)}x`}
            onChange={setScale}
          />
          <Range
            label="Horizontal"
            min={FOOTER_SIGNATURE_OFFSET_MIN}
            max={FOOTER_SIGNATURE_OFFSET_MAX}
            step={1}
            value={x}
            valueLabel={`${x}%`}
            onChange={setX}
          />
          <Range
            label="Vertical"
            min={FOOTER_SIGNATURE_OFFSET_MIN}
            max={FOOTER_SIGNATURE_OFFSET_MAX}
            step={1}
            value={y}
            valueLabel={`${y}%`}
            onChange={setY}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setTick((value) => value + 1)}
          >
            Play
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              setScale(FOOTER_SIGNATURE_SCALE_DEFAULT);
              setX(FOOTER_SIGNATURE_OFFSET_DEFAULT);
              setY(FOOTER_SIGNATURE_OFFSET_DEFAULT);
            }}
            disabled={busy}
          >
            Reset view
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              setName(props.signature.name);
              setScale(props.signature.scale);
              setX(props.signature.x);
              setY(props.signature.y);
            }}
            disabled={!dirty || busy}
          >
            Revert draft
          </Button>
        </div>
      </div>

      <div className="space-y-1 text-xs text-muted-foreground">
        <p>Created: {formatDate(props.signature.createdAt)}</p>
        <p>
          Saved view: {props.signature.scale.toFixed(2)}x, {props.signature.x}% /{" "}
          {props.signature.y}%
        </p>
        <p className="truncate font-mono text-[10px]">ID: {props.signature.id}</p>
      </div>

      <div className="flex flex-wrap gap-2 pt-1">
        <Button
          type="button"
          size="sm"
          variant="solid"
          tone="primary"
          onClick={() => apply.mutate({ name: nextName, scale, x, y })}
          disabled={!dirty || !nameValid || busy}
          className="flex-1"
        >
          {apply.isPending ? "Applying..." : "Apply changes"}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => verify.mutate(!props.signature.verified)}
          disabled={busy}
        >
          {verify.isPending ? "Saving..." : props.signature.verified ? "Unverify" : "Verify"}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          tone="danger"
          onClick={() => {
            if (confirm(`Delete signature from "${props.signature.name}"?`)) {
              remove.mutate();
            }
          }}
          disabled={busy}
        >
          {remove.isPending ? "Deleting..." : "Delete"}
        </Button>
      </div>

      {!nameValid ? (
        <p className="text-sm text-red-500">
          Author name must be between 1 and {FOOTER_SIGNATURE_NAME_LIMIT} characters.
        </p>
      ) : null}

      {error ? <p className="text-sm text-red-500">{error}</p> : null}
    </div>
  );
}

export function AdminSignatureDashboard() {
  const { data, isLoading, error } = useQuery({
    queryFn: fetchSignatures,
    queryKey: signaturesKey,
    staleTime: 30_000,
  });

  const items = data?.items ?? [];
  const limit = data?.limit ?? 0;

  if (isLoading) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold">Signatures</h1>
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold">Signatures</h1>
        <p className="text-red-500">Error loading signatures: {error.message}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Signatures</h1>
        <span className="text-sm text-muted-foreground">
          {items.length}/{limit}
        </span>
      </div>

      {limit > 0 ? <LimitControl key={limit} limit={limit} /> : null}

      {items.length > 1 ? <ReorderPanel items={items} /> : null}

      {items.length === 0 ? (
        <p className="text-muted-foreground">No signatures found.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((signature) => (
            <SignatureCard
              key={`${signature.id}:${signature.name}:${signature.scale}:${signature.x}:${signature.y}:${signature.verified}`}
              signature={signature}
            />
          ))}
        </div>
      )}
    </div>
  );
}
