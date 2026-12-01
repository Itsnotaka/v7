"use client";

export function DeclarativeShadow(props: { tag: string; html: string; className?: string }) {
  return (
    <div
      ref={attachShadow}
      className={props.className}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{
        __html: `<${props.tag}><template shadowrootmode="open">${props.html}</template></${props.tag}>`,
      }}
    />
  );
}

function attachShadow(node: HTMLDivElement | null) {
  const host = node?.firstElementChild;
  if (!(host instanceof HTMLElement) || host.shadowRoot) return;
  const template = host.querySelector(":scope > template");
  if (!(template instanceof HTMLTemplateElement)) return;
  host.attachShadow({ mode: "open" }).append(template.content);
  template.remove();
}
