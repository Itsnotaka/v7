import type { ReactNode } from "react";

import { cn } from "~/lib/cn";

const FONT = "[font-family:ui-sans-serif,system-ui,-apple-system,'Segoe_UI',Roboto,sans-serif]";
const INK = "text-[oklch(0.145_0_0)]";
const SOFT_INK = "text-[oklch(0.145_0_0_/_0.6)]";
const MUTED_INK = "text-[oklch(0.45_0_0)]";
const FAINT_INK = "text-[oklch(0.45_0_0_/_0.7)]";
const MUTED_SURFACE = "bg-[oklch(0.965_0_0)]";
const ACCENT_SURFACE = "bg-[oklch(0.93_0_0)]";
const HAIRLINE = "border-[oklch(0.94_0_0)]";
const HAIRLINE_FILL = "bg-[oklch(0.94_0_0)]";
const FIELD_LINE = "border-[oklch(0.922_0_0)]";
const PRIMARY_SURFACE = "bg-[oklch(0.3797_0.077172_167.6784)]";
const ON_PRIMARY = "text-[oklch(0.979_0.021_166.113)]";
const PRIMARY_LINE = "border-[oklch(0.3797_0.077172_167.6784)]";
const PRIMARY_TINT = "bg-[oklch(0.3797_0.077172_167.6784_/_0.1)]";
const PRIMARY_FAINT_INK = "text-[oklch(0.3797_0.077172_167.6784_/_0.6)]";
const SECONDARY = "bg-[oklch(0.92_0.001_286.375)] text-[oklch(0.21_0.006_285.885)]";
const DESTRUCTIVE = "bg-[oklch(0.58_0.22_27)] text-white";
const WARNING = "bg-[oklch(0.75_0.15_85)] text-white";
const WARNING_SOFT =
  "border-[oklch(0.75_0.15_85_/_0.3)] bg-[oklch(0.75_0.15_85_/_0.1)] text-[oklch(0.75_0.15_85)]";
const BADGE =
  "inline-flex items-center rounded-[3px] border border-transparent px-1.5 py-px text-[9px] leading-[13px] font-semibold whitespace-nowrap";
const ROW_BUTTON =
  "inline-flex h-[22px] items-center justify-center rounded-[3px] px-1.5 text-[9.5px] font-medium whitespace-nowrap";
const SHELL_BUTTON =
  "inline-flex h-6 shrink-0 items-center gap-1 rounded-[4px] px-2 text-[10.5px] font-medium whitespace-nowrap";
const TABLE_HEAD = "h-7 px-1.5 text-left align-middle font-medium whitespace-nowrap";
const TABLE_CELL = "px-1.5 py-1.5 align-middle whitespace-nowrap";

const glyphs = {
  search: "M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM20 20l-4-4",
  chevronDown: "m6 9 6 6 6-6",
  chevronUp: "m18 15-6-6-6 6",
  chevronRight: "m9 18 6-6-6-6",
  close: "M18 6 6 18M6 6l12 12",
  check: "M20 6 9 17l-5-5",
  bell: "M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0",
  sparkle: "m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3ZM19 3v4M21 5h-4",
  badge:
    "M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76ZM9 12l2 2 4-4",
  globe:
    "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z",
  settings:
    "M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  panel: "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM9 3v18",
  upload: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12",
  file: "M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7l-5-5ZM14 2v4a2 2 0 0 0 2 2h4M16 13H8M16 17H8M10 9H8",
  wand: "m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72ZM14 7l3 3M5 6v4M19 14v4M10 2v2M7 8H3M21 16h-4M11 3H9",
  enter: "M20 4v7a4 4 0 0 1-4 4H4M9 10l-5 5 5 5",
};

type GlyphName = keyof typeof glyphs;

function Glyph(props: { name: GlyphName; className?: string; strokeWidth?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={props.strokeWidth ?? 2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("size-3.5 shrink-0", props.className)}
    >
      <path d={glyphs[props.name]} />
    </svg>
  );
}

