import type { ReactNode } from "react";

import { cn } from "~/lib/cn";

const UI = "[font-family:-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif]";
const MONO = "[font-family:Menlo,Consolas,'Courier_New',monospace]";
const SHIMMER =
  "bg-[linear-gradient(90deg,#14141499_0%,#14141499_25%,#141414_60%,#14141499_75%,#14141499_100%)] bg-[length:200%_100%] bg-[position:35%_0] bg-clip-text text-transparent";
const ELEVATION_RAISED =
  "shadow-[0_2px_4px_rgba(0,0,0,0.04),0_1px_2px_-1px_rgba(0,0,0,0.08),0_0_0_0.5px_rgba(0,0,0,0.12)]";
const INPUT_RING_ACTIVE = "shadow-[inset_0_0_0_1px_#1414141F]";

type IconProps = { size?: number; className?: string };

function Glyph(props: IconProps & { children: ReactNode; viewBox?: string }) {
  const size = props.size ?? 14;
  return (
    <svg
      width={size}
      height={size}
      viewBox={props.viewBox ?? "0 0 24 24"}
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0", props.className)}
    >
      {props.children}
    </svg>
  );
}

function Stroke(props: { d: string }) {
  return (
    <path
      d={props.d}
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

function HomeIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <Stroke d="M21.5 9.30119L12.9314 3.16679C12.5963 2.92691 12.4288 2.80697 12.246 2.76058C12.0845 2.71961 11.9154 2.71961 11.754 2.76058C11.5712 2.80697 11.4037 2.92691 11.0686 3.16679L2.5 9.30119" />
      <Stroke d="M19.25 7.69037V17.05C19.25 18.1701 19.25 18.7301 19.032 19.158C18.8403 19.5343 18.5343 19.8403 18.158 20.032C17.7302 20.25 17.1701 20.25 16.05 20.25H7.95C6.82989 20.25 6.26984 20.25 5.84202 20.032C5.46569 19.8403 5.15973 19.5343 4.96799 19.158C4.75 18.7301 4.75 18.1701 4.75 17.05V7.69039" />
      <Stroke d="M14.25 20V16C14.25 15.7678 14.25 15.6517 14.2404 15.554C14.1468 14.6044 13.3956 13.8532 12.446 13.7596C12.3483 13.75 12.2322 13.75 12 13.75C11.7678 13.75 11.6517 13.75 11.554 13.7596C10.6044 13.8532 9.85315 14.6044 9.75963 15.554C9.75 15.6517 9.75 15.7678 9.75 16V20" />
    </Glyph>
  );
}

function PlusIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <Stroke d="M12 6.75V12M12 12V17.25M12 12H6.75M12 12H17.25" />
    </Glyph>
  );
}

function CrossIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <Stroke d="M7.75 7.75L16.25 16.25M16.25 7.75L7.75 16.25" />
    </Glyph>
  );
}

function GearIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <Stroke d="M7.878 5.21415L7.17474 5.05186C6.58003 4.91462 5.95657 5.09343 5.525 5.525C5.09343 5.95657 4.91462 6.58003 5.05186 7.17474L5.21415 7.878C5.40122 8.6886 5.06696 9.53036 4.37477 9.99182L3.51965 10.5619C3.03881 10.8825 2.75 11.4221 2.75 12C2.75 12.5779 3.03881 13.1175 3.51965 13.4381L4.37477 14.0082C5.06696 14.4696 5.40122 15.3114 5.21415 16.122L5.05186 16.8253C4.91462 17.42 5.09343 18.0434 5.525 18.475C5.95657 18.9066 6.58003 19.0854 7.17474 18.9481L7.878 18.7858C8.6886 18.5988 9.53036 18.933 9.99182 19.6252L10.5619 20.4804C10.8825 20.9612 11.4221 21.25 12 21.25C12.5779 21.25 13.1175 20.9612 13.4381 20.4804L14.0082 19.6252C14.4696 18.933 15.3114 18.5988 16.122 18.7858L16.8253 18.9481C17.42 19.0854 18.0434 18.9066 18.475 18.475C18.9066 18.0434 19.0854 17.42 18.9481 16.8253L18.7858 16.122C18.5988 15.3114 18.933 14.4696 19.6252 14.0082L20.4804 13.4381C20.9612 13.1175 21.25 12.5779 21.25 12C21.25 11.4221 20.9612 10.8825 20.4804 10.5619L19.6252 9.99182C18.933 9.53036 18.5988 8.6886 18.7858 7.878L18.9481 7.17473C19.0854 6.58003 18.9066 5.95657 18.475 5.525C18.0434 5.09343 17.42 4.91462 16.8253 5.05186L16.122 5.21415C15.3114 5.40122 14.4696 5.06696 14.0082 4.37477L13.4381 3.51965C13.1175 3.03881 12.5779 2.75 12 2.75C11.4221 2.75 10.8825 3.03881 10.5619 3.51965L9.99182 4.37477C9.53036 5.06696 8.6886 5.40122 7.878 5.21415Z" />
      <Stroke d="M14.75 12C14.75 13.5188 13.5188 14.75 12 14.75C10.4812 14.75 9.25 13.5188 9.25 12C9.25 10.4812 10.4812 9.25 12 9.25C13.5188 9.25 14.75 10.4812 14.75 12Z" />
    </Glyph>
  );
}

function FolderIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <Stroke d="M2.75 5.75V17.25C2.75 18.3546 3.64543 19.25 4.75 19.25H19.25C20.3546 19.25 21.25 18.3546 21.25 17.25V8.75C21.25 7.64543 20.3546 6.75 19.25 6.75H13.0704C12.4017 6.75 11.7772 6.4158 11.4063 5.8594L10.5937 4.6406C10.2228 4.0842 9.59834 3.75 8.92963 3.75H4.75C3.64543 3.75 2.75 4.64543 2.75 5.75Z" />
    </Glyph>
  );
}

function FolderAddIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <Stroke d="M11.25 19.25H4.75C3.64543 19.25 2.75 18.3546 2.75 17.25V5.75C2.75 4.64543 3.64543 3.75 4.75 3.75H8.92963C9.59834 3.75 10.2228 4.0842 10.5937 4.6406L11.4063 5.8594C11.7772 6.4158 12.4017 6.75 13.0704 6.75H19.25C20.3546 6.75 21.25 7.64543 21.25 8.75V10.25" />
      <Stroke d="M18 13.75V17V20.25" />
      <Stroke d="M14.75 17H18H21.25" />
    </Glyph>
  );
}

function ComputerUseIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <Stroke d="M18.25 3.75H5.75C4.64543 3.75 3.75 4.64543 3.75 5.75V18.25C3.75 19.3546 4.64543 20.25 5.75 20.25H18.25C19.3546 20.25 20.25 19.3546 20.25 18.25V5.75C20.25 4.64543 19.3546 3.75 18.25 3.75Z" />
      <Stroke d="M10.3833 16.15L7.97434 8.92302C7.7789 8.33671 8.3367 7.7789 8.92302 7.97434L16.15 10.3833C16.854 10.618 16.8261 11.6232 16.1102 11.8184L13.1516 12.6253C12.8954 12.6952 12.6952 12.8954 12.6253 13.1516L11.8184 16.1102C11.6232 16.8261 10.618 16.854 10.3833 16.15Z" />
    </Glyph>
  );
}

function BranchIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <circle cx="6.5" cy="6" r="2.25" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="6.5" cy="18" r="2.25" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="17.5" cy="6" r="2.25" stroke="currentColor" strokeWidth="1.5" />
      <Stroke d="M6.5 8.25V15.75" />
      <Stroke d="M17.5 8.25V10C17.5 11.1046 16.6046 12 15.5 12H8.5C7.39543 12 6.5 12.8954 6.5 14V15.75" />
    </Glyph>
  );
}

function CodexIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M9.37088 2.18576C11.1759 1.70239 13.0087 2.19059 14.3229 3.32227C16.0284 2.99798 17.8626 3.49276 19.1849 4.81496C20.5066 6.13684 21 7.96945 20.6766 9.67409C21.8096 10.9886 22.2977 12.823 21.8141 14.629C21.3301 16.4355 19.9888 17.7788 18.35 18.3506C17.7783 19.9889 16.4362 21.3295 14.6302 21.8138C12.8243 22.2976 10.9899 21.8091 9.67535 20.6763C7.97048 21.0002 6.13741 20.5067 4.81526 19.1846C3.49332 17.8624 2.99758 16.0289 3.32161 14.3235C2.18976 13.0088 1.70243 11.1746 2.18606 9.36962C2.67009 7.56414 4.00987 6.21916 5.64825 5.647C6.22058 4.009 7.56548 2.66963 9.37088 2.18576ZM12.9805 13.4704C12.4393 13.4707 12.0002 13.9097 12.0001 14.4509C12.0001 14.9922 12.4392 15.4311 12.9805 15.4313H15.9219C16.4633 15.4313 16.9023 14.9924 16.9023 14.4509C16.9022 13.9095 16.4633 13.4704 15.9219 13.4704H12.9805ZM9.40918 9.04408C9.13045 8.58016 8.52809 8.42952 8.06394 8.70801C7.60003 8.98663 7.44965 9.5891 7.72787 10.0533L8.89502 11.9998L7.72787 13.9463C7.44943 14.4104 7.60008 15.0128 8.06394 15.2915C8.52819 15.5701 9.13053 15.4196 9.40918 14.9555L10.8798 12.5044C11.0661 12.1939 11.0661 11.8057 10.8798 11.4952L9.40918 9.04408Z"
      />
    </Glyph>
  );
}

function ArrowUpIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <Stroke d="M12 20.25V4.5" />
      <Stroke d="M5.75 10L12 3.75L18.25 10" />
    </Glyph>
  );
}

function ChevronDownIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <Stroke d="M5.75 9.5L12 15.75L18.25 9.5" />
    </Glyph>
  );
}

function ChevronRightIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <Stroke d="M9.5 18.25L15.75 12L9.5 5.75" />
    </Glyph>
  );
}

function ChangesIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <Stroke d="M9.25 10.5H14.75M12 7.75V13.25" />
      <Stroke d="M9.25 16L14.75 16" />
      <Stroke d="M20.25 18.25V5.75C20.25 4.64543 19.3546 3.75 18.25 3.75H5.75C4.64543 3.75 3.75 4.64543 3.75 5.75V18.25C3.75 19.3546 4.64543 20.25 5.75 20.25H18.25C19.3546 20.25 20.25 19.3546 20.25 18.25Z" />
    </Glyph>
  );
}

function PlanningIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <Stroke d="M11.75 7.75H20.25" />
      <Stroke d="M5.75 18.25C6.85457 18.25 7.75 17.3546 7.75 16.25C7.75 15.1454 6.85457 14.25 5.75 14.25C4.64543 14.25 3.75 15.1454 3.75 16.25C3.75 17.3546 4.64543 18.25 5.75 18.25Z" />
      <Stroke d="M11.75 16.25H20.25" />
      <Stroke d="M3.75 8.25L5.41667 9.75L8.75 5.25" />
    </Glyph>
  );
}

function ConsoleIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <Stroke d="M4.75 6.75L9.29289 11.2929C9.68342 11.6834 9.68342 12.3166 9.29289 12.7071L4.75 17.25M12.75 17.25H19.25" />
    </Glyph>
  );
}

function ExpandIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <Stroke d="M13.75 3.75H20.25V10.25" />
      <Stroke d="M3.75 13.75V20.25H10.25" />
      <Stroke d="M19.4766 4.52344L13.75 10.25" />
      <Stroke d="M10.25 13.75L4.52344 19.4766" />
    </Glyph>
  );
}

function SidebarRightIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <path d="M15.75 5V19" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path
        d="M2.75 6.75C2.75 5.64543 3.64543 4.75 4.75 4.75H19.25C20.3546 4.75 21.25 5.64543 21.25 6.75V17.25C21.25 18.3546 20.3546 19.25 19.25 19.25H4.75C3.64543 19.25 2.75 18.3546 2.75 17.25V6.75Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </Glyph>
  );
}

function DotsIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <circle cx="3.75" cy="12" r="1.75" fill="currentColor" />
      <circle cx="12" cy="12" r="1.75" fill="currentColor" />
      <circle cx="20.25" cy="12" r="1.75" fill="currentColor" />
    </Glyph>
  );
}

function CheckIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <path
        d="M4.75 12.7768L10 19.25L19.25 4.75"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </Glyph>
  );
}

function TodosIcon(props: IconProps) {
  return (
    <Glyph {...props}>
      <Stroke d="M15.75 20.25H18.25C19.3546 20.25 20.25 19.3546 20.25 18.25V5.75C20.25 4.64543 19.3546 3.75 18.25 3.75H5.75C4.64543 3.75 3.75 4.64543 3.75 5.75V18.25C3.75 19.3546 4.64543 20.25 5.75 20.25H8.25M9 13.0929L11.2327 15.0599L15.14 9.43994" />
    </Glyph>
  );
}

function TypeScriptFileIcon() {
  return (
    <Glyph viewBox="0 0 16 16" className="text-[#1A85D4]">
      <path
        fill="currentColor"
        opacity=".2"
        d="M8 1C2.24 1 1 2.24 1 8s1.24 7 7 7 7-1.24 7-7-1.24-7-7-7"
      />
      <path
        fill="currentColor"
        d="M8.1 9.64h.95c.04.62.28.76 1.28.76s1.2-.14 1.2-.85c0-.66-.2-.85-1.2-1.07-1.79-.38-2.18-.7-2.18-1.86C8.15 5.3 8.54 5 10.31 5c1.67 0 2.04.26 2.07 1.42h-.95c-.02-.43-.23-.53-1.1-.53-1 0-1.22.14-1.22.74 0 .52.22.7 1.24.92 1.76.38 2.15.73 2.15 2 0 1.44-.4 1.75-2.24 1.75-1.8 0-2.18-.3-2.15-1.66m-3 1.57V5.99H3.5v-.9h4.21v.9H6.1v5.22z"
      />
    </Glyph>
  );
}

