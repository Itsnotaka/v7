import type { MDXRemoteProps } from "next-mdx-remote/rsc";
import type { ComponentProps, ReactNode } from "react";

import { isValidElement } from "react";

import { CodeBlock } from "~/components/code-block";
import { slugify } from "~/lib/content";

function text(node: ReactNode) {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) {
    const parts: string[] = node.map(text);
    return parts.join("");
  }
  if (isValidElement<{ children?: ReactNode }>(node)) {
    const inner: string = text(node.props.children);
    return inner;
  }
  return "";
}

const italic = "[font-family:var(--font-inter-italic)] italic";

function Pre(props: ComponentProps<"pre">) {
  const child = props.children;
  if (!isValidElement<{ className?: string; children?: ReactNode }>(child)) {
    return <pre {...props} />;
  }
  const lang = /language-(\S+)/.exec(child.props.className ?? "")?.[1] ?? "";
  const code = typeof child.props.children === "string" ? child.props.children : "";

  return <CodeBlock code={code} lang={lang} className="my-2 min-[840px]:-mx-15" />;
}

function Heading(props: ComponentProps<"h2">) {
  return (
    <h2
      {...props}
      id={slugify(text(props.children))}
      className="mt-6 scroll-mt-24 text-xl/7 font-medium tracking-[-0.01em] first:mt-0"
    />
  );
}

/**
 * How a post's MDX prints on the sheet. The body column sets the type (Inter 17/28, 22px between
 * blocks); a blockquote is a pull quote that steps out of the 620px column to 780px where the sheet has room, centred at
 * 28/36 with 80px above it and 40px between quotes that follow one another. Italics use the
 * Inter italic that `interItalic` loads, so the page has to carry its `variable`. Fenced code is
 * highlighted by Pierre at build time; a `diff` block renders as a diff.
 */
export const postComponents = {
  h1: Heading,
  h2: Heading,
  h3: (props: ComponentProps<"h3">) => <h3 {...props} className="mt-2 font-semibold first:mt-0" />,
  a: (props: ComponentProps<"a">) => (
    <a
      {...props}
      className="underline decoration-journey-text/25 underline-offset-[3px] transition-colors hover:text-journey-blue hover:decoration-journey-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-journey-blue"
    />
  ),
  strong: (props: ComponentProps<"strong">) => <strong {...props} className="font-semibold" />,
  em: (props: ComponentProps<"em">) => <em {...props} className={italic} />,
  i: (props: ComponentProps<"i">) => <i {...props} className={italic} />,
  blockquote: (props: ComponentProps<"blockquote">) => (
    <blockquote
      {...props}
      className="mt-14.5 text-center text-[22px]/[30px] tracking-[-0.015em] text-balance min-[840px]:text-[28px]/9 min-[1040px]:-mx-20 [blockquote+&]:mt-4.5"
    />
  ),
  ul: (props: ComponentProps<"ul">) => (
    <ul {...props} className="flex list-disc flex-col gap-2 pl-5 marker:text-journey-text/40" />
  ),
  ol: (props: ComponentProps<"ol">) => (
    <ol
      {...props}
      className="flex list-decimal flex-col gap-2 pl-5 marker:text-journey-muted marker:tabular-nums"
    />
  ),
  li: (props: ComponentProps<"li">) => <li {...props} className="pl-1" />,
  code: (props: ComponentProps<"code">) =>
    props.className?.includes("language-") ? (
      <code {...props} />
    ) : (
      <code
        {...props}
        className="rounded-sm bg-journey-text/5 px-1 py-0.5 font-mono text-[0.85em]"
      />
    ),
  pre: Pre,
  hr: (props: ComponentProps<"hr">) => (
    <hr {...props} className="my-2 border-0 border-t border-journey-text/10" />
  ),
} satisfies MDXRemoteProps["components"];