const illustration: {
  d: string;
  fill: string;
  stroke: string;
  opacity: number;
  width: number;
}[] = [
  {
    d: "m415.265 327.283-2.797 1.616m22.055-5.073-27.585 15.894m38.376-14.476-35.91 20.679m43.736-17.56-38.33 22.078m7.779 3.154 36.027-20.749m-25.336 22.22 27.87-16.055m-9.209 12.933 2.347-1.354",
    fill: "none",
    stroke: "#09090B",
    opacity: 0.5,
    width: 1,
  },
  {
    d: "M453.204 336.285c5.277-3.041 7.926-7.026 7.95-11.011h.008v-11.476l-.021.008c.13-4.091-2.494-8.193-7.897-11.301-10.569-6.096-27.729-6.08-38.33.025-5.403 3.108-8.035 7.201-7.942 11.276h-.019v11.46c-.011 4.001 2.623 8 7.917 11.049 10.567 6.088 27.729 6.08 38.334-.03",
    fill: "#FAFAFA",
    stroke: "none",
    opacity: 1,
    width: 1,
  },
  {
    d: "M453.204 336.285c5.277-3.041 7.926-7.026 7.95-11.011h.008v-11.476l-.021.008c.13-4.091-2.494-8.193-7.897-11.301-10.569-6.096-27.729-6.08-38.33.025-5.403 3.108-8.035 7.201-7.942 11.276h-.019v11.46c-.011 4.001 2.623 8 7.917 11.049 10.567 6.088 27.729 6.08 38.334-.03",
    fill: "none",
    stroke: "#09090B",
    opacity: 0.5,
    width: 1,
  },
  {
    d: "M406.953 313.554c-.017 4.002 2.618 8.006 7.915 11.057 10.569 6.089 27.734 6.073 38.333-.03 5.288-3.048 7.94-7.036 7.953-11.024m-404.47 48.315-27.927 16.085m34.55-12.273-27.927 16.09m34.551-12.275-27.927 16.089m6.629 3.821 27.927-16.093m-21.312 19.902 27.933-16.084",
    fill: "none",
    stroke: "#09090B",
    opacity: 0.5,
    width: 1,
  },
  {
    d: "m84.013 347.379-27.997-16.133-27.933 16.09v21.136l27.998 16.133 27.932-16.09z",
    fill: "#FAFAFA",
    stroke: "none",
    opacity: 1,
    width: 1,
  },
  {
    d: "m84.013 347.379-27.997-16.133-27.933 16.09v21.136l27.998 16.133 27.932-16.09zM56.08 363.464l27.933-16.087M56.08 363.463l-27.997-16.131m27.998 16.131v21.139M204.93 63.131l-16.01 9.224m22.633-5.41-16.012 9.225m6.626 3.82 16.01-9.227",
    fill: "none",
    stroke: "#09090B",
    opacity: 0.5,
    width: 1,
  },
  {
    d: "m219.63 11.204-16.053-9.25-16.015 9.229V62.31l16.053 9.25 16.015-9.22z",
    fill: "#FAFAFA",
    stroke: "none",
    opacity: 1,
    width: 1,
  },
  {
    d: "m219.63 11.204-16.053-9.25-16.015 9.229V62.31l16.053 9.25 16.015-9.22zm-16.015 9.22 16.015-9.221m-16.015 9.22-16.053-9.243m16.052 9.242v51.136M28.047 190.881 1.984 205.89m26.098.018-26.13-15.05m269.822 169.75-4.444 7.573 8.325 6.416-13.893-.105-8.011 6.521-4.143-7.634-13.261-2.393 11.332-4.614-.193-8 11.136 4.797zM448.236 110.06l-19.852-11.433 19.803-11.41 19.855 11.438zM203.884 217.946l76.085-43.829m-84.09 56.068 105.331-60.674m-104.506 67.835 116.937-67.358m9.774 1.995-123.232 70.992m131.228-67.965-125.978 72.57m6.51 3.885 126.211-72.711m6.621 3.815L218.564 255.28m132.84-68.896L225.19 259.089m132.843-68.885-126.22 72.702m132.833-68.893-126.209 72.705m6.621 3.817 126.214-72.705m6.629 3.817-126.214 72.706m132.83-68.888-126.215 72.7m132.844-68.886-126.209 72.703m132.83-68.888-126.215 72.703m6.751 3.744 125.97-72.565M286.295 292.57l123.226-70.98m3.468 5.623-116.921 67.353m117.754-60.195-105.337 60.674m21.239-4.603 76.028-43.793",
    fill: "none",
    stroke: "#09090B",
    opacity: 0.5,
    width: 1,
  },
  {
    d: "m290.196 87.26-87.42 50.362c-9.079 5.228-14.672 14.888-14.666 25.341v34.394a29.23 29.23 0 0 0 14.658 25.337l87.428 50.359a29.35 29.35 0 0 0 29.322 0l87.422-50.359a29.24 29.24 0 0 0 14.664-25.34v-34.399a29.24 29.24 0 0 0-14.664-25.338l-87.42-50.36a29.39 29.39 0 0 0-29.324 0z",
    fill: "#FAFAFA",
    stroke: "#09090B",
    opacity: 0.5,
    width: 1,
  },
  {
    d: "m365.246 234.183-26.654 15.353-.006-21.128 26.657-15.359zm40.161-55.834 6.691-3.853M188.11 162.963c.04 3.66 2.485 7.315 7.34 10.112l91.853 52.915c9.78 5.631 25.61 5.639 35.368.019l74.02-42.641",
    fill: "none",
    stroke: "#09090B",
    opacity: 0.5,
    width: 1,
  },
  {
    d: "M364.354 113.089a29.39 29.39 0 0 0-29.324 0l-87.428 50.353c-9.074 5.236-14.664 14.896-14.664 25.344v14.893l27.092 15.605v-14.893c0-10.448 5.587-20.108 14.663-25.344l87.423-50.353a29.39 29.39 0 0 1 29.324 0l-27.088-15.605z",
    fill: "#FAFAFA",
    stroke: "#09090B",
    opacity: 0.5,
    width: 1,
  },
  {
    d: "m89.327 293.586 25.396-14.631m-18.772 18.448 25.398-14.63m6.621 3.814-25.396 14.631m32.022-10.816-25.398 14.63m6.626 3.818 25.396-14.631m-18.775 18.448 25.398-14.63m6.629 3.809-25.4 14.63m6.623 3.817 25.395-14.63m6.621 3.815-25.395 14.633m32.024-10.813-25.4 14.63m6.62 3.809 25.396-14.63m-18.772 18.448 25.395-14.631m6.629 3.818-25.395 14.63m32.022-10.813-25.398 14.63",
    fill: "none",
    stroke: "#09090B",
    opacity: 0.5,
    width: 1,
  },
  {
    d: "M155.245 111.294c-23.086 7.253-59.72-15.917-59.72-15.917l-20.322 11.704v86.616c0 37.908 47.708 105.242 59.724 112.17 6.373 3.665 22.793 1.911 36.805-6.219l20.319-11.704c12.405-7.177 22.915-19.355 22.915-37.144v-86.613s-36.635-19.035-59.721-52.893",
    fill: "#FAFAFA",
    stroke: "none",
    opacity: 1,
    width: 1,
  },
  {
    d: "M155.245 111.294c-23.086 7.253-59.72-15.917-59.72-15.917l-20.322 11.704v86.616c0 37.908 47.708 105.242 59.724 112.17 6.374 3.665 22.793 1.911 36.805-6.219l20.319-11.704c12.405-7.177 22.915-19.354 22.915-37.144v-86.613s-36.635-19.035-59.721-52.893",
    fill: "none",
    stroke: "#09090B",
    opacity: 0.5,
    width: 1,
  },
  {
    d: "M104.314 110.974a153 153 0 0 1-9.904-4.668m50.68 10.843c-9.913 3.113-22.332.62-33.262-3.241m47.697 21.074a157 157 0 0 1-8.919-10.318m16.924 18.245c18.916 17.587 37.275 27.127 37.275 27.127m.004 28.57V183m-22.918 110.798c12.406-7.177 22.918-19.355 22.918-37.145v-45.366",
    fill: "none",
    stroke: "#09090B",
    opacity: 0.5,
    width: 1,
  },
  {
    d: "M134.927 122.997c-23.092 7.258-59.724-15.914-59.724-15.914v86.616c0 37.908 47.708 105.242 59.724 112.17 12.009 6.912 59.723-5.456 59.723-43.364V175.89s-36.637-19.033-59.723-52.89z",
    fill: "none",
    stroke: "#09090B",
    opacity: 0.5,
    width: 1,
  },
  {
    d: "M164.173 228.656c-.003-18.572-13.093-41.162-29.246-50.47-16.156-9.299-29.246-1.795-29.246 16.772s13.093 41.157 29.249 50.462c16.145 9.3 29.243 1.795 29.243-16.764",
    fill: "none",
    stroke: "#068D49",
    opacity: 1,
    width: 1.77,
  },
  {
    d: "m150.887 211.618-19.705 11.298-12.216-21.077",
    fill: "none",
    stroke: "#068D49",
    opacity: 1,
    width: 2.53,
  },
  {
    d: "m134.923 122.995 20.318-11.702m39.413 64.597 20.313-11.699",
    fill: "none",
    stroke: "#09090B",
    opacity: 0.5,
    width: 1,
  },
];

