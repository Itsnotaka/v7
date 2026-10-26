import type React from "react";

import { slugify } from "~/lib/content";

function getTextContent(node: React.ReactNode): string {
  if (typeof node === "string") return node;
  if (typeof node === "number") return String(node);
  if (!node) return "";
  if (Array.isArray(node)) return node.map(getTextContent).join("");
  if (typeof node === "object" && "props" in node) {
    const element = node as { props: { children?: React.ReactNode } };
    return getTextContent(element.props.children);
  }
  return "";
}

type Props = {
  children?: React.ReactNode;
  className?: string;
  href?: string;
  [key: string]: unknown;
};

export const components: Record<string, React.FC<Props>> = {
  h2: (props) => {
    const id = slugify(getTextContent(props.children));
    return (
      <h2
        id={id}
        className="mt-10 mb-4 flex items-center gap-3 font-sans text-base font-medium tracking-tight text-foreground first:mt-0"
      >
        {props.children}
        <span className="h-px flex-1 bg-border" />
      </h2>
    );
  },

  h3: (props) => (
    <h3 className="mt-8 mb-3 font-sans text-sm font-medium tracking-tight text-foreground first:mt-0">
      {props.children}
    </h3>
  ),

  p: (props) => (
    <p className="leading-reading text-sm tracking-normal text-foreground/80 [&+&]:mt-4">
      {props.children}
    </p>
  ),

  a: (props) => (
    <a
      href={props.href}
      className="text-foreground underline decoration-foreground/20 underline-offset-4 transition-colors hover:decoration-foreground/50"
      {...props}
    >
      {props.children}
    </a>
  ),

  strong: (props) => <strong className="font-medium text-foreground">{props.children}</strong>,

  em: (props) => <em className="italic">{props.children}</em>,

  blockquote: (props) => (
    <blockquote className="leading-reading my-4 border-l-2 border-border pl-4 text-sm text-foreground/60 italic">
      {props.children}
    </blockquote>
  ),

  ul: (props) => (
    <ul className="my-3 flex list-disc flex-col gap-1 pl-4 marker:text-foreground/25">
      {props.children}
    </ul>
  ),

  ol: (props) => (
    <ol className="my-3 flex list-decimal flex-col gap-1 pl-4 marker:text-foreground/25">
      {props.children}
    </ol>
  ),

  li: (props) => (
    <li className="leading-reading pl-1 text-sm tracking-normal text-foreground/80">
      {props.children}
    </li>
  ),

  code: (props) => {
    if (typeof props.className === "string" && props.className.includes("language-")) {
      return <code {...props} />;
    }
    return (
      <code className="rounded-md bg-foreground/[0.04] px-1.5 py-0.5 font-mono text-xs text-foreground/75">
        {props.children}
      </code>
    );
  },

  pre: (props) => (
    <pre className="leading-code my-4 overflow-x-auto rounded-lg border border-border bg-foreground/[0.03] p-4 font-mono text-xs break-words whitespace-pre-wrap">
      {props.children}
    </pre>
  ),

  hr: () => <hr className="my-8 border-t border-border" />,
};
