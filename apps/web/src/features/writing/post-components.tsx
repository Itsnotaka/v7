import type { MDXRemoteProps } from "next-mdx-remote/rsc";
import type { ComponentProps, ReactNode } from "react";

import { isValidElement } from "react";

import { CodeBlock } from "./code-block";

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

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

function Pre(props: ComponentProps<"pre">) {
  const child = props.children;
  if (!isValidElement<{ className?: string; children?: ReactNode }>(child)) {
    return <pre {...props} />;
  }
  const lang = /language-(\S+)/.exec(child.props.className ?? "")?.[1] ?? "";
  const code = typeof child.props.children === "string" ? child.props.children : "";

  return <CodeBlock code={code} lang={lang} className="my-2 wide:-mx-15" />;
}

function Heading(props: ComponentProps<"h2">) {
  return (
    <h2
      {...props}
      id={slugify(text(props.children))}
      className="mt-6 scroll-mt-24 text-heading font-medium text-balance first:mt-0"
    />
  );
}

export const postComponents = {
  h1: Heading,
  h2: Heading,
  h3: (props: ComponentProps<"h3">) => <h3 {...props} className="mt-2 font-semibold first:mt-0" />,
  a: (props: ComponentProps<"a">) => (
    <a
      {...props}
      className="underline decoration-type/25 underline-offset-3 focus-ring-2 outline-stage transition-colors hover:text-stage hover:decoration-stage"
    />
  ),
  strong: (props: ComponentProps<"strong">) => <strong {...props} className="font-semibold" />,
  em: (props: ComponentProps<"em">) => <em {...props} className="font-italic italic" />,
  i: (props: ComponentProps<"i">) => <i {...props} className="font-italic italic" />,
  blockquote: (props: ComponentProps<"blockquote">) => (
    <blockquote
      {...props}
      className="mt-14.5 text-center text-heading text-balance min-[1040px]:-mx-20 wide:text-section [blockquote+&]:mt-4.5"
    />
  ),
  ul: (props: ComponentProps<"ul">) => (
    <ul {...props} className="flex list-disc flex-col gap-2 pl-5 marker:text-type/40" />
  ),
  ol: (props: ComponentProps<"ol">) => (
    <ol
      {...props}
      className="flex list-decimal flex-col gap-2 pl-5 marker:text-type-muted marker:tabular-nums"
    />
  ),
  li: (props: ComponentProps<"li">) => <li {...props} className="pl-1" />,
  code: (props: ComponentProps<"code">) =>
    props.className?.includes("language-") ? (
      <code {...props} />
    ) : (
      <code {...props} className="rounded-sm bg-type/5 px-1 py-0.5 text-code" />
    ),
  pre: Pre,
  hr: (props: ComponentProps<"hr">) => (
    <hr {...props} className="my-2 border-0 border-t border-rule" />
  ),
} satisfies MDXRemoteProps["components"];
