import { cn } from "cn";
import { useId, type CSSProperties } from "react";

const hash = (value: string) => {
  let sum = 0;

  for (const char of value) {
    sum = (sum * 31 + char.charCodeAt(0)) >>> 0;
  }

  return sum;
};

const sort = (a: number, b: number): [number, number] => (a <= b ? [a, b] : [b, a]);

const ratio = (seed: string) => hash(seed) / 0x100000000;

const int = (seed: string, a: number, b: number) => {
  const [min, max] = sort(a, b);
  const span = max - min + 1;

  if (span <= 1) return min;

  return min + Math.floor(ratio(seed) * span);
};

const float = (seed: string, a: number, b: number) => {
  const [min, max] = sort(a, b);

  if (min === max) return min.toFixed(2);

  return (min + (max - min) * ratio(seed)).toFixed(2);
};

interface SkeletonLineProps {
  minWidth?: number;
  maxWidth?: number;
  minDuration?: number;
  maxDuration?: number;
  minDelay?: number;
  maxDelay?: number;
  className?: string;
}

export const SkeletonLine = ({
  minWidth = 30,
  maxWidth = 100,
  minDuration = 1.3,
  maxDuration = 1.7,
  minDelay = 0,
  maxDelay = 0.5,
  className,
}: SkeletonLineProps) => {
  const seed = [useId(), minWidth, maxWidth, minDuration, maxDuration, minDelay, maxDelay].join(
    ":",
  );
  const style: CSSProperties & Record<`--${string}`, string> = {
    "--skeleton-width": `${int(`${seed}:width`, minWidth, maxWidth)}%`,
    "--shimmer-duration": `${float(`${seed}:duration`, minDuration, maxDuration)}s`,
    "--shimmer-delay": `${float(`${seed}:delay`, minDelay, maxDelay)}s`,
  };

  return <div className={cn("skeleton-line", className)} style={style} />;
};