function ReactFileIcon() {
  return (
    <Glyph viewBox="0 0 16 16" className="text-[#1CA1C7]">
      <path
        fill="currentColor"
        d="M8 6.65c.73 0 1.31.6 1.31 1.35S8.73 9.35 8 9.35 6.69 8.75 6.69 8 7.27 6.65 8 6.65"
      />
      <path
        fill="currentColor"
        fillRule="evenodd"
        clipRule="evenodd"
        d="M8 2.55c1.3-.99 2.59-1.34 3.5-.8.92.55 1.27 1.87 1.08 3.53C14.06 5.94 15 6.9 15 8s-.94 2.06-2.42 2.72c.19 1.65-.16 2.98-1.08 3.52-.91.55-2.2.2-3.5-.8-1.3 1-2.58 1.35-3.5.8-.91-.54-1.27-1.87-1.08-3.52C1.94 10.06 1 9.1 1 8s.94-2.06 2.42-2.72c-.19-1.66.17-2.98 1.08-3.52s2.2-.2 3.5.8M4.26 11.2c-.08 1.34.28 2.03.68 2.26s1.15.22 2.25-.52l.11-.09a12 12 0 0 1-1.24-1.39 11 11 0 0 1-1.8-.41zm7.47-.15q-.83.27-1.79.41-.6.8-1.24 1.4l.11.08c1.1.74 1.86.76 2.25.52.4-.23.76-.92.68-2.26zm-3.04.54a14 14 0 0 1-1.38 0q.34.38.69.7.35-.32.7-.7M8 5.29q-.76 0-1.47.1A13 13 0 0 0 5.07 8a14 14 0 0 0 1.46 2.62 13 13 0 0 0 2.94 0A13 13 0 0 0 10.93 8a14 14 0 0 0-1.46-2.62A13 13 0 0 0 8 5.3M4.64 9.18q-.15.5-.25.96.44.16.94.27a15 15 0 0 1-.7-1.23m6.73 0a15 15 0 0 1-.7 1.23q.5-.11.95-.27a10 10 0 0 0-.25-.96M3.44 6.26C2.27 6.86 1.87 7.53 1.87 8s.4 1.14 1.57 1.74l.13.07q.18-.88.55-1.81a12 12 0 0 1-.55-1.8q-.07.02-.13.06m8.99-.07A12 12 0 0 1 11.88 8q.36.94.55 1.8l.13-.06c1.17-.6 1.56-1.27 1.56-1.74s-.39-1.14-1.56-1.74zm-7.1-.6q-.5.11-.94.27.1.46.25.96a15 15 0 0 1 .69-1.23m5.34 0a15 15 0 0 1 .7 1.23q.14-.5.24-.96-.44-.15-.94-.27M7.18 3.06c-1.09-.74-1.85-.76-2.24-.52s-.76.92-.69 2.26l.01.15a11 11 0 0 1 1.8-.41q.6-.8 1.24-1.4zm3.88-.52c-.4-.24-1.15-.22-2.25.52l-.12.08q.65.6 1.25 1.4.96.15 1.8.41v-.14c.08-1.35-.28-2.04-.68-2.27M8 3.7a10 10 0 0 0-.7.7 14 14 0 0 1 1.4 0 10 10 0 0 0-.7-.7"
      />
    </Glyph>
  );
}

const MATRIX_SWEEP = [
  0.2, 0.3, 0.55, 0.88, 0.3, 0.55, 0.88, 0.6, 0.55, 0.88, 0.6, 0.42, 0.88, 0.6, 0.42, 0.25,
];
const MATRIX_ATTENTION = [
  0.18, 0.6, 0.6, 0.18, 0.6, 0.9, 0.9, 0.6, 0.6, 0.9, 0.9, 0.6, 0.18, 0.6, 0.6, 0.18,
];
const MATRIX_CELLS = MATRIX_SWEEP.map((sweep, cell) => ({
  id: `cell-${String(cell)}`,
  sweep,
  attention: MATRIX_ATTENTION[cell] ?? sweep,
}));

function Matrix(props: { attention?: boolean; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid shrink-0 grid-cols-[repeat(4,4px)] grid-rows-[repeat(4,4px)]",
        props.className,
      )}
    >
      {MATRIX_CELLS.map((cell) => (
        <span
          key={cell.id}
          className="size-[2px] place-self-center rounded-full bg-current"
          style={{ opacity: props.attention ? cell.attention : cell.sweep }}
        />
      ))}
    </span>
  );
}

function StatusDot(props: { className: string }) {
  return <span className={cn("block size-1.5 shrink-0 rounded-full", props.className)} />;
}

function IconButton(props: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "grid size-6 shrink-0 place-items-center rounded-[6px] text-[#141414BD]",
        props.className,
      )}
    >
      {props.children}
    </span>
  );
}

function SubmitButton() {
  return (
    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#141414] text-[#FCFCFC]">
      <ArrowUpIcon />
    </span>
  );
}

function Checkbox(props: { checked: boolean }) {
  if (props.checked) {
    return (
      <span className="grid size-4 shrink-0 place-items-center rounded-[6px] bg-[#2778C1] text-[#FCFCFC]">
        <CheckIcon size={12} />
      </span>
    );
  }
  return (
    <span className="size-4 shrink-0 rounded-[6px] bg-[#F3F3F3] shadow-[inset_0_0_0_1px_#1414141F]" />
  );
}

type ThreadTab = {
  title: string;
  initial: string;
  working: boolean;
  active: boolean;
};

function TrafficLights() {
  return (
    <span className="absolute top-[14px] left-[14px] flex gap-2">
      <span className="size-3 rounded-full bg-[#FF5F57] shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.12)]" />
      <span className="size-3 rounded-full bg-[#FEBC2E] shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.12)]" />
      <span className="size-3 rounded-full bg-[#28C840] shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.12)]" />
    </span>
  );
}

function ThreadTabIdentity(props: { tab: ThreadTab }) {
  if (props.tab.working) return <Matrix />;
  return (
    <>
      <span className="grid size-full place-items-center rounded-[4px] border-[0.5px] border-[#1414141F] bg-[#14141424] text-[11px] leading-none text-[#141414BD]">
        {props.tab.initial}
      </span>
      <StatusDot className="absolute -top-0.5 -right-0.5 bg-[#007041]" />
    </>
  );
}