const LOGO_PATH =
  "m31.791 10.24-1.253-.901-8.215-5.898a.88.88 0 0 0-1.024 0L2.211 17.143a.88.88 0 0 0-.366.713v7.29c0 .283.136.548.366.713l19.088 13.704c.306.22.718.22 1.024 0l19.085-13.704a.88.88 0 0 0 .365-.713v-7.29a.88.88 0 0 0-.365-.713zM21.3 7.05a.88.88 0 0 1 1.024 0l4.709 3.38a.878.878 0 0 1 0 1.426l-2.2 1.577a.49.49 0 0 1-.57 0l-1.94-1.393a.88.88 0 0 0-1.023 0l-6.48 4.653a.878.878 0 0 0 0 1.425l1.743 1.252 2.512 1.806 2.225 1.597c.306.22.718.22 1.024 0l6.48-4.657a.878.878 0 0 0 0-1.425l-1.457-1.047a.252.252 0 0 1 .001-.409l2.681-1.922a.88.88 0 0 1 1.023 0l4.708 3.38a.878.878 0 0 1 0 1.425l-2.2 1.58-11.235 8.067a.88.88 0 0 1-1.023 0l-5.704-4.094-2.512-1.802-3.022-2.169-2.2-1.58a.878.878 0 0 1 .001-1.425zm46.056 25.441q-2.948 0-5.19-1.351-2.242-1.382-3.502-3.931t-1.259-6.082q0-3.501 1.229-6.05 1.26-2.58 3.501-3.963 2.243-1.413 5.252-1.413 4.054 0 6.297 2.028t2.917 5.62l-3.47.185q-.43-2.242-1.843-3.502-1.413-1.29-3.9-1.29-1.998 0-3.472 1.014-1.444 1.013-2.272 2.887-.8 1.874-.799 4.484 0 2.61.799 4.484.828 1.875 2.303 2.857t3.41.983q2.64 0 4.084-1.382 1.475-1.413 1.843-3.87l3.471.184q-.4 2.488-1.597 4.3a8.26 8.26 0 0 1-3.164 2.826q-1.965.982-4.638.982m19.23-.122q-2.334 0-4.085-1.045t-2.703-2.979-.952-4.515q0-2.61.952-4.515.953-1.904 2.703-2.949 1.75-1.074 4.085-1.075t4.085 1.075q1.75 1.045 2.703 2.949t.952 4.515q0 2.58-.952 4.515-.953 1.935-2.703 2.98-1.75 1.043-4.085 1.044m0-2.826q2.088 0 3.225-1.505 1.136-1.536 1.136-4.208t-1.136-4.177q-1.137-1.536-3.225-1.536-2.058 0-3.225 1.536-1.136 1.505-1.136 4.177t1.136 4.208q1.167 1.505 3.225 1.505M97.463 32V15.66h2.979l.092 4.054-.368-.123q.276-1.35.952-2.303a4.94 4.94 0 0 1 1.72-1.474 4.76 4.76 0 0 1 2.211-.523q2.088 0 3.409 1.198 1.321 1.167 1.659 3.225h-.522q.276-1.443.921-2.395a4.5 4.5 0 0 1 1.72-1.505q1.044-.522 2.365-.523 1.72 0 2.918.738 1.228.706 1.843 2.088.645 1.383.645 3.379V32h-3.256v-9.706q0-2.119-.768-3.194t-2.334-1.075q-1.014 0-1.781.522-.769.522-1.198 1.505-.399.983-.399 2.365V32h-3.103v-9.583q0-2.088-.706-3.225-.676-1.167-2.334-1.167-1.045 0-1.812.522-.738.522-1.168 1.536-.43.983-.43 2.334V32zm26.451 4.607V15.66h3.072l.092 3.501-.369-.184q.614-1.813 2.027-2.733 1.413-.953 3.256-.953 2.396 0 3.931 1.198 1.567 1.167 2.304 3.102.768 1.935.768 4.239t-.768 4.239q-.737 1.935-2.304 3.132-1.535 1.168-3.931 1.168a6.2 6.2 0 0 1-2.304-.43 5.4 5.4 0 0 1-1.842-1.198 4.6 4.6 0 0 1-1.045-1.874l.369-.368v8.108zm7.494-7.064q1.967 0 3.072-1.505 1.136-1.505 1.136-4.208t-1.136-4.208q-1.105-1.505-3.072-1.505-1.29 0-2.242.645-.952.614-1.474 1.904t-.522 3.164.491 3.164q.522 1.29 1.475 1.935.982.615 2.272.614M148.073 32l7.863-21.807h4.208L168.006 32h-3.532l-1.996-5.682h-8.907L151.605 32zm6.542-8.692h6.849l-3.44-9.952zM170.463 32V10.193h3.317V32z";

