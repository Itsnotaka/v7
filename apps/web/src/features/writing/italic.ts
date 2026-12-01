import localFont from "next/font/local";

/**
 * Inter's true italic, for the only pages that set italics: the posts. Put `variable` on an
 * ancestor of the post body; `em` and `i` there read `--font-inter-italic`. Import it from the
 * post route alone, so other pages never preload it.
 */
export const interItalic = localFont({
  src: "../../../public/fonts/InterVariable-Italic.woff2",
  style: "italic",
  weight: "100 900",
  variable: "--font-inter-italic",
  display: "swap",
});
