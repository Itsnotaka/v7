/**
 * Props for a section's root: its `id` is `slugify(title)` from `~/lib/content`, the same slug the
 * chapter's section links end in, so `/experiences/comp-ai#onboarding` lands on the Onboarding
 * work.
 */
export function sectionAnchor(id: string) {
  return { id };
}