function CompLogo(props: { className?: string }) {
  return (
    <svg viewBox="0 0 178 43" fill="none" aria-hidden="true" className={props.className}>
      <path d={LOGO_PATH} fill="#09090B" />
    </svg>
  );
}

const railItems: { id: string; label: string; icon: GlyphName }[] = [
  { id: "compliance", label: "Compliance", icon: "badge" },
  { id: "trust", label: "Trust", icon: "globe" },
  { id: "settings", label: "Settings", icon: "settings" },
];

function ShellNavbar() {
  return (
    <div className="relative flex h-9 shrink-0 items-center gap-2 bg-white/50 px-3">
      <div className="z-10 flex min-w-0 items-center">
        <CompLogo className="h-[15px] w-auto shrink-0" />
        <span className={cn("pr-1 pl-2 text-[11px]", MUTED_INK)}>/</span>
        <span className="flex min-w-0 items-center gap-1.5 px-1 text-[11px]">
          <span
            className={cn(
              "flex size-4 shrink-0 items-center justify-center rounded-full text-[7px] font-medium",
              ACCENT_SURFACE,
              MUTED_INK,
            )}
          >
            AI
          </span>
          <span className="truncate">Acme Inc</span>
          <Glyph name="chevronDown" className={cn("size-3", MUTED_INK)} />
        </span>
      </div>
      <div className="pointer-events-none absolute inset-0 hidden items-center justify-center @min-[600px]:flex">
        <span
          className={cn(
            "flex w-[190px] items-center gap-1.5 rounded-[5px] border bg-white/50 px-2 py-[3px] text-[10px]",
            FIELD_LINE,
            MUTED_INK,
          )}
        >
          <Glyph name="search" className="size-3" />
          <span className="flex-1">Search...</span>
          <span className={cn("rounded-[3px] px-1 text-[9px] leading-[14px]", ACCENT_SURFACE)}>
            &#x2318;K
          </span>
        </span>
      </div>
      <div className={cn("z-10 ml-auto flex items-center gap-0.5", MUTED_INK)}>
        <span className="flex size-6 items-center justify-center">
          <Glyph name="sparkle" className="size-3.5" />
        </span>
        <span className="flex size-6 items-center justify-center">
          <Glyph name="bell" className="size-3.5" />
        </span>
        <span
          className={cn(
            "ml-0.5 flex size-5 items-center justify-center rounded-full text-[9px] font-medium",
            ACCENT_SURFACE,
            INK,
          )}
        >
          M
        </span>
      </div>
    </div>
  );
}

function ShellRail(props: { active: string }) {
  return (
    <div className="hidden w-10 shrink-0 flex-col items-center gap-1 py-0.5 @min-[480px]:flex">
      {railItems.map((item) => (
        <span key={item.id} className="relative flex w-full justify-center">
          <span
            className={cn(
              "flex size-7 items-center justify-center rounded-[5px]",
              item.id === props.active ? cn(PRIMARY_SURFACE, ON_PRIMARY, "shadow-md") : MUTED_INK,
            )}
          >
            <Glyph name={item.icon} className="size-[15px]" strokeWidth={1.75} />
          </span>
          {item.id === props.active ? (
            <span
              className={cn(
                "absolute top-1/2 -right-1.5 h-[18px] w-[3px] -translate-y-1/2 rounded-full",
                PRIMARY_SURFACE,
              )}
            />
          ) : null}
        </span>
      ))}
      <span className={cn("mt-auto mb-1 flex size-7 items-center justify-center", MUTED_INK)}>
        <Glyph name="panel" className="size-[15px]" strokeWidth={1.75} />
      </span>
    </div>
  );
}

function AppShell(props: { active: string; children: ReactNode }) {
  return (
    <div
      className={cn(
        "@container flex aspect-[16/10] w-full flex-col overflow-hidden rounded-[2px] text-[11px] leading-4 antialiased",
        FONT,
        INK,
        MUTED_SURFACE,
      )}
    >
      <ShellNavbar />
      <div className="flex min-h-0 flex-1">
        <ShellRail active={props.active} />
        <div
          className={cn(
            "mx-1.5 mb-1.5 flex min-w-0 flex-1 overflow-hidden rounded-[6px] border bg-white",
            HAIRLINE,
          )}
        >
          {props.children}
        </div>
      </div>
    </div>
  );
}

