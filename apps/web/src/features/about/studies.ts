import type { PillMark } from "~/features/pills/marks";

import { compAiMark, firetigerMark } from "~/features/pills/marks";

type Study = { organization: string; href: `/experiences/${string}`; mark: PillMark };

/**
 * The places on About's Experience list that open a case study, with the pill each carries.
 * Anything not listed is plain text: a pill always means there is a case study to open.
 */
export const studies = [
  { organization: "Comp AI", href: "/experiences/comp-ai", mark: compAiMark },
  { organization: "Firetiger", href: "/experiences/firetiger", mark: firetigerMark },
] satisfies Study[];

/** The case study for an organization, if it has one. */
export function studyFor(organization: string) {
  return studies.find((study) => study.organization === organization);
}
