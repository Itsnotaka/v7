import type { CentralIconBaseProps } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/CentralIconBase";
import type { ComponentType, ReactNode } from "react";

import { GlassLayer } from "./liquid-glass/glass-layer";

export function Keyword(props: { icon: ComponentType<CentralIconBaseProps>; children: ReactNode }) {
  const Icon = props.icon;

  return (
    <span
      data-glass-host=""
      className="inline-flex items-center gap-[0.18em] rounded-full bg-stage/8 py-[0.07em] pr-[0.3em] pl-[0.22em] leading-none whitespace-nowrap text-stage"
    >
      <GlassLayer />
      <Icon
        ariaHidden
        mode="raw"
        size="1em"
        className="shrink-0 *:stroke-2 *:[vector-effect:non-scaling-stroke]"
      />
      <span className="self-baseline">{props.children}</span>
    </span>
  );
}
