import "server-only";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

export type IdeEntry = { name: string; path: string; children?: IdeEntry[] };

export type IdeFold = {
  to: number;
  head: string;
  inner: string;
  tail: string;
  link: string;
  icon?: string;
};

export type IdeRow = { line: number; text: string; fold?: IdeFold };

export type IdeExcerpt = { path: string; rows: IdeRow[] };

export type IdeProject = { tree: IdeEntry[]; hero: IdeExcerpt; next: string };

const src = join(process.cwd(), "src");

const roots = [
  "app/(site)/page.tsx",
  "app/(site)/layout.tsx",
  "components",
  "features/home",
  "features/stage/signature-wall.tsx",
  "lib/cn.ts",
  "lib/use-mount-effect.ts",
  "styles",
];

const hero = "features/home/grid-hero.tsx";

const shown = /\.(tsx?|css|mdx?)$/;

export function getSourceFiles() {
  return roots.flatMap((root) => walk(join(src, root)));
}

export function getSourceFile(path: string) {
  if (!getSourceFiles().includes(path)) return undefined;

  return readFileSync(join(src, path), "utf8");
}

export function getIdeProject(): IdeProject {
  const next = JSON.parse(
    readFileSync(join(process.cwd(), "node_modules/next/package.json"), "utf8"),
  );

  return {
    tree: treeOf(getSourceFiles()),
    hero: excerpt(hero),
    next: String(next.version),
  };
}

function walk(at: string): string[] {
  if (!statSync(at).isDirectory()) return shown.test(at) ? [relative(src, at)] : [];

  return readdirSync(at)
    .toSorted()
    .flatMap((name) => walk(join(at, name)));
}

function treeOf(files: readonly string[]) {
  const root: IdeEntry[] = [];
  for (const file of files) {
    let level = root;
    const parts = file.split("/");
    for (const [at, name] of parts.entries()) {
      const path = parts.slice(0, at + 1).join("/");
      let entry = level.find((item) => item.name === name);
      if (!entry) {
        entry = at === parts.length - 1 ? { name, path } : { name, path, children: [] };
        level.push(entry);
      }
      level = entry.children ?? [];
    }
  }

  return sortTree(root);
}

function sortTree(entries: IdeEntry[]): IdeEntry[] {
  return entries
    .map((entry) => (entry.children ? { ...entry, children: sortTree(entry.children) } : entry))
    .toSorted((a, b) => Number(!a.children) - Number(!b.children) || a.name.localeCompare(b.name));
}

function excerpt(path: string): IdeExcerpt {
  const lines = readFileSync(join(src, path), "utf8").split("\n");
  const start = lines.findIndex((line) => line.trimStart().startsWith("<h1"));
  const end = lines.findIndex((line, at) => at > start && line.trimStart().startsWith("</h1>"));
  if (start < 0 || end < 0) throw new Error(`No <h1> in ${path}`);
  const shown = lines.slice(start, end + 1);
  const indent = Math.min(
    ...shown.filter((line) => line.trim()).map((line) => line.length - line.trimStart().length),
  );
  const rows: IdeRow[] = [];
  for (let at = start; at <= end; at++) {
    const text = lines[at]?.slice(indent) ?? "";
    const fold = foldAt(lines, at, end);
    const lead = text.slice(0, text.length - text.trimStart().length);
    rows.push({ line: at + 1, text: fold ? lead + fold.head : text, fold });
    if (fold) at = fold.to - 1;
  }

  return { path, rows };
}

function foldAt(lines: readonly string[], at: number, end: number): IdeFold | undefined {
  const name = /^<([A-Z]\w*)\b/.exec(lines[at]?.trim() ?? "")?.[1];
  if (!name) return undefined;
  let opened = at;
  while (opened <= end && !/(^|[^/=])>$/.test(lines[opened]?.trim() ?? "")) opened++;
  const close = lines.findIndex(
    (line, index) => index > opened && line.trim().startsWith(`</${name}>`),
  );
  if (opened > end || close < 0 || close > end || close === opened + 1) return undefined;
  const children = lines.slice(opened + 1, close).map((line) => line.trim());
  if (children.some((child) => child.includes("<"))) return undefined;
  const head = lines
    .slice(at, opened + 1)
    .map((line) => line.trim())
    .join(" ")
    .replace(/\s+>$/, ">");
  const inner = children.join(" ");

  return {
    to: close + 1,
    head,
    inner,
    tail: lines[close]?.trim() ?? "",
    link: inner.toLowerCase().replaceAll(/\W+/g, "-"),
    icon: /icon=\{(\w+)\}/.exec(head)?.[1],
  };
}
