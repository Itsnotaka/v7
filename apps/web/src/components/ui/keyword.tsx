import type { CentralIconBaseProps } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/CentralIconBase";
import type { ComponentType } from "react";

import { GlassLayer } from "./liquid-glass/glass-layer";

export function Keyword(props: {
  icon: ComponentType<CentralIconBaseProps>;
  children: string;
  pressed?: boolean;
  expanded?: boolean;
  controls?: string;
  onPress: () => void;
}) {
  const Icon = props.icon;

  return (
    <button
      type="button"
      data-glass-host=""
      data-keyword={props.children.toLowerCase().replaceAll(/\W+/g, "-")}
      aria-pressed={props.pressed}
      aria-expanded={props.expanded}
      aria-controls={props.controls}
      onClick={props.onPress}
      className="inline-flex cursor-pointer items-center gap-[0.18em] rounded-full bg-stage/8 py-[0.07em] pr-[0.3em] pl-[0.22em] leading-none whitespace-nowrap text-stage focus-ring-2 outline-stage transition-colors data-hot:bg-stage/16"
    >
      <GlassLayer backdrop="[data-glass-backdrop]" />
      <Icon
        ariaHidden
        mode="raw"
        size="1em"
        className="shrink-0 *:stroke-2 *:[vector-effect:non-scaling-stroke]"
      />
      <span className="self-baseline">{props.children}</span>
    </button>
  );
}