type AccessRequestRow = {
  id: string;
  name: string;
  email: string;
  company: string | null;
  purpose: string | null;
  requestedDurationDays: number;
  status: "under_review" | "approved" | "denied";
  grant: { id: string; status: "active" | "expired" | "revoked"; expiresAt: string } | null;
};

const accessRequests: AccessRequestRow[] = [
  {
    id: "tar_1",
    name: "Priya Raman",
    email: "priya@northwind.io",
    company: "Northwind Health",
    purpose: "SOC 2 report for our vendor security review",
    requestedDurationDays: 30,
    status: "under_review",
    grant: null,
  },
  {
    id: "tar_2",
    name: "Marcus Webb",
    email: "marcus.webb@globex.com",
    company: "Globex",
    purpose: "Annual third-party risk assessment",
    requestedDurationDays: 90,
    status: "approved",
    grant: null,
  },
  {
    id: "tar_3",
    name: "Elena Kovacs",
    email: "elena@initech.co",
    company: "Initech",
    purpose: "Procurement due diligence",
    requestedDurationDays: 60,
    status: "approved",
    grant: { id: "tag_1", status: "active", expiresAt: "2026-05-13" },
  },
  {
    id: "tar_4",
    name: "Hana Sato",
    email: "hana.sato@umbrella.co",
    company: "Umbrella Corp",
    purpose: "Pen test summary for renewal",
    requestedDurationDays: 7,
    status: "under_review",
    grant: null,
  },
  {
    id: "tar_5",
    name: "Tom Fischer",
    email: "tom@hooli.dev",
    company: null,
    purpose: null,
    requestedDurationDays: 30,
    status: "denied",
    grant: null,
  },
];

function requestStatusTone(status: AccessRequestRow["status"]) {
  if (status === "approved") return cn(PRIMARY_SURFACE, ON_PRIMARY);
  if (status === "denied") return DESTRUCTIVE;
  return SECONDARY;
}

function NdaStatus(props: { request: AccessRequestRow }) {
  if (props.request.status === "approved" && !props.request.grant) {
    return <span className={cn(BADGE, WARNING)}>Pending</span>;
  }
  if (props.request.grant) {
    return <span className={cn(BADGE, PRIMARY_SURFACE, ON_PRIMARY)}>Signed</span>;
  }
  return <span className={MUTED_INK}>&mdash;</span>;
}

function RequestActions(props: { request: AccessRequestRow }) {
  const ndaPending = props.request.status === "approved" && !props.request.grant;
  return (
    <div className="flex items-center gap-1">
      {props.request.status === "under_review" ? (
        <>
          <span className={cn(ROW_BUTTON, PRIMARY_SURFACE, "text-white shadow-sm")}>Approve</span>
          <span className={cn(ROW_BUTTON, "border bg-white shadow-xs", FIELD_LINE)}>Deny</span>
        </>
      ) : null}
      {ndaPending ? (
        <span className={cn(ROW_BUTTON, SECONDARY, "shadow-xs")}>Resend NDA</span>
      ) : null}
      <span className={ROW_BUTTON}>Preview</span>
    </div>
  );
}

