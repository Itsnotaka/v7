import { createCn } from "cn/config";

/* Every --text-* size in styles/theme.css. Unlisted, cn reads a size as a colour and drops the
   real colour beside it. v7/type-scale checks this list against the theme. */
export const cn = createCn({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: [
            "kicker",
            "caption",
            "ui",
            "body",
            "lede",
            "heading",
            "section",
            "title",
            "display",
            "headline",
            "foil",
            "code",
            "listing",
          ],
        },
      ],
    },
  },
});
