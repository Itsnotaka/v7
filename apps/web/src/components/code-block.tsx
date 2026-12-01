import type { BaseCodeOptions } from "@pierre/diffs/ssr";

import { preloadFile, preloadPatchDiff } from "@pierre/diffs/ssr";

import { cn } from "~/lib/cn";

import { DeclarativeShadow } from "./declarative-shadow";

const options = {
  theme: "pierre-light",
  themeType: "light",
  overflow: "wrap",
} satisfies BaseCodeOptions;

/**
 * A fenced code block, highlighted by Pierre's diffs on the server at build time. A `diff` block
 * is a unified patch and renders as a diff with its file name; any other language renders as a
 * plain file with no header. The browser gets finished markup and no highlighter.
 */
export async function CodeBlock(props: { code: string; lang: string; className?: string }) {
  const html = await highlight(props.code, props.lang);

  return (
    <DeclarativeShadow
      tag="diffs-container"
      html={html}
      className={cn(
        "overflow-hidden border border-black/10 py-2 [--diffs-font-family:var(--font-geist-mono)] [--diffs-font-size:13px] [--diffs-header-font-family:var(--font-inter)] [--diffs-light-bg:var(--color-journey-paper)] [--diffs-line-height:20px]",
        props.className,
      )}
    />
  );
}

async function highlight(source: string, lang: string) {
  "use cache";
  const code = source.replace(/\n+$/, "");
  const result =
    lang === "diff"
      ? await preloadPatchDiff({
          patch: `${code}\n`,
          options: { ...options, diffStyle: "unified" },
        })
      : await preloadFile({
          file: { name: `snippet.${lang || "txt"}`, contents: code },
          options: { ...options, disableFileHeader: true },
        });

  return result.prerenderedHTML;
}
