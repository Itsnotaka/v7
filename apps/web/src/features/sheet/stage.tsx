"use client";

import type { Signature } from "~/lib/signature-wall";

import { SignatureWall } from "~/app/(journey)/signature-wall";

/**
 * The blue the whole site lies in, fixed to the viewport behind every page, with visitors'
 * signatures in white. It is laid out once for the viewport, the same lattice the home sheet
 * uses, so a page's paper can sit on it anywhere and the marks never move as it changes.
 */
export function Stage(props: { signatures: Signature[] }) {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 bg-journey-blue">
      <SignatureWall signatures={props.signatures} reach={0} />
    </div>
  );
}
