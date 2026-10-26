import type { ExperienceItem } from "@workspace/data/experiences";
import type { Route } from "next";

/** Detail pages a strip, panel, or standalone page can link to. */
export type DeckRoute = Route<`/v4/${"project" | "writing" | "photo"}/${string}`>;

export type BayId = "tower" | "projects" | "photos" | "writing" | "logbook" | "arrivals";

export type BayMeta = { id: BayId; index: string; title: string; note: string; tone: string };

export const bayMeta = {
  tower: {
    id: "tower",
    index: "00",
    title: "Tower",
    note: "Who's on the frequency, and how to get through.",
    tone: "bg-v4-olive",
  },
  projects: {
    id: "projects",
    index: "01",
    title: "Departures",
    note: "Work that left the ground: shipped products, and side projects that got close.",
    tone: "bg-v4-lime",
  },
  photos: {
    id: "photos",
    index: "02",
    title: "Exposures",
    note: "Frames worth keeping, from film and digital.",
    tone: "bg-v4-sage",
  },
  writing: {
    id: "writing",
    index: "03",
    title: "Transmissions",
    note: "Long-form notes, sent when they were ready.",
    tone: "bg-v4-violet",
  },
  logbook: {
    id: "logbook",
    index: "04",
    title: "Logbook",
    note: "Hours on record, and what they went into.",
    tone: "bg-v4-olive",
  },
  arrivals: {
    id: "arrivals",
    index: "05",
    title: "Arrivals",
    note: "You made it. Sign the book before you go.",
    tone: "bg-v4-paper",
  },
} satisfies Record<BayId, BayMeta>;

export const bays: BayMeta[] = Object.values(bayMeta);

export function pad(value: number, size = 2) {
  return String(value).padStart(size, "0");
}

/** Strip codes read like callsigns: consonant skeleton of the title plus its board order. */
export function projectCode(item: ExperienceItem): [string, string] {
  const letters = item.title.toUpperCase().replace(/[^A-Z]/g, "");
  const skeleton = letters.slice(0, 1) + letters.slice(1).replace(/[AEIOU]/g, "");

  return [skeleton.slice(0, 3), pad(item.order)];
}

export function writingCode(date: string): [string, string] {
  const [, month = "00", day = "00"] = date.split("-");

  return ["TX", `${month}${day}`];
}

export function photoCode(position: number): [string, string] {
  return ["EXP", pad(position, 3)];
}

export function readMinutes(content: string) {
  return Math.max(1, Math.round(content.split(/\s+/).filter(Boolean).length / 220));
}

/** Neighbors wrap around, so every item in a bay has a previous and a next. */
export function around<T>(list: T[], index: number) {
  const size = list.length;

  return { prev: list[(index - 1 + size) % size], next: list[(index + 1) % size] };
}
