import "server-only";
import { cacheLife, cacheTag } from "next/cache";

import { FOOTER_SIGNATURE_DATA_PREFIX } from "~/lib/footer-signature";
import { footerSignaturesTag, listFooterSignatures } from "~/lib/footer-signatures";

export type Signature = { id: string; w: number; h: number; d: string };

type Point = { x: number; y: number };

const inkUnit = 120;
const tolerance = 0.5;

const segment =
  /<path d="M (-?[\d.]+),(-?[\d.]+) C [^"]* (-?[\d.]+),(-?[\d.]+)"|<circle r="[\d.]+" cx="(-?[\d.]+)" cy="(-?[\d.]+)"/g;

export async function getSignatureWall() {
  "use cache";
  cacheTag(footerSignaturesTag);

  try {
    const records = await listFooterSignatures();

    cacheLife("max");

    return records.flatMap((record) => {
      const ink = traceInk(record.svg);

      return ink ? [{ id: record.id, ...ink }] : [];
    }) satisfies Signature[];
  } catch {
    cacheLife("minutes");

    return [];
  }
}

function traceInk(svg: string) {
  const strokes = readStrokes(
    svg.startsWith(FOOTER_SIGNATURE_DATA_PREFIX)
      ? Buffer.from(svg.slice(FOOTER_SIGNATURE_DATA_PREFIX.length).trim(), "base64").toString(
          "utf8",
        )
      : svg,
  );
  const points = strokes.flat();

  if (points.length === 0) return undefined;

  const left = Math.min(...points.map((point) => point.x));
  const right = Math.max(...points.map((point) => point.x));
  const top = Math.min(...points.map((point) => point.y));
  const bottom = Math.max(...points.map((point) => point.y));
  const width = Math.max(right - left, (bottom - top) / 8, 1);
  const height = Math.max(bottom - top, width / 8, 1);
  const scale = inkUnit / Math.sqrt(width * height);
  const originX = left - (width - (right - left)) / 2;
  const originY = top - (height - (bottom - top)) / 2;

  const units = strokes.map((stroke) =>
    simplify(stroke, tolerance / scale)
      .map((point) => ({
        x: Math.round((point.x - originX) * scale),
        y: Math.round((point.y - originY) * scale),
      }))
      .filter(
        (point, index, all) =>
          index === 0 || point.x !== all[index - 1]?.x || point.y !== all[index - 1]?.y,
      ),
  );

  return {
    w: Math.max(1, Math.round(width * scale)),
    h: Math.max(1, Math.round(height * scale)),
    d: encodePath(units),
  };
}

function readStrokes(svg: string) {
  return [...svg.matchAll(segment)].reduce<Point[][]>((strokes, match) => {
    if (match[5] !== undefined) {
      strokes.push([{ x: Number(match[5]), y: Number(match[6]) }]);

      return strokes;
    }

    const start = { x: Number(match[1]), y: Number(match[2]) };
    const end = { x: Number(match[3]), y: Number(match[4]) };
    const stroke = strokes.at(-1);
    const pen = stroke?.at(-1);

    if (stroke && stroke.length > 1 && pen?.x === start.x && pen.y === start.y) {
      stroke.push(end);

      return strokes;
    }

    strokes.push([start, end]);

    return strokes;
  }, []);
}

function simplify(points: Point[], limit: number) {
  const first = points[0];
  const last = points.at(-1);

  if (points.length < 3 || !first || !last) return points;

  const far = points.slice(1, -1).reduce(
    (best, point, index) => {
      const distance = chordDistance(point, first, last);

      return distance > best.distance ? { index: index + 1, distance } : best;
    },
    { index: 0, distance: 0 },
  );

  if (far.distance <= limit) return [first, last];

  const head: Point[] = simplify(points.slice(0, far.index + 1), limit);
  const tail: Point[] = simplify(points.slice(far.index), limit);

  return [...head.slice(0, -1), ...tail];
}

function chordDistance(point: Point, start: Point, end: Point) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const length = Math.hypot(dx, dy);

  if (length === 0) return Math.hypot(point.x - start.x, point.y - start.y);

  return Math.abs(dy * point.x - dx * point.y + end.x * start.y - end.y * start.x) / length;
}

function encodePath(strokes: Point[][]) {
  const pen = { x: 0, y: 0 };
  const step = (point: Point) => {
    const text = `${point.x - pen.x} ${point.y - pen.y}`;
    pen.x = point.x;
    pen.y = point.y;

    return text;
  };

  return strokes
    .flatMap((stroke, index) => {
      const first = stroke[0];
      if (!first) return [];

      const move = `${index === 0 ? "M" : "m"}${step(first)}`;
      const rest = stroke.slice(1);

      return [rest.length === 0 ? `${move}h0` : `${move}l${rest.map(step).join(" ")}`];
    })
    .join("")
    .replaceAll(" -", "-");
}
