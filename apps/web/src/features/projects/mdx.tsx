import type { MDXRemoteProps } from "next-mdx-remote/rsc";

import Image from "next/image";

import { getMockupByName } from "~/features/experiences/mockups";
import { postComponents } from "~/features/writing/post-components";
import { cn } from "~/lib/cn";

import { Figure, Heading, ServerDiagram, Table, Td, Th } from "./figures";

const wideMockups = new Set(["honk-session-workbench", "honk-home-composer"]);

const phoneMockups = new Set(["openpoke-home", "openpoke-chat", "openpoke-connections"]);

function Mockup(props: { id: string }) {
  return (
    <figure
      className={cn(
        "my-4 border border-black/10 p-4 min-[840px]:-mx-15 min-[840px]:p-12",
        wideMockups.has(props.id) && "min-[1180px]:-mx-56",
        phoneMockups.has(props.id) && "flex justify-center",
      )}
    >
      {getMockupByName(props.id)}
    </figure>
  );
}

function Marks(props: {
  items: readonly { src: string; name: string; date: string; href: string; alt: string }[];
}) {
  return (
    <ol className="my-4 grid grid-cols-3 gap-4 min-[840px]:-mx-15 min-[840px]:gap-12">
      {props.items.map((item, index) => (
        <li key={item.src} className="flex flex-col gap-3">
          <span className="relative">
            {index > 0 ? (
              <span
                aria-hidden="true"
                className="absolute top-1/2 -left-8 hidden -translate-y-1/2 text-journey-text/40 min-[840px]:block"
              >
                →
              </span>
            ) : null}
            <Image
              src={item.src}
              alt={item.alt}
              width={512}
              height={512}
              sizes="(min-width: 840px) 200px, 28vw"
              unoptimized
              className="aspect-square h-auto w-full"
            />
          </span>
          <span className="flex flex-col text-[13px]/5">
            <span className="font-medium">{item.name}</span>
            <a
              href={item.href}
              className="w-fit font-mono text-[12px]/4 text-journey-text/60 tabular-nums underline decoration-journey-text/25 underline-offset-3 hover:text-journey-blue"
            >
              {item.date} ↗
            </a>
          </span>
        </li>
      ))}
    </ol>
  );
}

/**
 * How a project post's MDX prints: the writing posts' type and code, GFM tables, roomier
 * headings, and `<Figure>`, `<Mockup id="…" />`, `<Marks items={…} />` and `<ServerDiagram />`
 * for the pictures.
 */
export const projectComponents = {
  ...postComponents,
  h2: Heading,
  table: Table,
  th: Th,
  td: Td,
  Figure,
  Mockup,
  Marks,
  ServerDiagram,
} satisfies MDXRemoteProps["components"];
