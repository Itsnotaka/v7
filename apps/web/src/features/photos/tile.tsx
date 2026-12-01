"use client";

import type { ImageLoader } from "next/image";
import type { CSSProperties, MouseEvent } from "react";

import { motion } from "motion/react";
import Image from "next/image";

import { cn } from "~/lib/cn";

import type { Print } from "./rolls";

export const printSizes = "(min-width: 1024px) 480px, (min-width: 640px) 40vw, 60vw";

/** Where a tile sits, so the viewer grows out of the exact copy that was clicked. */
export type Scope = string;

export function layoutKey(scope: Scope, print: Print) {
  return `${scope}:${print.id}`;
}

export function Tile(props: {
  print: Print;
  scope: Scope;
  loader: ImageLoader;
  lifted: boolean;
  preload?: boolean;
  tabIndex?: number;
  style?: CSSProperties;
  className?: string;
  onOpen: (event: MouseEvent<HTMLButtonElement>) => void;
  onFocus?: (node: HTMLButtonElement) => void;
}) {
  return (
    <button
      type="button"
      onClick={props.onOpen}
      onFocus={(event) => props.onFocus?.(event.currentTarget)}
      tabIndex={props.tabIndex}
      aria-label={`Open ${props.print.alt}`}
      style={props.style}
      className={cn(
        "group/tile relative block cursor-zoom-in focus-ring-4 outline-stage",
        props.className,
      )}
    >
      {props.lifted ? null : (
        <motion.span
          layoutId={layoutKey(props.scope, props.print)}
          className="relative block size-full overflow-hidden bg-ink/10 shadow-print"
        >
          <Image
            loader={props.loader}
            src={props.print.path}
            alt=""
            fill
            sizes={printSizes}
            preload={props.preload}
            draggable={false}
            className="object-cover"
          />
          <span
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 flex flex-col items-start bg-linear-to-t from-night/70 to-transparent px-3 pt-8 pb-2.5 text-left text-caption text-ink opacity-0 transition-opacity group-hover/tile:opacity-100 group-focus-visible/tile:opacity-100"
          >
            <span className="font-medium">{props.print.date}</span>
            {props.print.camera ? (
              <span className="text-ink-muted">{props.print.camera}</span>
            ) : null}
          </span>
        </motion.span>
      )}
    </button>
  );
}
