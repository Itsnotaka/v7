import type { BaseCodeOptions } from "@pierre/diffs/ssr";

import { preloadFile, preloadPatchDiff } from "@pierre/diffs/ssr";
import { cacheLife } from "next/cache";

import { cn } from "~/lib/cn";

import { DeclarativeShadow } from "./declarative-shadow";

const options = {
  theme: "pierre-light",
  themeType: "light",
  overflow: "wrap",
} satisfies BaseCodeOptions;

export async function CodeBlock(props: { code: string; lang: string; className?: string }) {
  const html = await highlight(props.code, props.lang);

  return (
    <DeclarativeShadow
      tag="diffs-container"
      html={html}
      className={cn(
        "overflow-hidden bg-paper-sunk py-3 [--diffs-font-family:var(--font-mono)] [--diffs-font-size:var(--text-caption)] [--diffs-header-font-family:var(--font-sans)] [--diffs-line-height:calc(var(--text-caption)*var(--text-caption--line-height))] *:bg-transparent *:[--diffs-bg:var(--color-paper-sunk)]",
        props.className,
      )}
    />
  );
}

async function highlight(source: string, lang: string) {
  "use cache";
  cacheLife("max");

  const code = source.replace(/\n+$/, "");
  const result =
    lang === "diff"
      ? await preloadPatchDiff({
          patch: `${restoreBlankContext(code)}\n`,
          options: {
            ...options,
            diffStyle: "unified",
            disableFileHeader: true,
            hunkSeparators: "simple",
            diffIndicators: "classic",
          },
        })
      : await preloadFile({
          file: { name: `snippet.${lang || "txt"}`, contents: code },
          options: { ...options, disableFileHeader: true },
        });

  return result.prerenderedHTML;
}

const hunkHeader = /^@@ -\d+(?:,(\d+))? \+\d+(?:,(\d+))? @@/;

function restoreBlankContext(patch: string) {
  const out: string[] = [];
  let left = { old: 0, new: 0 };

  const pad = () => {
    while (left.old > 0 && left.new > 0) {
      out.push(" ");
      left = { old: left.old - 1, new: left.new - 1 };
    }
  };

  for (const raw of patch.split("\n")) {
    const header = hunkHeader.exec(raw);
    if (header || raw.startsWith("diff ") || (raw.startsWith("--- ") && left.old === 0)) {
      pad();
      left = header
        ? { old: Number(header[1] ?? 1), new: Number(header[2] ?? 1) }
        : { old: 0, new: 0 };
      out.push(raw);
      continue;
    }

    const line = raw === "" && (left.old > 0 || left.new > 0) ? " " : raw;
    if (line.startsWith("+")) left = { ...left, new: left.new - 1 };
    else if (line.startsWith("-")) left = { ...left, old: left.old - 1 };
    else if (line.startsWith(" ")) left = { old: left.old - 1, new: left.new - 1 };
    out.push(line);
  }
  pad();

  return out.join("\n");
}