function RequestTable() {
  return (
    <table className="w-full text-[10px] leading-[14px]">
      <thead>
        <tr className={cn("border-b", HAIRLINE, MUTED_INK)}>
          <th className={TABLE_HEAD}>Identity</th>
          <th className={cn(TABLE_HEAD, "hidden @min-[700px]:table-cell")}>Purpose</th>
          <th className={cn(TABLE_HEAD, "hidden @min-[480px]:table-cell")}>Duration</th>
          <th className={TABLE_HEAD}>Status</th>
          <th className={TABLE_HEAD}>NDA Status</th>
          <th className={cn(TABLE_HEAD, "hidden @min-[600px]:table-cell")}>Actions</th>
        </tr>
      </thead>
      <tbody>
        {accessRequests.map((request) => (
          <tr key={request.id} className={cn("border-b last:border-0", HAIRLINE)}>
            <td className={TABLE_CELL}>
              <div className="flex max-w-[124px] flex-col">
                <span className="truncate text-[10.5px] font-medium">{request.name}</span>
                <span className={cn("truncate text-[9.5px] leading-[13px]", MUTED_INK)}>
                  {request.email}
                </span>
                {request.company ? (
                  <span className={cn("truncate text-[9.5px] leading-[13px]", MUTED_INK)}>
                    {request.company}
                  </span>
                ) : null}
              </div>
            </td>
            <td className={cn(TABLE_CELL, "hidden @min-[700px]:table-cell")}>
              <div className="max-w-[92px] truncate">{request.purpose ?? "\u2014"}</div>
            </td>
            <td className={cn(TABLE_CELL, "hidden @min-[480px]:table-cell")}>
              {request.requestedDurationDays}d
            </td>
            <td className={TABLE_CELL}>
              <span className={cn(BADGE, "capitalize", requestStatusTone(request.status))}>
                {request.status.replace("_", " ")}
              </span>
            </td>
            <td className={TABLE_CELL}>
              <NdaStatus request={request} />
            </td>
            <td className={cn(TABLE_CELL, "hidden @min-[600px]:table-cell")}>
              <RequestActions request={request} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Comp AI's Trust > Access Requests page: requests table with approve, deny and NDA actions. */
export function TrustAccess() {
  return (
    <AppShell active="trust">
      <div className="flex min-w-0 flex-1 flex-col gap-2 overflow-hidden p-2.5 @min-[480px]:gap-3 @min-[480px]:p-4">
        <h1 className="text-[16px] leading-6 font-medium tracking-tight @min-[480px]:text-[20px] @min-[480px]:leading-7">
          Access Requests
        </h1>
        <div className="flex min-h-0 flex-col gap-2">
          <div
            className={cn(
              "inline-flex h-6 w-fit shrink-0 items-center rounded-[5px] border bg-white p-[2px]",
              FIELD_LINE,
              MUTED_INK,
            )}
          >
            <span
              className={cn(
                "flex h-full items-center rounded-[4px] px-2 text-[10px] font-medium text-white shadow-sm",
                PRIMARY_SURFACE,
              )}
            >
              Access Requests
            </span>
            <span className="flex h-full items-center px-2 text-[10px] font-medium">
              Granted Access
            </span>
          </div>
          <div className="flex min-h-0 flex-col gap-2.5">
            <div className="hidden items-center gap-2 @min-[480px]:flex">
              <div className="max-w-md min-w-0 flex-1">
                <div
                  className={cn(
                    "flex h-6 items-center rounded-[3px] border px-2 text-[10.5px]",
                    FIELD_LINE,
                    MUTED_INK,
                  )}
                >
                  <span className="truncate">Search by name, email, or company</span>
                </div>
              </div>
              <div className="w-[140px] shrink-0">
                <div
                  className={cn(
                    "flex h-6 items-center justify-between rounded-[5px] border pr-1.5 pl-2 text-[10.5px]",
                    FIELD_LINE,
                  )}
                >
                  All statuses
                  <Glyph name="chevronDown" className={cn("size-3", MUTED_INK)} />
                </div>
              </div>
            </div>
            <RequestTable />
          </div>
        </div>
      </div>
    </AppShell>
  );
}

const frameworks = [
  { id: "frk_soc2", name: "SOC 2", selected: true },
  { id: "frk_iso27001", name: "ISO 27001", selected: true },
  { id: "frk_hipaa", name: "HIPAA", selected: false },
  { id: "frk_gdpr", name: "GDPR", selected: false },
  { id: "frk_iso42001", name: "ISO 42001", selected: false },
  { id: "frk_pcidss", name: "PCI DSS", selected: false },
  { id: "frk_nistcsf", name: "NIST CSF", selected: false },
];

/** Comp AI's organization setup step for choosing compliance frameworks, with the setup illustration. */
export function Onboarding() {
  return (
    <div
      className={cn(
        "@container flex aspect-[16/10] w-full overflow-hidden rounded-[2px] bg-white antialiased",
        FONT,
        INK,
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-9 shrink-0 items-center justify-between px-4 @min-[480px]:h-14 @min-[480px]:px-7">
          <CompLogo className="h-[15px] w-auto @min-[480px]:h-[19px]" />
          <span
            className={cn(
              "flex size-5 items-center justify-center rounded-full text-[9px] @min-[480px]:size-6 @min-[480px]:text-[10px]",
              MUTED_SURFACE,
            )}
          >
            M
          </span>
        </div>
        <div className="flex min-h-0 flex-1 flex-col px-4 pt-1 pb-3 @min-[480px]:px-7 @min-[480px]:pt-2 @min-[480px]:pb-6">
          <div
            className={cn(
              "mb-2.5 h-1 w-full max-w-[180px] shrink-0 overflow-hidden rounded-full @min-[480px]:mb-5",
              MUTED_SURFACE,
            )}
          >
            <div className={cn("h-full w-1/3", PRIMARY_SURFACE)} />
          </div>
          <div className="mb-2.5 @min-[480px]:mb-5">
            <h1 className="mb-1 text-[14px] leading-[18px] font-bold tracking-[-0.01em] @min-[480px]:mb-1.5 @min-[480px]:text-[18px] @min-[480px]:leading-[23px] @min-[700px]:text-[22px] @min-[700px]:leading-7">
              Which compliance frameworks do you need?
            </h1>
            <p
              className={cn(
                "text-[9.5px] leading-[13px] @min-[480px]:text-[11px] @min-[480px]:leading-4 @min-[700px]:text-[12px]",
                MUTED_INK,
              )}
            >
              Our AI will personalize the platform based on your answers.
            </p>
          </div>
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="flex flex-wrap gap-1.5 @min-[480px]:gap-2">
              {frameworks.map((framework) => (
                <span
                  key={framework.id}
                  className={cn(
                    "inline-flex items-center justify-center rounded-[6px] border px-2 py-0.5 text-[9.5px] font-medium @min-[480px]:px-2.5 @min-[480px]:py-1 @min-[480px]:text-[10.5px] @min-[700px]:px-3 @min-[700px]:text-[11.5px]",
                    framework.selected ? cn(PRIMARY_TINT, PRIMARY_LINE, "shadow-sm") : HAIRLINE,
                  )}
                >
                  {framework.name}
                </span>
              ))}
            </div>
          </div>
          <div className="flex shrink-0 justify-end">
            <span
              className={cn(
                "flex h-6 items-center rounded-[3px] px-2.5 text-[10px] font-medium text-white shadow-sm @min-[480px]:h-7 @min-[480px]:px-3.5 @min-[480px]:text-[11.5px]",
                PRIMARY_SURFACE,
              )}
            >
              Continue
            </span>
          </div>
        </div>
      </div>
      <div className="hidden w-1/2 shrink-0 items-end justify-center bg-[#FAFAFA] px-5 py-8 @min-[480px]:flex">
        <svg viewBox="0 0 470 394" fill="none" aria-hidden="true" className="mt-auto h-1/2 w-full">
          {illustration.map((shape) => (
            <path
              key={`${shape.stroke}${shape.d}`}
              d={shape.d}
              fill={shape.fill}
              stroke={shape.stroke}
              strokeOpacity={shape.opacity}
              strokeWidth={shape.width}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
        </svg>
      </div>
    </div>
  );
}

const policyTabs = [
  { label: "Overview", wide: false },
  { label: "Content", wide: false },
  { label: "Mappings", wide: false },
  { label: "Versions", wide: true },
  { label: "Activity", wide: true },
  { label: "Comments", wide: true },
];

function SuggestionActions() {
  return (
    <div className="flex gap-1 rounded-t-[4px] border-b border-[hsl(142_71%_45%_/_0.15)] bg-[hsl(142_71%_45%_/_0.06)] px-2 py-[3px]">
      <span className="rounded-[4px] px-1.5 text-[10px] leading-4 font-medium text-[hsl(142_71%_30%)]">
        {"\u2713"}
      </span>
      <span className="rounded-[4px] px-1.5 text-[10px] leading-4 font-medium text-[hsl(0_84%_45%)]">
        {"\u2715"}
      </span>
      <span className="rounded-[4px] px-1.5 text-[10px] leading-4 font-medium text-[hsl(220_70%_45%)]">
        {"\u270E"}
      </span>
    </div>
  );
}

function SuggestionInsert(props: { children: ReactNode }) {
  return (
    <div className="my-1">
      <SuggestionActions />
      <div className="bg-[hsl(142_71%_45%_/_0.08)] py-1.5 pr-2.5 pl-3.5 shadow-[inset_3px_0_0_hsl(142_71%_45%_/_0.6)]">
        {props.children}
      </div>
    </div>
  );
}

function ToolDone(props: { label: string }) {
  return (
    <div className={cn("flex items-center gap-1.5 text-[9.5px]", FAINT_INK)}>
      <Glyph name="check" className={cn("size-2.5", PRIMARY_FAINT_INK)} strokeWidth={3} />
      <span>{props.label}</span>
    </div>
  );
}

function PolicyAssistant() {
  return (
    <div className="hidden min-w-[200px] flex-[3] @min-[600px]:flex">
      <div
        className={cn(
          "flex h-full w-full flex-col overflow-hidden rounded-[5px] border bg-white shadow-sm",
          HAIRLINE,
        )}
      >
        <div
          className={cn(
            "flex shrink-0 items-center justify-between px-2.5 py-1.5",
            PRIMARY_SURFACE,
            ON_PRIMARY,
          )}
        >
          <span className="text-[10.5px] leading-[14px] font-semibold">AI Assistant</span>
          <Glyph name="close" className="size-3 opacity-70" />
        </div>
        <div className="flex min-h-0 flex-1 flex-col justify-end gap-2 overflow-hidden p-2.5">
          <div className="flex justify-end">
            <div
              className={cn(
                "rounded-[12px] rounded-br-[3px] px-2.5 py-1.5 text-[10px] leading-[14px]",
                PRIMARY_SURFACE,
                ON_PRIMARY,
              )}
            >
              Add a section covering third-party vendor access controls.
            </div>
          </div>
          <div className="flex flex-col gap-1.5 text-[10px] leading-[15px]">
            <div className="hidden @min-[700px]:block">
              <ToolDone label="Fetched vendors" />
            </div>
            <p>I added a Third-Party Vendor Access section based on your vendors.</p>
            <ToolDone label="Policy updated" />
          </div>
        </div>
        <div className={cn("shrink-0 border-t px-2.5 py-2", HAIRLINE)}>
          <div className={cn("flex flex-col rounded-[5px] border shadow-xs", FIELD_LINE)}>
            <span className={cn("px-2 pt-1.5 text-[10px]", MUTED_INK)}>
              Let me know what to edit...
            </span>
            <div className="flex justify-end p-1">
              <span
                className={cn(
                  "flex size-5 items-center justify-center rounded-[4px]",
                  PRIMARY_SURFACE,
                  ON_PRIMARY,
                )}
              >
                <Glyph name="enter" className="size-3" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SuggestionsTopBar() {
  return (
    <div
      className={cn(
        "mx-2.5 flex items-center justify-between gap-2 rounded-[7px] border bg-white p-1 shadow-[0_2px_8px_hsl(0_0%_0%_/_0.1),0_0_0_1px_hsl(0_0%_0%_/_0.04)]",
        HAIRLINE,
      )}
    >
      <div className="flex items-center">
        <span className="flex size-5 items-center justify-center">
          <Glyph name="chevronUp" className="size-3" />
        </span>
        <span className="flex size-5 items-center justify-center">
          <Glyph name="chevronDown" className="size-3" />
        </span>
        <span className={cn("ml-1 text-[10.5px] tabular-nums", MUTED_INK)}>1/2</span>
      </div>
      <div className="flex items-center gap-1">
        <span
          className={cn(
            "flex h-5 items-center rounded-[4px] px-2 text-[9.5px] font-medium whitespace-nowrap",
            PRIMARY_SURFACE,
            ON_PRIMARY,
          )}
        >
          Accept all
        </span>
        <span
          className={cn(
            "flex h-5 items-center rounded-[4px] border bg-white px-2 text-[9.5px] font-medium whitespace-nowrap",
            HAIRLINE,
          )}
        >
          Reject all
        </span>
        <span className={cn("mx-0.5 h-3.5 w-px", HAIRLINE_FILL)} />
        <span className="flex size-5 items-center justify-center">
          <Glyph name="close" className="size-2.5" />
        </span>
      </div>
    </div>
  );
}

function Bullet(props: { children: string }) {
  return (
    <li className="relative pl-3">
      <span className="absolute top-[6px] left-0 size-1 rounded-full bg-[oklch(0.145_0_0)]" />
      {props.children}
    </li>
  );
}

/** Comp AI's policy Content tab mid-review: AI Assistant side panel and inline suggested changes. */
export function AiPolicyEditor() {
  return (
    <AppShell active="compliance">
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden px-2.5 pt-1.5 @min-[480px]:px-4 @min-[480px]:pt-2.5">
        <div
          className={cn(
            "hidden items-center gap-1 text-[10px] leading-[14px] @min-[700px]:flex",
            MUTED_INK,
          )}
        >
          <span>Policies</span>
          <Glyph name="chevronRight" className="size-2.5" />
          <span className={cn("truncate", INK)}>Access Control Policy</span>
        </div>
        <div className="flex shrink-0 items-center justify-between gap-2 pt-0.5 pb-2">
          <div className="flex min-w-0 items-center gap-2">
            <h1 className="truncate text-[14px] leading-5 font-semibold tracking-tight @min-[480px]:text-[15px]">
              Access Control Policy
            </h1>
            <span className={cn(BADGE, WARNING_SOFT)}>Draft</span>
          </div>
          <span className={cn("p-1", MUTED_INK)}>
            <Glyph name="settings" className="size-3" />
          </span>
        </div>
        <div className="hidden shrink-0 shadow-[inset_0_-1px_0_0_oklch(0.94_0_0)] @min-[480px]:flex">
          {policyTabs.map((tab) => (
            <span
              key={tab.label}
              className={cn(
                "relative px-2.5 py-1.5 text-[10.5px] font-medium",
                tab.label === "Content" ? INK : SOFT_INK,
                tab.wide && "hidden @min-[600px]:block",
              )}
            >
              {tab.label}
              {tab.label === "Content" ? (
                <span className={cn("absolute inset-x-0 bottom-0 h-[2px]", PRIMARY_SURFACE)} />
              ) : null}
            </span>
          ))}
        </div>
        <div className="hidden shrink-0 items-center justify-between gap-2 pt-2.5 @min-[480px]:flex">
          <div className={cn("inline-flex h-6 items-center rounded-[5px] p-[2px]", MUTED_SURFACE)}>
            <span
              className={cn(
                "flex h-full items-center rounded-[4px] bg-white px-2 text-[10.5px] font-medium shadow-sm",
                INK,
              )}
            >
              Editor View
            </span>
            <span
              className={cn("flex h-full items-center px-2 text-[10.5px] font-medium", SOFT_INK)}
            >
              PDF View
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span
              className={cn(
                "hidden h-6 w-[112px] items-center justify-between rounded-[4px] border bg-white px-1.5 @min-[600px]:flex",
                FIELD_LINE,
              )}
            >
              <span className="flex items-center gap-1">
                <Glyph name="file" className="size-3" />
                <span className="text-[10px]">v1</span>
                <span
                  className={cn(
                    "rounded-[3px] border px-1 text-[8.5px] leading-3 font-semibold",
                    WARNING_SOFT,
                  )}
                >
                  Draft
                </span>
              </span>
              <Glyph name="chevronDown" className="size-3 opacity-50" />
            </span>
            <span className={cn(SHELL_BUTTON, PRIMARY_SURFACE, ON_PRIMARY)}>
              <Glyph name="upload" className="size-3" />
              Publish
            </span>
            <span className={cn(SHELL_BUTTON, PRIMARY_SURFACE, ON_PRIMARY)}>
              <Glyph name="wand" className="size-3" />
              AI Assistant
            </span>
          </div>
        </div>
        <div className="flex min-h-0 flex-1 gap-3 pt-1 pb-2.5 @min-[480px]:pt-2.5">
          <div className="min-w-0 flex-[7] overflow-hidden">
            <SuggestionsTopBar />
            <div className="px-3 pt-2.5 text-[10px] leading-[15px]">
              <h2 className="mb-1.5 text-[12px] leading-4 font-semibold">Access Reviews</h2>
              <SuggestionInsert>
                <p>
                  Access is reviewed quarterly by system owners, including vendor and contractor
                  accounts.
                </p>
              </SuggestionInsert>
              <p className="mb-2 bg-[hsl(0_84%_60%_/_0.08)] py-1.5 pr-2.5 pl-3.5 line-through opacity-70 shadow-[inset_3px_0_0_hsl(0_84%_60%_/_0.9)]">
                Access is reviewed quarterly by system owners.
              </p>
              <SuggestionInsert>
                <h2 className="mb-0.5 text-[12px] leading-4 font-semibold">
                  Third-Party Vendor Access
                </h2>
                <p>Vendors get the minimum access they need, approved by the Security Lead.</p>
                <ul className="mt-1 ml-2 flex flex-col gap-0.5">
                  <Bullet>AWS: production access limited to named engineers</Bullet>
                  <Bullet>GitHub: SSO and MFA required for all collaborators</Bullet>
                </ul>
              </SuggestionInsert>
            </div>
          </div>
          <PolicyAssistant />
        </div>
      </div>
    </AppShell>
  );
}
