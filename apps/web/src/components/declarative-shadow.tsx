"use client";

import { useLayoutEffect, useRef } from "react";

/**
 * Prerendered markup that lives in a shadow root, such as a Pierre code block. The server sends it
 * as a declarative shadow root, which the HTML parser attaches on a full page load. After a client
 * navigation React writes it with innerHTML, which leaves the template inert, so this attaches the
 * root by hand. No highlighter or library code runs in the browser.
 */
export function DeclarativeShadow(props: { tag: string; html: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const host = ref.current?.firstElementChild;
    if (!(host instanceof HTMLElement) || host.shadowRoot) return;
    const template = host.querySelector(":scope > template");
    if (!(template instanceof HTMLTemplateElement)) return;
    host.attachShadow({ mode: "open" }).append(template.content);
    template.remove();
  }, []);

  return (
    <div
      ref={ref}
      className={props.className}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{
        __html: `<${props.tag}><template shadowrootmode="open">${props.html}</template></${props.tag}>`,
      }}
    />
  );
}