function Titlebar(props: { homeActive: boolean; tabs: readonly ThreadTab[] }) {
  return (
    <div className="flex h-9 shrink-0 items-center gap-1.5 pt-2 pr-3 pl-[84px]">
      <div className="flex h-7 min-w-0 flex-1 items-center gap-1.5">
        <span
          className={cn(
            "flex h-7 shrink-0 items-center rounded-[6px] px-2.5",
            props.homeActive && "bg-[#14141414]",
          )}
        >
          <span className="grid size-4 place-items-center text-[#141414BD]">
            <HomeIcon />
          </span>
        </span>
        <div className="min-w-0 flex-1 overflow-hidden">
          <div className="flex items-center gap-[13.5px] @max-sm:[mask-image:linear-gradient(to_left,transparent,black_24px)]">
            {props.tabs.map((tab, index) => (
              <span key={tab.title} className="contents">
                {index > 0 && !tab.active && !props.tabs[index - 1]?.active ? (
                  <span className="-mx-[6.75px] flex w-0 shrink-0 items-center justify-center self-stretch">
                    <span className="h-3 w-[1.5px] shrink-0 rounded-full bg-[#1414141F]" />
                  </span>
                ) : null}
                <span
                  className={cn(
                    "relative flex h-7 w-[224px] min-w-7 shrink items-center gap-1.5 overflow-hidden rounded-[6px] px-1.5",
                    tab.active && "bg-[#14141414]",
                  )}
                >
                  <span className="relative grid size-4 shrink-0 place-items-center text-[#141414BD]">
                    <ThreadTabIdentity tab={tab} />
                  </span>
                  <span
                    className={cn(
                      "min-w-0 flex-1 truncate leading-4 @max-sm:hidden",
                      tab.active ? "text-[#141414]" : "text-[#141414BD]",
                    )}
                  >
                    {tab.title}
                  </span>
                  <span
                    className={cn(
                      "grid h-full w-4 shrink-0 place-items-center text-[#141414BD] @max-sm:hidden",
                      !tab.active && "opacity-0",
                    )}
                  >
                    <CrossIcon size={12} />
                  </span>
                </span>
              </span>
            ))}
          </div>
        </div>
        <span className="grid size-7 shrink-0 place-items-center rounded-[6px] text-[#141414BD]">
          <PlusIcon />
        </span>
      </div>
      <div className="ml-auto flex shrink-0 items-center">
        <IconButton>
          <StatusDot className="bg-[#007041]" />
        </IconButton>
        <IconButton>
          <GearIcon />
        </IconButton>
      </div>
    </div>
  );
}

function Window(props: { homeActive: boolean; tabs: readonly ThreadTab[]; children: ReactNode }) {
  return (
    <div
      className={cn(
        "@container relative flex aspect-[16/10] w-full flex-col overflow-hidden rounded-[12px] bg-[#F3F3F3] text-[13px] leading-[18px] text-[#141414] antialiased shadow-[0_0_0_0.5px_rgba(0,0,0,0.12)]",
        UI,
      )}
    >
      <TrafficLights />
      <Titlebar homeActive={props.homeActive} tabs={props.tabs} />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col p-2">
        <div
          className={cn(
            "flex min-h-0 min-w-0 flex-1 overflow-hidden rounded-[10px] bg-[#FCFCFC]",
            ELEVATION_RAISED,
          )}
        >
          {props.children}
        </div>
      </div>
    </div>
  );
}

function UserMessage(props: { children: ReactNode }) {
  return (
    <div className="w-full shrink-0 rounded-[12px] bg-[#F3F3F3] px-3 py-2 text-[14px] leading-[21px] [overflow-wrap:anywhere] shadow-[inset_0_0_0_1px_#14141414]">
      {props.children}
    </div>
  );
}

function InlineCode(props: { children: ReactNode }) {
  return (
    <code className={cn("rounded-[6px] bg-[#14141414] p-[2px] text-[0.9em]", MONO)}>
      {props.children}
    </code>
  );
}

function AssistantProse(props: { children: ReactNode }) {
  return <p className="shrink-0 px-[11px] text-[14px] leading-[1.6]">{props.children}</p>;
}

function DiffStats(props: { added?: number; removed?: number }) {
  if (props.added === undefined && props.removed === undefined) return null;
  return (
    <span className="ml-1 inline-flex shrink-0 gap-1 tabular-nums">
      {props.added === undefined ? null : <span className="text-[#007041]">+{props.added}</span>}
      {props.removed === undefined ? null : (
        <span className="text-[#BE1744]">-{props.removed}</span>
      )}
    </span>
  );
}

function ToolCallLine(props: {
  verb: string;
  detail: string;
  added?: number;
  removed?: number;
  running?: boolean;
}) {
  return (
    <div className="flex min-h-6 w-fit max-w-full min-w-0 items-center gap-1 overflow-hidden px-[11px] text-[14px] leading-[21px] whitespace-nowrap">
      <span className={cn("shrink-0", props.running ? SHIMMER : "text-[#141414BD]")}>
        {props.verb}
      </span>
      <span className="min-w-0 truncate text-[#14141499] tabular-nums">{props.detail}</span>
      <DiffStats added={props.added} removed={props.removed} />
    </div>
  );
}

function WorkGroupHeader(props: { verb: string; detail: string; running?: boolean }) {
  return (
    <div className="flex min-h-6 w-fit max-w-full min-w-0 shrink-0 items-center gap-1 overflow-hidden px-[11px] text-[14px] leading-[21px] whitespace-nowrap text-[#14141499]">
      <span className={cn("shrink-0 tabular-nums", props.running && SHIMMER)}>{props.verb}</span>
      <span aria-hidden="true">·</span>
      <span className="min-w-0 truncate tabular-nums">{props.detail}</span>
      {props.running ? null : (
        <span className="grid size-3 shrink-0 place-items-center text-[#14141485]">
          <ChevronRightIcon size={12} />
        </span>
      )}
    </div>
  );
}

type ReceiptFile = { name: string; react: boolean; added: number; removed: number };

const RECEIPT_FILES: readonly ReceiptFile[] = [
  { name: "queue-tray.tsx", react: true, added: 6, removed: 1 },
  { name: "submission.ts", react: false, added: 1, removed: 2 },
  { name: "composer.tsx", react: true, added: 24, removed: 9 },
];

