import type { ReactNode } from "react";

import { resume } from "@workspace/data";
import { Suspense } from "react";

import { city, name, timeZone } from "~/app/v3/_lib/site";
import { ConsoleBar } from "~/app/v4/_components/console-bar";
import { Deck } from "~/app/v4/_components/deck";
import { Ticker, TickerFallback } from "~/app/v4/_components/ticker";

/**
 * The deck stays mounted while `@modal` slides intercepted strips in as a side panel.
 * A hard load of the same URL skips interception and renders the `(pages)` version.
 */
export default function Layout({ children, modal }: { children: ReactNode; modal: ReactNode }) {
  return (
    <>
      <Deck
        bar={<ConsoleBar name={name} role={resume.title} cityCode="NYC" timeZone={timeZone} />}
        ticker={
          <Suspense fallback={<TickerFallback />}>
            <Ticker city={city} />
          </Suspense>
        }
      >
        {children}
      </Deck>
      {modal}
    </>
  );
}
