import type { CentralIconBaseProps } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/CentralIconBase";
import type { ComponentType, ReactNode } from "react";

/**
 * A word the sentence is about, set as a pill: its Central icon, then the word, in ink blue on an
 * 8% tint. Same shape as the company pills but no link, so it reads as the point of the line
 * rather than a way out of it. Icons come in one at a time from their own entry points, so the
 * sheet only ships the three it draws.
 */
export function Keyword(props: { icon: ComponentType<CentralIconBaseProps>; children: ReactNode }) {
  const Icon = props.icon;

  return (
    <span className="inline-flex items-center gap-[0.18em] rounded-full bg-journey-blue/8 pr-[0.3em] pl-[0.22em] leading-[1.14] whitespace-nowrap text-journey-blue">
      <Icon ariaHidden mode="raw" size="0.82em" className="shrink-0" />
      <span>{props.children}</span>
    </span>
  );
}