function ChangeReceipt() {
  return (
    <section className="w-full min-w-0 shrink-0 overflow-hidden rounded-[10px] bg-[#F3F3F3] shadow-[inset_0_0_0_1px_#1414141F]">
      <header className="flex min-h-7 items-center gap-1.5 px-3 pt-1.5">
        <span className="min-w-0 flex-1 truncate text-[12px] leading-4 text-[#141414BD]">
          3 Files Changed
        </span>
        <span className="flex h-6 shrink-0 items-center rounded-[6px] px-2 text-[12px] text-[#141414BD]">
          Review
        </span>
      </header>
      <div className="flex min-w-0 flex-col px-1.5 pb-1.5">
        {RECEIPT_FILES.map((file) => (
          <div
            key={file.name}
            className="flex min-h-7 w-full min-w-0 items-center gap-1.5 rounded-[6px] px-2"
          >
            {file.react ? <ReactFileIcon /> : <TypeScriptFileIcon />}
            <span className="min-w-0 flex-1 truncate text-[12px] leading-4">{file.name}</span>
            <span
              className={cn(
                "ml-auto inline-flex shrink-0 items-center gap-1.5 text-[12px] leading-4 tabular-nums",
                MONO,
              )}
            >
              <span className="text-[#007041]">+{file.added}</span>
              <span className="text-[#BE1744]">−{file.removed}</span>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

function QueueTray() {
  return (
    <section className="flex min-w-0 flex-col overflow-hidden rounded-[12px] bg-[#FCFCFC] shadow-[0_0_8px_2px_rgba(0,0,0,0.024),inset_0_0_0_1px_#1414141F]">
      <header className="flex min-w-0 items-center gap-2 px-3 pt-2">
        <span className="text-[#141414BD] tabular-nums">1 Queued</span>
        <span className="flex-1" />
        <span className="flex h-6 shrink-0 items-center rounded-[6px] px-2 text-[12px] text-[#141414BD]">
          Start All
        </span>
        <IconButton>
          <ChevronDownIcon />
        </IconButton>
      </header>
      <div className="flex min-w-0 flex-col px-3 py-[2px]">
        <div className="-mx-1.5 flex min-h-7 min-w-0 items-center rounded-[6px] px-1.5">
          <span className="min-w-0 flex-1 truncate">
            Then run the full composer suite and fix any snapshot drift
          </span>
        </div>
      </div>
    </section>
  );
}

function ThreadComposer() {
  return (
    <div className="absolute inset-x-4 bottom-3 flex min-w-0 flex-col gap-2">
      <QueueTray />
      <div className={cn("min-w-0 overflow-hidden rounded-[8px] bg-[#F3F3F3]", INPUT_RING_ACTIVE)}>
        <div className="flex min-w-0 flex-col">
          <p className="truncate px-3 pt-2 text-[14px] leading-5">
            Rename the hint so it matches the button label
            <span className="ml-px inline-block h-4 w-px translate-y-[3px] bg-[#141414]" />
          </p>
          <div className="flex min-w-0 items-center gap-2 px-2.5 py-1.5">
            <IconButton>
              <PlusIcon />
            </IconButton>
            <span className="shrink-0 text-[12px] leading-4 text-[#141414BD]">Fusion · Medium</span>
            <span className="min-w-0 flex-1 truncate text-[11px] leading-[14px] tracking-[0.07px] text-[#1414145C]">
              ⏎ queues · ⌘⏎ sends now
            </span>
            <SubmitButton />
          </div>
        </div>
      </div>
    </div>
  );
}

function ThreadColumn() {
  return (
    <div className="relative mx-auto flex h-full min-w-0 flex-1 flex-col">
      <div className="mx-auto flex h-full w-full max-w-[796px] min-w-0 flex-col px-2 py-3">
        <div className="flex min-h-0 flex-1 flex-col justify-end overflow-hidden px-2 pb-[148px]">
          <UserMessage>
            Make Enter mean the same thing in every state. While a run is in flight it should queue
            the message, not interrupt it.
          </UserMessage>
          <div className="h-3 shrink-0" />
          <WorkGroupHeader verb="Explored" detail="5 steps" />
          <div className="h-2 shrink-0" />
          <AssistantProse>
            The thread composer only queues while a run is in flight, so Enter means two different
            things. I&rsquo;ll make it always enqueue and let an idle drain send it.
          </AssistantProse>
          <div className="h-2 shrink-0" />
          <WorkGroupHeader verb="Edited" detail="4 steps" />
          <div className="h-2 shrink-0" />
          <AssistantProse>
            <InlineCode>shouldQueueThreadPrompt</InlineCode> no longer checks for a running turn. An
            idle thread drains the queue at once, so Enter still reads as a plain send; a busy one
            holds the message until the turn settles. ⌘⏎ skips the line.
          </AssistantProse>
          <div className="h-3 shrink-0" />
          <ChangeReceipt />
          <div className="h-3 shrink-0" />
          <UserMessage>Also cover editing a queued message in the tests.</UserMessage>
          <div className="h-3 shrink-0" />
          <div className="flex min-w-0 shrink-0 flex-col gap-1 py-[2px]">
            <WorkGroupHeader verb="Running" detail="3 steps" running />
            <div className="flex min-w-0 flex-col justify-end gap-1.5 pt-1.5">
              <ToolCallLine verb="Read" detail="packages/app/src/composer/queue-store.test.ts" />
              <ToolCallLine
                verb="Edited"
                detail="packages/app/src/composer/submission.test.ts"
                added={18}
              />
              <ToolCallLine
                verb="Running"
                detail="pnpm --filter @honk/app test submission"
                running
              />
            </div>
            <div className="flex flex-col px-[11px]">
              <pre
                className={cn(
                  "m-0 overflow-hidden bg-[#F3F3F3] text-[12px] leading-5 [overflow-wrap:anywhere] whitespace-pre-wrap text-[#141414]",
                  MONO,
                )}
              >
                {" ✓ src/composer/submission.test.ts (14 tests) 38ms"}
              </pre>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 mx-auto h-0 w-full max-w-[796px] px-2">
        <div className="relative h-0">
          <ThreadComposer />
        </div>
      </div>
    </div>
  );
}

const TOKEN_TONES = {
  k: "text-[#A30034]",
  f: "text-[#CD4500]",
  t: "text-[#005293]",
  p: "text-[#654DC0]",
  s: "text-[#7565CC]",
  c: "text-[#14141499]",
  u: "text-[#141414BD]",
};

type TokenTone = keyof typeof TOKEN_TONES;
type Token = readonly [text: string, tone?: TokenTone | "", marked?: boolean];
type DiffRow =
  | { kind: "gap"; id: string; label: string }
  | {
      kind: "context" | "addition" | "deletion";
      id: string;
      before?: number;
      after?: number;
      code: readonly Token[];
    };

const SUBMISSION_DIFF: readonly DiffRow[] = [
  { kind: "gap", id: "s-gap-1", label: "11 unmodified lines" },
  {
    kind: "context",
    id: "s-12",
    before: 12,
    after: 12,
    code: [
      ["export", "k"],
      [" "],
      ["function", "k"],
      [" "],
      ["shouldQueueThreadPrompt", "f"],
      ["(input: {", "u"],
    ],
  },
  {
    kind: "context",
    id: "s-13",
    before: 13,
    after: 13,
    code: [
      ["  "],
      ["readonly", "k"],
      [" "],
      ["ownsQueue", "p"],
      [": ", "u"],
      ["boolean", "t"],
      [";", "u"],
    ],
  },
  {
    kind: "deletion",
    id: "s-14d",
    before: 14,
    code: [
      ["  "],
      ["readonly", "k"],
      [" "],
      ["isRunning", "p"],
      [": ", "u"],
      ["boolean", "t"],
      [";", "u"],
    ],
  },
  {
    kind: "context",
    id: "s-15",
    before: 15,
    after: 14,
    code: [
      ["  "],
      ["readonly", "k"],
      [" "],
      ["sendNow", "p"],
      [": ", "u"],
      ["boolean", "t"],
      [";", "u"],
    ],
  },
  {
    kind: "context",
    id: "s-16",
    before: 16,
    after: 15,
    code: [
      ["}): ", "u"],
      ["boolean", "t"],
      [" {", "u"],
    ],
  },
  {
    kind: "deletion",
    id: "s-17d",
    before: 17,
    code: [
      ["  "],
      ["return", "k"],
      [" input."],
      ["ownsQueue", "p"],
      [" "],
      ["&& input.", "", true],
      ["isRunning", "p", true],
      [" ", "", true],
      ["&& !input."],
      ["sendNow", "p"],
      [";", "u"],
    ],
  },
  {
    kind: "addition",
    id: "s-16a",
    after: 16,
    code: [
      ["  "],
      ["return", "k"],
      [" input."],
      ["ownsQueue", "p"],
      [" && !input."],
      ["sendNow", "p"],
      [";", "u"],
    ],
  },
  { kind: "context", id: "s-18", before: 18, after: 17, code: [["}", "u"]] },
  { kind: "gap", id: "s-gap-2", label: "109 unmodified lines" },
];

const COMPOSER_DIFF: readonly DiffRow[] = [
  { kind: "gap", id: "c-gap-1", label: "657 unmodified lines" },
  {
    kind: "context",
    id: "c-658",
    before: 658,
    after: 658,
    code: [
      ["      "],
      ["if", "k"],
      [" (sessionStatus === "],
      ['"idle"', "s"],
      [") "],
      ["tryDrainQueue", "f"],
      ["();", "u"],
    ],
  },
  {
    kind: "context",
    id: "c-659",
    before: 659,
    after: 659,
    code: [["      "], ["return", "k"], [" "], ["true", "k"], [";", "u"]],
  },
  { kind: "context", id: "c-660", before: 660, after: 660, code: [["    }", "u"]] },
  {
    kind: "deletion",
    id: "c-661d",
    before: 661,
    code: [
      ["    "],
      ["if", "k"],
      [" (!"],
      ["shouldQueueThreadPrompt", "f"],
      ["({ ownsQueue, "],
      ["isRunning: isSessionRunning, ", "", true],
      ["sendNow: payload."],
      ["sendNow", "p"],
      [" })) {", "u"],
    ],
  },
  {
    kind: "addition",
    id: "c-661a",
    after: 661,
    code: [
      ["    "],
      ["if", "k"],
      [" (!"],
      ["shouldQueueThreadPrompt", "f"],
      ["({ ownsQueue, sendNow: payload."],
      ["sendNow", "p"],
      [" })) {", "u"],
    ],
  },
  {
    kind: "context",
    id: "c-662",
    before: 662,
    after: 662,
    code: [["      "], ["dispatchPrompt", "f"], ["(", "u"]],
  },
  { kind: "context", id: "c-663", before: 663, after: 663, code: [["        {", "u"]] },
  { kind: "gap", id: "c-gap-2", label: "9 unmodified lines" },
  { kind: "context", id: "c-673", before: 673, after: 673, code: [["    }", "u"]] },
  {
    kind: "deletion",
    id: "c-674d",
    before: 674,
    code: [["    // Running Enter queues; idle Enter sends.", "c"]],
  },
  {
    kind: "addition",
    id: "c-674a",
    after: 674,
    code: [["    // Enter always enqueues; an idle drain makes it feel like a plain send.", "c"]],
  },
  {
    kind: "context",
    id: "c-675",
    before: 675,
    after: 675,
    code: [["    "], ["enqueueThreadMessage", "f"], ["(queueKey, input);", "u"]],
  },
];

const DIFF_ROW_TINT = {
  context: "",
  addition: "bg-[#00AF6624]",
  deletion: "bg-[#FF617B38]",
};
const DIFF_GUTTER_EDGE = {
  context: "",
  addition: "shadow-[inset_2px_0_0_#65A88C]",
  deletion: "shadow-[inset_2px_0_0_#D7738E]",
};
const DIFF_INDICATOR = {
  context: { glyph: "", tone: "" },
  addition: { glyph: "+", tone: "text-[#1F8A65]" },
  deletion: { glyph: "-", tone: "text-[#B3003F]" },
};

function DiffBody(props: { rows: readonly DiffRow[] }) {
  return (
    <div className={cn("min-w-0 bg-[#FCFCFC] text-[12px] leading-5", MONO)}>
      {props.rows.map((row) => {
        if (row.kind === "gap") {
          return (
            <div
              key={row.id}
              className="flex h-6 items-center bg-[#F3F3F399] pl-[100px] text-[#14141471] italic"
            >
              {row.label}
            </div>
          );
        }
        const indicator = DIFF_INDICATOR[row.kind];
        return (
          <div key={row.id} className={cn("flex h-5 min-w-0", DIFF_ROW_TINT[row.kind])}>
            <span
              className={cn(
                "flex shrink-0 gap-[1ch] pr-1 pl-1 text-right text-[#14141499] tabular-nums",
                DIFF_GUTTER_EDGE[row.kind],
              )}
            >
              <span className="w-9">{row.before ?? ""}</span>
              <span className="w-9">{row.after ?? ""}</span>
            </span>
            <span className={cn("w-4 shrink-0 text-center font-semibold", indicator.tone)}>
              {indicator.glyph}
            </span>
            <span className="min-w-0 overflow-hidden whitespace-pre">
              {row.code.map(([text, tone, marked], index) => (
                <span
                  key={`${row.id}-${String(index)}`}
                  className={cn(tone ? TOKEN_TONES[tone] : "", marked && "bg-[#FF617B57]")}
                >
                  {text}
                </span>
              ))}
            </span>
          </div>
        );
      })}
    </div>
  );
}

type ChangedFile = {
  dir: string;
  name: string;
  added: number;
  removed: number;
  diff?: readonly DiffRow[];
  active?: boolean;
};

const CHANGED_FILES: readonly ChangedFile[] = [
  { dir: "packages/app/src/composer/", name: "queue-tray.tsx", added: 6, removed: 1 },
  { dir: "packages/app/src/composer/", name: "submission.test.ts", added: 18, removed: 0 },
  {
    dir: "packages/app/src/composer/",
    name: "submission.ts",
    added: 1,
    removed: 2,
    diff: SUBMISSION_DIFF,
    active: true,
  },
  {
    dir: "packages/app/src/thread/",
    name: "composer.tsx",
    added: 24,
    removed: 9,
    diff: COMPOSER_DIFF,
  },
];

function ChangesCard(props: { file: ChangedFile }) {
  const file = props.file;
  return (
    <div className="flex min-w-0 shrink-0 flex-col border-b border-[#14141414]">
      <div
        className={cn(
          "flex min-h-6 min-w-0 items-center gap-2 rounded-[6px] px-1.5",
          file.active && "bg-[#14141414]",
        )}
      >
        <Checkbox checked />
        <span className="flex min-w-0 flex-1 items-center gap-2">
          <span className="text-[#1414145C]">
            {file.diff ? <ChevronDownIcon /> : <ChevronRightIcon />}
          </span>
          <span className="flex min-w-0 flex-1 items-baseline overflow-hidden">
            <span className="min-w-0 shrink truncate text-[#141414BD]">{file.dir}</span>
            <span className="shrink-0 whitespace-nowrap text-[#A46700]">{file.name}</span>
          </span>
        </span>
        <span className="inline-flex shrink-0 items-center gap-2">
          <span className="inline-flex gap-2 text-[12px] tabular-nums">
            {file.added > 0 ? <span className="text-[#007041]">+{file.added}</span> : null}
            {file.removed > 0 ? <span className="text-[#BE1744]">-{file.removed}</span> : null}
          </span>
          <span className="w-[1em] text-center text-[#8B5700]">M</span>
        </span>
        <Checkbox checked={false} />
      </div>
      {file.diff ? <DiffBody rows={file.diff} /> : null}
    </div>
  );
}

const WORKBENCH_TABS = [
  { label: "Changes", icon: ChangesIcon, active: true },
  { label: "Plan", icon: PlanningIcon, active: false },
  { label: "Terminal", icon: ConsoleIcon, active: false },
];

function WorkbenchPanel() {
  return (
    <aside className="relative hidden h-full w-[52%] max-w-[560px] min-w-0 shrink-0 flex-col shadow-[inset_1px_0_0_#1414141F] @2xl:flex">
      <div className="flex h-9 min-w-0 shrink-0 items-center shadow-[inset_0_-1px_0_#14141414]">
        <div className="flex h-full min-w-0 flex-1 items-center overflow-hidden">
          <div className="flex h-full shrink-0 items-stretch gap-px pl-1">
            {WORKBENCH_TABS.map((tab) => (
              <span
                key={tab.label}
                className={cn(
                  "my-auto flex h-[26px] max-w-[200px] shrink-0 items-center gap-1.5 rounded-[6px] pr-1.5 pl-[5px] leading-[1.5]",
                  tab.active ? "bg-[#14141414] text-[#141414]" : "text-[#141414BD]",
                )}
              >
                <tab.icon />
                <span className="truncate">{tab.label}</span>
              </span>
            ))}
          </div>
          <span className="flex h-[26px] shrink-0 items-center pl-1">
            <IconButton>
              <PlusIcon />
            </IconButton>
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 pr-3 pl-2">
          <IconButton>
            <ExpandIcon />
          </IconButton>
          <IconButton>
            <SidebarRightIcon />
          </IconButton>
        </div>
      </div>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="flex min-w-0 shrink-0 items-center gap-2 p-2">
          <span className="flex min-w-0 shrink items-center gap-1.5 text-[12px] text-[#141414BD]">
            <ChangesIcon />
            <span className="min-w-0 truncate">Uncommitted</span>
            <span className="inline-flex shrink-0 gap-1.5 text-[#1414145C] tabular-nums">
              <span>+49</span>
              <span>-12</span>
            </span>
            <ChevronDownIcon size={12} />
          </span>
          <span className="flex min-w-0 shrink items-center gap-1.5 text-[#141414BD]">
            <BranchIcon className="text-[#1414145C]" />
            <span className="min-w-0 truncate text-[12px]">queue-first</span>
          </span>
          <span className="flex-1" />
          <IconButton>
            <DotsIcon />
          </IconButton>
          <span className="flex h-6 shrink-0 items-stretch">
            <span className="flex items-center gap-[2px] rounded-l-[6px] bg-[#141414] px-2 tracking-[-0.08px] whitespace-nowrap text-[#FCFCFC]">
              Commit &amp; Push
            </span>
            <span className="flex w-5 items-center justify-center rounded-r-[6px] border-l border-[#FCFCFC29] bg-[#141414] text-[#FCFCFC]">
              <ChevronDownIcon size={12} />
            </span>
          </span>
          <IconButton>
            <SidebarRightIcon />
          </IconButton>
        </div>
        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          {CHANGED_FILES.map((file) => (
            <ChangesCard key={file.name} file={file} />
          ))}
        </div>
      </div>
    </aside>
  );
}

const SESSION_TABS: readonly ThreadTab[] = [
  { title: "Queue-first composer", initial: "H", working: true, active: true },
  { title: "Receipts at settle", initial: "H", working: false, active: false },
];

/** Honk's thread surface mid-run: a settled turn with its change receipt, a queued follow-up, and the Changes workbench. */
export function HonkSessionWorkbench() {
  return (
    <Window homeActive={false} tabs={SESSION_TABS}>
      <ThreadColumn />
      <WorkbenchPanel />
    </Window>
  );
}

type AvatarTone = "orange" | "mint" | "purple" | "cyan";

const AVATAR_TONES: Record<AvatarTone, string> = {
  orange: "bg-[#fff1e7] text-[#ed5f00]",
  mint: "bg-[#e1fbf4] text-[#147d6f]",
  purple: "bg-[#f9f1fe] text-[#8445bc]",
  cyan: "bg-[#e7f9fb] text-[#0894b3]",
};

function ProjectAvatar(props: { initial: string; tone: AvatarTone }) {
  return (
    <span
      className={cn(
        "grid size-5 shrink-0 place-items-center rounded-[4px] text-[11px] leading-none font-semibold",
        AVATAR_TONES[props.tone],
      )}
    >
      {props.initial}
    </span>
  );
}

type ThreadStatus = "needs-you" | "working" | "recent";

const STATUS_BADGES: Record<ThreadStatus, string> = {
  "needs-you": "bg-[#8B5700]",
  working: "bg-[#176C74]",
  recent: "",
};

type Project = { key: string; label: string; initial: string; tone: AvatarTone };

const PROJECTS: Record<string, Project> = {
  honk: { key: "honk", label: "honk", initial: "H", tone: "orange" },
  v7: { key: "v7", label: "v7", initial: "V", tone: "mint" },
  openpoke: { key: "openpoke", label: "openpoke", initial: "O", tone: "purple" },
};

type HomeThread = {
  title: string;
  project: Project;
  status: ThreadStatus;
  branch?: string;
  ago: string;
};

const FALLBACK_PROJECT: Project = { key: "all", label: "All", initial: "A", tone: "cyan" };

function projectFor(key: string) {
  return PROJECTS[key] ?? FALLBACK_PROJECT;
}

const HOME_THREADS: readonly HomeThread[] = [
  {
    title: "Pin the Pi TUI keybindings in the composer spec",
    project: projectFor("honk"),
    status: "needs-you",
    branch: "composer-spec",
    ago: "4m",
  },
  {
    title: "Queue-first composer",
    project: projectFor("honk"),
    status: "working",
    branch: "queue-first",
    ago: "now",
  },
  {
    title: "Experience mockups from real source",
    project: projectFor("v7"),
    status: "working",
    branch: "mockups",
    ago: "2m",
  },
  {
    title: "Receipts at settle in the turn renderer",
    project: projectFor("honk"),
    status: "recent",
    branch: "turn-renderer",
    ago: "1h",
  },
  {
    title: "Workbench file view on Pierre",
    project: projectFor("honk"),
    status: "recent",
    branch: "pierre-file-view",
    ago: "3h",
  },
  {
    title: "Agent-driven Git actions as one chip",
    project: projectFor("honk"),
    status: "recent",
    ago: "5h",
  },
  {
    title: "Connections page empty state",
    project: projectFor("openpoke"),
    status: "recent",
    ago: "2d",
  },
];

const THREAD_GROUPS: readonly { label: string; status: ThreadStatus }[] = [
  { label: "Needs you", status: "needs-you" },
  { label: "Working", status: "working" },
  { label: "Recent", status: "recent" },
];

type NavProject = { project: Project; count: number; glyph: "attention" | "working" | "done" };

const NAV_PROJECTS: readonly NavProject[] = [
  { project: FALLBACK_PROJECT, count: 9, glyph: "attention" },
  { project: projectFor("honk"), count: 6, glyph: "attention" },
  { project: projectFor("v7"), count: 2, glyph: "working" },
  { project: projectFor("openpoke"), count: 1, glyph: "done" },
];

function ListRow(props: { children: ReactNode; selected?: boolean }) {
  return (
    <div
      className={cn(
        "flex min-h-7 w-full min-w-0 shrink-0 items-center gap-1.5 rounded-[6px] px-2.5 py-1.5 text-[13px] leading-5 whitespace-nowrap text-[#141414]",
        props.selected && "bg-[#14141414]",
      )}
    >
      {props.children}
    </div>
  );
}

function ListRowMeta(props: { children: ReactNode }) {
  return (
    <span className="ml-auto inline-flex shrink-0 items-center gap-1.5 text-[12px] whitespace-nowrap text-[#141414BD] tabular-nums">
      {props.children}
    </span>
  );
}

function NavGlyph(props: { glyph: NavProject["glyph"] }) {
  if (props.glyph === "done") return <StatusDot className="bg-[#007041]" />;
  return <Matrix attention={props.glyph === "attention"} />;
}

function ProjectNav() {
  return (
    <aside className="hidden min-h-0 min-w-0 flex-col gap-4 overflow-hidden @4xl:flex">
      <div className="flex h-7 shrink-0 items-center px-2.5 text-[#141414BD]">Projects</div>
      <div className="flex min-h-0 flex-col gap-px overflow-hidden pr-3">
        {NAV_PROJECTS.map((entry) => (
          <ListRow key={entry.project.key} selected={entry.project.key === "all"}>
            <ProjectAvatar initial={entry.project.initial} tone={entry.project.tone} />
            <span className="min-w-0 flex-1 truncate">{entry.project.label}</span>
            <ListRowMeta>
              <NavGlyph glyph={entry.glyph} />
              {entry.count}
            </ListRowMeta>
          </ListRow>
        ))}
        <ListRow>
          <span className="grid size-5 shrink-0 place-items-center text-[#141414BD]">
            <FolderAddIcon />
          </span>
          <span className="min-w-0 truncate">Add project</span>
        </ListRow>
      </div>
      <div className="min-h-0 flex-1" />
      <div className="mt-4 mb-8 flex shrink-0 flex-col gap-1 pr-3">
        <ListRow>
          <span className="grid size-5 shrink-0 place-items-center text-[#141414BD]">
            <GearIcon />
          </span>
          <span className="min-w-0 truncate">Settings</span>
        </ListRow>
      </div>
    </aside>
  );
}

function ThreadRow(props: { thread: HomeThread }) {
  const thread = props.thread;
  const badge = STATUS_BADGES[thread.status];
  return (
    <ListRow>
      <span className="relative grid size-5 shrink-0 place-items-center">
        <ProjectAvatar initial={thread.project.initial} tone={thread.project.tone} />
        {badge ? (
          <span className="absolute -right-[3px] -bottom-[3px] grid place-items-center rounded-full bg-[#FCFCFC] p-[1.5px]">
            <StatusDot className={badge} />
          </span>
        ) : null}
      </span>
      <span className="min-w-0 flex-1 truncate">{thread.title}</span>
      <ListRowMeta>
        {thread.branch ? (
          <span className="max-w-[160px] truncate rounded-full bg-[#EAEAEA] px-[5px] py-px text-[#141414BD] @max-2xl:hidden">
            {thread.branch}
          </span>
        ) : null}
        {thread.ago}
      </ListRowMeta>
    </ListRow>
  );
}

function ThreadGroups() {
  return (
    <section className="relative flex min-h-0 min-w-0 flex-col">
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        {THREAD_GROUPS.map((group) => {
          const threads = HOME_THREADS.filter((thread) => thread.status === group.status);
          return (
            <div key={group.status} className="flex shrink-0 flex-col">
              <div className="flex items-center gap-1.5 px-2.5 py-1.5 text-[12px] leading-4 font-semibold text-[#1414145C]">
                <span className="text-[#141414BD]">{group.label}</span>
                <span className="tabular-nums">{threads.length}</span>
              </div>
              {threads.map((thread) => (
                <ThreadRow key={thread.title} thread={thread} />
              ))}
            </div>
          );
        })}
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 [mask-image:linear-gradient(to_top,black,transparent)] backdrop-blur-[8px]" />
    </section>
  );
}

function HomeComposerCard() {
  return (
    <div className="flex min-w-0 flex-col">
      <div
        className={cn(
          "relative flex min-h-24 min-w-0 flex-col rounded-[10px] bg-[#F3F3F3]",
          INPUT_RING_ACTIVE,
        )}
      >
        <p className="min-h-[52px] px-4 pt-4 pb-2 text-[14px] leading-[21px] tracking-[-0.15px]">
          Refactor the queue tray so Start All sends one turn
          <span className="ml-px inline-block h-4 w-px translate-y-[3px] bg-[#141414]" />
        </p>
        <div className="flex h-11 min-w-0 shrink-0 items-center gap-1.5 px-4">
          <IconButton>
            <PlusIcon />
          </IconButton>
          <span className="flex h-6 shrink-0 items-center gap-1.5 rounded-[6px] px-2 text-[12px] text-[#141414BD]">
            <CodexIcon />
            Fusion
          </span>
          <span className="min-w-0 flex-1" />
          <span className="flex min-w-0 shrink items-center gap-1 overflow-hidden rounded-full px-2 py-[5px] text-[12px] leading-4 text-[#141414BD] shadow-[inset_0_0_0_1px_#14141414]">
            <TodosIcon className="text-[#8B5700]" />
            <span className="min-w-0 truncate">Try Plan Mode</span>
            <kbd
              className={cn(
                "inline-flex h-4 min-w-4 shrink-0 items-center justify-center rounded-[6px] bg-[#F3F3F3] px-1 text-[10px] leading-none text-[#141414BD] shadow-[inset_0_0_0_1px_#14141414] @max-md:hidden",
                MONO,
              )}
            >
              Shift+Tab
            </kbd>
          </span>
          <SubmitButton />
        </div>
      </div>
      <div className="mt-2 flex min-h-6 shrink-0 flex-wrap items-center justify-center gap-1.5 text-[12px] text-[#141414BD]">
        <span className="flex h-6 max-w-full items-center gap-1.5 rounded-[6px] px-2.5 text-[13px] leading-none text-[#141414]">
          <FolderIcon />
          <span className="truncate">honk</span>
          <ChevronDownIcon className="text-[#141414BD]" />
        </span>
        <span className="text-[#1414145C]">/</span>
        <span className="flex h-6 max-w-full items-center gap-1.5 rounded-[6px] px-2.5 text-[13px] leading-none text-[#141414]">
          <ComputerUseIcon />
          <span className="truncate">Main checkout</span>
          <ChevronDownIcon className="text-[#141414BD]" />
        </span>
        <span className="text-[#1414145C]">/</span>
        <span className="inline-flex min-w-0 items-center gap-1.5">
          <BranchIcon />
          <span className="max-w-[180px] truncate">main</span>
        </span>
      </div>
    </div>
  );
}

const HOME_TABS: readonly ThreadTab[] = [
  { title: "Queue-first composer", initial: "H", working: true, active: false },
  { title: "Receipts at settle", initial: "H", working: false, active: false },
];

/** Honk's Home start surface: the composer with its Plan Mode nudge, the project nav, and threads grouped by who they wait on. */
export function HonkHomeComposer() {
  return (
    <Window homeActive tabs={HOME_TABS}>
      <div className="mx-auto flex h-full w-full max-w-[1080px] min-w-0 flex-col overflow-hidden px-3 @4xl:px-6">
        <div className="mx-auto flex w-full max-w-[720px] min-w-0 shrink-0 flex-col justify-end py-4 @4xl:h-[256px]">
          <HomeComposerCard />
        </div>
        <div className="grid min-h-0 min-w-0 flex-1 grid-cols-1 gap-4 @4xl:grid-cols-[280px_minmax(0,720px)] @4xl:gap-8">
          <ProjectNav />
          <ThreadGroups />
        </div>
      </div>
    </Window>
  );
}
