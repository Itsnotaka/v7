import { IconArrowLeft } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/IconArrowLeft";
import Link from "next/link";

import type { Chapter } from "~/lib/chapters";

import { NextUp } from "~/components/ui/next-up";

const toIndex = ["nav-back", "sheet"];

const quietLink =
  "-mx-2 flex items-center gap-1.5 rounded-md px-2 py-1 text-ui text-type-muted focus-ring-1 outline-stage transition-colors hover:text-type";

export function PostEnd(props: { previous: Chapter | undefined; next: Chapter | undefined }) {
  return (
    <nav
      aria-label="More writing"
      className="mx-auto mt-18 flex w-full max-w-column flex-col gap-4"
    >
      {props.next ? (
        <NextUp
          caption="Next"
          title={props.next.title}
          href={props.next.href}
          transitionTypes={["nav-across", "to-next"]}
        />
      ) : (
        <NextUp caption="Writing" title="All writing" href="/writing" transitionTypes={toIndex} />
      )}

      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        {props.previous ? (
          <Link
            href={props.previous.href}
            prefetch
            transitionTypes={["nav-across", "to-prev"]}
            className={quietLink}
          >
            <IconArrowLeft aria-hidden="true" className="size-4" />
            <span className="sr-only">Previous: </span>
            {props.previous.title}
          </Link>
        ) : (
          <span />
        )}
        {props.next ? (
          <Link href="/writing" prefetch transitionTypes={toIndex} className={quietLink}>
            All writing
          </Link>
        ) : null}
      </div>
    </nav>
  );
}
