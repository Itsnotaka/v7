"use client";

import { useQuery } from "@tanstack/react-query";

import type { Now } from "~/lib/now";

import { NowPlaying } from "~/features/home/desk/player";

async function fetchNow(): Promise<Now> {
  const res = await fetch("/api/now", { cache: "no-store" });

  if (!res.ok) throw new Error(`GET /api/now failed with ${res.status}`);

  return res.json();
}

/** The page is prerendered, so playback and the visitor's city load in the browser. */
export function LiveNow() {
  const { data } = useQuery({ queryKey: ["now"], queryFn: fetchNow });

  return <NowPlaying listening={data?.listening ?? null} visit={data?.visit ?? null} />;
}
