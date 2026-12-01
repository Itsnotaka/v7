import { createCn } from "cn/config";

/**
 * The one class-merging helper for the app. It knows this theme's custom utilities, so a later
 * class only replaces one of the same kind: without it `text-chapter-hero` reads as a colour and
 * a later `text-chapter-ink` drops the size, and `bg-journey-grid` reads as a colour and drops
 * `bg-journey-ground`.
 */
export const cn = createCn({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: [
            "chapter-hero",
            "chapter-title",
            "chapter-section",
            "chapter-lede",
            "chapter-body",
          ],
        },
      ],
      "bg-image": [{ bg: ["journey-grid"] }],
    },
  },
});
