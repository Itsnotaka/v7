import type { tabs } from "~/components/header";

/** Cells per side. Every glyph is drawn on the Mark's grid: 8 by 8, two cells to a stroke. */
export const GRID = 8;

export type Corner = "tl" | "tr" | "bl" | "br" | null;

/** One filled square of a glyph. `corner` rounds it fully on one side, like the Mark's stadium. */
export type Cell = { x: number; y: number; corner: Corner };

export type Glyph = { label: string; cells: Cell[] };

export type Href = (typeof tabs)[number]["href"];

function corner(char: string) {
  switch (char) {
    case "#":
      return null satisfies Corner;
    case "╭":
      return "tl";
    case "╮":
      return "tr";
    case "╰":
      return "bl";
    case "╯":
      return "br";
    default:
      return undefined;
  }
}

function draw(rows: readonly string[]) {
  return rows.flatMap((row, y) =>
    Array.from(row).flatMap((char, x) => {
      const round = corner(char);
      return round === undefined ? [] : [{ x, y, corner: round } satisfies Cell];
    }),
  );
}

/**
 * The mosaic's alphabet, after Pentagram's Media Lab system: one grid, one master glyph, and a
 * sibling for each part of the whole. Home is the Mark. Every other page is the key that opens
 * it, so pointing at Photos spells the P you could have pressed. In the drawings `#` fills a
 * cell and `╭ ╮ ╰ ╯` fill one rounded on that corner.
 */
export const glyphs = {
  "/": {
    label: "the Mark",
    cells: draw([
      "##....##",
      "##....##",
      "##.╭╮.##",
      "##.##.##",
      "##.##.##",
      "##.╰╯.##",
      "##....##",
      "##....##",
    ]),
  },
  "/photos": {
    label: "the letter P",
    cells: draw([
      "#######╮",
      "########",
      "##....##",
      "##....##",
      "########",
      "#######╯",
      "##......",
      "##......",
    ]),
  },
  "/writing": {
    label: "the letter R",
    cells: draw([
      "#######╮",
      "########",
      "##....##",
      "##....##",
      "########",
      "#######╯",
      "##...##.",
      "##....##",
    ]),
  },
  "/about": {
    label: "the letter A",
    cells: draw([
      ".╭####╮.",
      ".######.",
      "##....##",
      "##....##",
      "########",
      "########",
      "##....##",
      "##....##",
    ]),
  },
} satisfies Record<Href, Glyph>;

/** Enough tiles for the largest glyph; the spare ones wait out of sight. */
export const POOL = Math.max(...Object.values(glyphs).map((glyph) => glyph.cells.length));

/**
 * A tile is a photograph with a place. `cell` is where it sits in the glyph on screen, or null
 * while it waits; `x` and `y` are where it was last, in cells, so a waiting tile leaves and
 * returns from the spot it vanished at.
 */
export type Tile = { cell: Cell | null; x: number; y: number };

function key({ x, y }: { x: number; y: number }) {
  return y * GRID + x;
}

/**
 * Moves the pool from one glyph to the next with as little travel as it can. A tile whose cell
 * is in both glyphs stays put, so the strokes two letters share hold still and only the
 * difference moves; the rest go to the nearest open cell, visible tiles before waiting ones.
 */
export function assign(tiles: readonly Tile[], glyph: Glyph) {
  const open = new Map(glyph.cells.map((cell) => [key(cell), cell]));
  const next: Tile[] = tiles.map((tile) => {
    const kept = tile.cell && open.get(key(tile.cell));
    if (!kept) return { cell: null, x: tile.x, y: tile.y };
    open.delete(key(kept));
    return { cell: kept, x: kept.x, y: kept.y };
  });

  for (const cell of open.values()) {
    let best = -1;
    let bestCost = Infinity;

    for (let index = 0; index < next.length; index++) {
      if (next[index]?.cell) continue;
      const tile = tiles[index];
      if (!tile) continue;
      const waiting = tile.cell ? 0 : GRID * GRID * 4;
      const cost = (tile.x - cell.x) ** 2 + (tile.y - cell.y) ** 2 + waiting;
      if (cost < bestCost) {
        best = index;
        bestCost = cost;
      }
    }

    if (best >= 0) next[best] = { cell, x: cell.x, y: cell.y };
  }

  return next;
}

/** The pool before anything has moved: the Mark, filled in reading order, spares at its centre. */
export function initialTiles() {
  const centre = (GRID - 1) / 2;
  const empty: Tile[] = Array.from({ length: POOL }, () => ({ cell: null, x: centre, y: centre }));
  return assign(empty, glyphs["/"]);
}
