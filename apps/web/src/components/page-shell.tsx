import type * as React from "react";

import Link, { type LinkProps } from "next/link";

import { cn } from "~/lib/cn";

export function PageMain({ className, ...props }: React.ComponentProps<"main">) {
  return (
    <main
      {...props}
      className={cn("relative flex h-full min-h-svh w-full flex-col bg-background", className)}
    />
  );
}

export function PageFrame({ className, ...props }: React.ComponentProps<"div">) {
  return <div {...props} className={cn("mx-auto w-full max-w-content", className)} />;
}

export function PageGrid({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      {...props}
      className={cn(
        "grid w-full grid-flow-row auto-rows-auto grid-cols-8 gap-x-4 gap-y-0 px-3",
        className,
      )}
    />
  );
}

export function Section({ className, ...props }: React.ComponentProps<"section">) {
  return (
    <section
      {...props}
      className={cn("col-span-full grid auto-rows-auto grid-cols-subgrid", className)}
    />
  );
}

export function PageSection({
  anchor,
  className,
  ...props
}: React.ComponentProps<"section"> & {
  anchor?: boolean;
}) {
  return (
    <section
      {...props}
      data-anchor={anchor ? true : undefined}
      className={cn(
        "col-span-full grid grid-cols-subgrid py-4.5 data-[anchor=true]:scroll-mt-28",
        className,
      )}
    />
  );
}

export function PageHeading({ className, ...props }: React.ComponentProps<"h1">) {
  return (
    <h1
      {...props}
      className={cn("font-sans text-2xl/[2] tracking-wide text-foreground", className)}
    />
  );
}

export function SectionHeading({ className, ...props }: React.ComponentProps<"h2">) {
  return (
    <h2
      {...props}
      className={cn("font-sans text-lg/[2] tracking-wide text-foreground", className)}
    />
  );
}

export function PageCopy({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      {...props}
      className={cn(
        "flex flex-col gap-4 font-sans text-sm/[1.5] tracking-wide text-foreground/90",
        className,
      )}
    />
  );
}

export function PageBody({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p {...props} className={cn("text-sm/[1.5] tracking-wide text-foreground/90", className)} />
  );
}

export function PageCaption({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      {...props}
      className={cn("font-mono text-xs/[1.25] tracking-wide text-foreground/90", className)}
    />
  );
}

/** The large opening paragraph of a top-level page, with a two-line drop cap. */
export function PageIntro({ className, children, ...props }: React.ComponentProps<"p">) {
  return (
    <Section className="relative mt-8">
      <div className="col-span-8 tablet:col-span-5">
        <p
          {...props}
          className={cn(
            "text-2xl/[1.5] tracking-wide text-balance first-letter:pr-1 first-letter:[-webkit-initial-letter:2] first-letter:[initial-letter:2]",
            className,
          )}
        >
          {children}
        </p>
      </div>
    </Section>
  );
}

/** The column an article page's content sits in, indented past the section nav on tablet up. */
export function ArticleColumn({ children }: { children: React.ReactNode }) {
  return <div className="col-span-full grid grid-cols-subgrid tablet:pl-[140px]">{children}</div>;
}

/** The ruled row of links that ends an article: back home on the left, onward on the right. */
export function ArticleFooter({ className, style, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      {...props}
      className={cn(
        "col-span-8 mt-4 flex animate-article-enter items-center justify-between border-t border-border pt-6 tablet:col-span-6 tablet:col-start-2",
        className,
      )}
      style={{ animationDelay: "240ms", ...style }}
    />
  );
}

const pageLink = "text-sm text-foreground/80 underline underline-offset-2";

/** An underlined text link inside the site. */
export function PageLink<RouteType>({
  className,
  ...props
}: Omit<React.ComponentProps<"a">, "href"> & LinkProps<RouteType>) {
  return <Link {...props} className={cn(pageLink, className)} />;
}

/** The same link to another site, opened in a new tab. */
export function ExternalLink({ className, ...props }: React.ComponentProps<"a">) {
  return (
    <a {...props} target="_blank" rel="noopener noreferrer" className={cn(pageLink, className)} />
  );
}
