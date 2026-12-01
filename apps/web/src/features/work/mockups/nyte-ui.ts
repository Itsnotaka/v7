import { intent } from "@nyte-ai/ui/surface-theme";

type CompiledTheme = Readonly<Record<string, unknown>>;

function themeClass(themes: readonly CompiledTheme[]): string {
  return themes
    .flatMap((theme) =>
      Object.entries(theme).flatMap(([key, value]) =>
        key !== "$$css" && typeof value === "string" ? [value] : [],
      ),
    )
    .join(" ");
}

export const tone = {
  primary: themeClass(intent.primary as unknown as readonly CompiledTheme[]),
  success: themeClass(intent.success as unknown as readonly CompiledTheme[]),
  warning: themeClass(intent.warning as unknown as readonly CompiledTheme[]),
  danger: themeClass(intent.danger as unknown as readonly CompiledTheme[]),
} as const;

export const TEXT_PRIMARY = "text-[var(--nyte-content-primary)]";
export const TEXT_SECONDARY = "text-[var(--nyte-content-secondary)]";
export const TEXT_TERTIARY = "text-[var(--nyte-content-tertiary)]";
export const TEXT_QUATERNARY = "text-[var(--nyte-content-disabled)]";
export const BG_BASE = "bg-[var(--nyte-bg-base)]";
export const BG_CHROME = "bg-[var(--nyte-bg-chrome)]";
export const BG_ELEVATED = "bg-[var(--nyte-bg-elevated)]";
export const BG_MUTED = "bg-[var(--nyte-bg-muted-translucent)]";
export const BORDER = "border-[var(--nyte-border-secondary-translucent)]";
export const MONO = "font-[family-name:var(--nyte-font-family-mono)]";
export const FOCUS_RING =
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--nyte-focus-ring)]";

export const ENTER =
  "transition-[opacity,translate] duration-200 ease-[var(--nyte-easing-out-quint)] starting:translate-y-1 starting:opacity-0 motion-reduce:transition-none";

export const SHIMMER = "animate-pulse motion-reduce:animate-none";
