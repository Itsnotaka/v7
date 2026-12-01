import type { MDXRemoteProps } from "next-mdx-remote/rsc";

import Image from "next/image";

import { postComponents } from "~/features/writing/post-components";
import { cn } from "~/lib/cn";

import { Figure, ServerDiagram, Table, Td, Th } from "./figures";
import { getMockupByName } from "./mockups";

const wideMockups = new Set(["honk-session-workbench", "honk-home-composer"]);

const phoneMockups = new Set(["openpoke-home", "openpoke-chat", "openpoke-connections"]);

function Mockup(props: { id: string }) {
  return (
    <figure
      className={cn(
        "my-4 wide:-mx-15",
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
    <ol className="my-4 grid grid-cols-3 gap-4 wide:-mx-15 wide:gap-12">
      {props.items.map((item, index) => (
        <li key={item.src} className="flex flex-col gap-3">
          <span className="relative">
            {index > 0 ? (
              <span
                aria-hidden="true"
                className="absolute top-1/2 -left-8 hidden -translate-y-1/2 text-type/40 wide:block"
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
          <span className="flex flex-col text-caption">
            <span className="font-medium">{item.name}</span>
            <a
              href={item.href}
              className="w-fit font-mono text-kicker text-type-muted tabular-nums underline decoration-type/25 underline-offset-3 hover:text-stage"
            >
              {item.date} ↗
            </a>
          </span>
        </li>
      ))}
    </ol>
  );
}

function Screenshot(props: {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
}) {
  return (
    <Figure caption={props.caption}>
      <Image
        src={props.src}
        alt={props.alt}
        width={props.width}
        height={props.height}
        sizes="(min-width: 840px) 760px, 100vw"
        className="h-auto w-full"
      />
    </Figure>
  );
}

function Cores(props: { items: readonly { src: string; name: string; href: string }[] }) {
  return (
    <ul className="my-4 grid grid-cols-2 gap-4 wide:-mx-15 wide:grid-cols-4 wide:gap-6">
      {props.items.map((item) => (
        <li key={item.src}>
          <a href={item.href} className="group flex flex-col gap-3">
            <span className="flex aspect-square items-center justify-center bg-paper-sunk">
              <Image
                src={item.src}
                alt=""
                width={96}
                height={96}
                unoptimized
                className="size-1/3 object-contain"
              />
            </span>
            <span className="text-caption font-medium group-hover:text-stage">{item.name} ↗</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export const projectComponents = {
  ...postComponents,
  table: Table,
  th: Th,
  td: Td,
  Figure,
  Mockup,
  Marks,
  Cores,
  Screenshot,
  ServerDiagram,
} satisfies MDXRemoteProps["components"];
