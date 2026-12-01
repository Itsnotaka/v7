"use client";

import type { DialConfig } from "dialkit";

import { useDialKit } from "dialkit";
import { useEffect, useRef } from "react";

import { mountStage, type ReelPhoto, type StageSettings } from "./stage";

const config = {
  reel: {
    speed: [140, 0, 600, 1],
    gap: [0, 0, 240, 1],
    paused: false,
  },
  split: {
    position: [0.5, 0.1, 0.9, 0.01],
    spread: [0.4, 0.05, 1, 0.01],
    guide: true,
  },
  shatter: {
    amount: [1, 0, 1, 0.01],
    strip: [16, 4, 64, 1],
    erase: [1, 0, 1, 0.01],
    heat: [0.8, 0, 1, 0.01],
    crunch: [0.7, 0, 1, 0.01],
    flicker: [1, 0, 3, 0.01],
    grain: [0.05, 0, 0.2, 0.005],
  },
  overlay: {
    labels: true,
    links: true,
    code: true,
    density: [1, 0, 3, 0.05],
  },
} satisfies DialConfig;

export function Shatter(props: { photos: ReelPhoto[] }) {
  const values = useDialKit("Shatter", config, { id: "shatter", persist: true });
  const host = useRef<HTMLDivElement>(null);
  const settings = useRef<StageSettings | null>(null);

  useEffect(() => {
    settings.current = {
      speed: values.reel.speed,
      gap: values.reel.gap,
      paused: values.reel.paused,
      split: values.split.position,
      spread: values.split.spread,
      guide: values.split.guide,
      ...values.shatter,
      ...values.overlay,
    };
  }, [values]);

  useEffect(() => {
    const root = host.current;
    if (!root || !settings.current) return;
    const read = () => settings.current as StageSettings;
    return mountStage(root, props.photos, read);
  }, [props.photos]);

  return (
    <div
      ref={host}
      className="fixed inset-0 cursor-grab touch-none overflow-hidden bg-black select-none active:cursor-grabbing"
    />
  );
}
