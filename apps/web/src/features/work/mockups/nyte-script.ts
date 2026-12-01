export const PROMPT = "Throttle the session row pushes, but keep renames instant.";

export type DiffLine = { kind: "context" | "add" | "hunk"; text: string };

export type Choice = {
  value: string;
  label: string;
  description: string;
  ms: number;
  pushes: number;
  bytes: string;
  step: string;
};

export const QUESTION = "How long should the feed wait between pushes?";

export const CHOICES: readonly Choice[] = [
  {
    value: "250",
    label: "250 ms",
    description: "About five pushes per tool turn",
    ms: 250,
    pushes: 5,
    bytes: "4.4 KB",
    step: "23.5 KB",
  },
  {
    value: "100",
    label: "100 ms",
    description: "Closer to live, about seven pushes",
    ms: 100,
    pushes: 7,
    bytes: "6.1 KB",
    step: "25.2 KB",
  },
];

export const DEFAULT_CHOICE = CHOICES[0] as Choice;

export function diffFor(choice: Choice): readonly DiffLine[] {
  return [
    { kind: "hunk", text: "@@ -1,5 +1,6 @@" },
    { kind: "context", text: 'import { Buffer } from "node:buffer";' },
    { kind: "add", text: 'import { setTimeout as sleep } from "node:timers/promises";' },
    { kind: "hunk", text: "@@ -164,6 +165,9 @@" },
    { kind: "context", text: "const PUSH_MS = 33;" },
    { kind: "add", text: "" },
    { kind: "add", text: "/** A list you scan needs no thirty frames a second. */" },
    { kind: "add", text: `const SESSIONS_PUSH_MS = ${String(choice.ms)};` },
    { kind: "hunk", text: "@@ -477,6 +481,7 @@" },
    { kind: "context", text: "  });" },
    { kind: "add", text: "  await sleep(SESSIONS_PUSH_MS, undefined, { ref: false });" },
  ];
}

export const BENCH_BEFORE = [
  "tool turn 300 ms   9 row pushes   7.9 KB of 27.0 KB",
  "rename             1 frame        979 B",
].join("\n");

export function benchAfter(choice: Choice): string {
  return [
    `tool turn 300 ms   ${String(choice.pushes)} row pushes   ${choice.bytes} of ${choice.step}`,
    "rename             1 frame        979 B",
  ].join("\n");
}

export const FIRST_REPLY =
  "A 300 ms tool turn pushes the whole row nine times, about 870 bytes each. Sleeping after each push keeps the first change instant and merges the rest.";

export function finalReply(choice: Choice, skipped: boolean): string {
  const lead = skipped ? `No answer, so I went with ${choice.label}. ` : "";

  return `${lead}The same tool turn now pushes the row ${choice.pushes === 5 ? "five" : "seven"} times, ${choice.bytes} instead of 7.9 KB, and a rename is still one frame of 979 bytes.`;
}

export const FOLLOW_UP_REPLY =
  "This mockup stops here. In Nyte the host would pick this up and keep the turn going, with or without a window open.";
