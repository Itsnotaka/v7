import { maskOf, viewSize, type Artwork } from "~/content/logo-artwork";
import { cn } from "~/lib/cn";

const sizes = { display: "h-6 sm:h-8", label: "h-3.5" };

export function LogoMark(props: { mark: Artwork; size: keyof typeof sizes }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "shrink-0 bg-current mask-(--mark) mask-luminance mask-contain mask-center mask-no-repeat",
        sizes[props.size],
      )}
      style={{ aspectRatio: viewSize(props.mark).aspect, "--mark": maskOf(props.mark) }}
    />
  );
}
