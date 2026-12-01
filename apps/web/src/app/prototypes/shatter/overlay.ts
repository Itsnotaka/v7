/** Image-space coordinates of a screen point, or null where no photo is under it. */
export type Locate = (x: number, y: number) => readonly [number, number] | null;

export type OverlayFrame = {
  time: number;
  /** How far the reel moved this frame, in px. Marks ride along with it. */
  shift: number;
  /** Screen x of the split. */
  edge: number;
  labels: boolean;
  links: boolean;
  code: boolean;
  density: number;
  flicker: number;
  locate: Locate;
};

type Mark = { x: number; y: number; text: string; born: number; life: number; boxed: boolean };
type Link = { a: Mark; b: Mark; born: number; life: number };
type Track = {
  x: number;
  y: number;
  w: number;
  h: number;
  a: string;
  b: string;
  born: number;
  life: number;
};
type CodeLine = { text: string; shown: string; dx: number; hidden: boolean };
type CodeBlock = {
  place: (width: number, height: number) => readonly [number, number];
  alpha: number;
  lines: CodeLine[];
};

const glyphs = "#@%&*01/\\|";

function line(text: string) {
  return { text, shown: text, dx: 0, hidden: false } satisfies CodeLine;
}

function format(point: readonly [number, number]) {
  return `${Math.round(point[0])},${Math.round(point[1])}`;
}

/**
 * The tracker layer drawn over the shatter: coordinate marks that ride with the photo, long links
 * between them, tracking boxes near the split, and fixed blocks of shader code that drop characters.
 */
export class Overlay {
  private readonly ctx: CanvasRenderingContext2D;
  private width = 1;
  private height = 1;
  private font = "ui-monospace, monospace";
  private marks: Mark[] = [];
  private links: Link[] = [];
  private tracks: Track[] = [];
  private readonly blocks: CodeBlock[];
  private markClock = 0;
  private linkClock = 0;
  private trackClock = 0;
  private lastTime = 0;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    shaderSource: string,
  ) {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("The overlay needs a 2D canvas context.");
    this.ctx = ctx;

    const family = getComputedStyle(document.documentElement)
      .getPropertyValue("--font-berkeley-mono")
      .trim();
    if (family) this.font = `${family}, ui-monospace, monospace`;

    const source = shaderSource
      .split("\n")
      .map((text) => text.trim())
      .filter((text) => text && !text.startsWith("//") && text.length < 46);

    this.blocks = [
      {
        place: () => [16, 22],
        alpha: 0.85,
        lines: ["#define MAX_D 1024", "#define PI 3.1415926"].map(line),
      },
      {
        place: (w) => [Math.max(w * 0.83, w - 300), 22],
        alpha: 0.9,
        lines: source.slice(40, 74).map(line),
      },
      {
        place: (w, h) => [w * 0.54, h * 0.7],
        alpha: 0.8,
        lines: [
          "// ...",
          "float t = uTime;",
          "vec2 uv = gl_FragCoord.xy / uRes;",
          "vec3 col = mix(clean, fill, p);",
          "col += hash(floor(t)) * 0.02;",
          "// ...",
        ].map(line),
      },
      {
        place: (_, h) => [16, h - 92],
        alpha: 0.35,
        lines: ["// stream", "while (true) {", "  frame();", "  if (quit) break;", "}"].map(line),
      },
    ];
  }

  resize(width: number, height: number, dpr: number) {
    this.width = width;
    this.height = height;
    this.canvas.width = Math.round(width * dpr);
    this.canvas.height = Math.round(height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  update(frame: OverlayFrame) {
    const dt = Math.min(frame.time - this.lastTime, 0.1);
    this.lastTime = frame.time;

    for (const mark of this.marks) mark.x += frame.shift;
    for (const track of this.tracks) track.x += frame.shift;

    const alive = (item: { born: number; life: number }) => frame.time < item.born + item.life;
    this.marks = this.marks.filter((mark) => alive(mark) && mark.x < this.width + 40);
    this.tracks = this.tracks.filter((track) => alive(track) && track.x < this.width + 40);
    this.links = this.links.filter(
      (link) => alive(link) && this.marks.includes(link.a) && this.marks.includes(link.b),
    );

    if (dt <= 0) return;

    if (frame.labels) {
      this.markClock += dt * 2.6 * frame.density;
      while (this.markClock > 1) {
        this.markClock -= 1;
        this.spawnTrace(frame);
      }
      this.trackClock += dt * 0.6 * frame.density;
      while (this.trackClock > 1) {
        this.trackClock -= 1;
        this.spawnTrack(frame);
      }
    }

    if (frame.links) {
      this.linkClock += dt * 1.4 * frame.density;
      while (this.linkClock > 1) {
        this.linkClock -= 1;
        this.spawnLink(frame);
      }
    }

    if (frame.code) {
      const chance = Math.min(dt * 2.5 * frame.flicker, 1);
      for (const block of this.blocks) {
        for (const code of block.lines) if (Math.random() < chance) this.glitch(code);
      }
    }
  }

  draw(frame: OverlayFrame) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);
    ctx.font = `10px ${this.font}`;
    ctx.textBaseline = "middle";
    ctx.lineWidth = 1;

    if (frame.links) {
      for (const link of this.links) {
        if (frame.time < link.born) continue;
        ctx.strokeStyle = `rgb(255 255 255 / ${0.5 * this.fade(link, frame.time)})`;
        ctx.beginPath();
        ctx.moveTo(link.a.x, link.a.y);
        ctx.lineTo(link.b.x, link.b.y);
        ctx.stroke();
      }
    }

    if (frame.labels) {
      for (const track of this.tracks) {
        const alpha = this.fade(track, frame.time);
        if (alpha <= 0) continue;
        ctx.strokeStyle = `rgb(255 255 255 / ${0.75 * alpha})`;
        ctx.fillStyle = `rgb(255 255 255 / ${alpha})`;
        ctx.strokeRect(track.x + 0.5, track.y + 0.5, track.w, track.h);
        ctx.fillText(track.a, track.x + 2, track.y - 7);
        ctx.fillText(track.b, track.x + track.w - ctx.measureText(track.b).width, track.y - 7);
      }

      for (const mark of this.marks) {
        const alpha = this.fade(mark, frame.time);
        if (alpha <= 0) continue;
        ctx.fillStyle = `rgb(255 255 255 / ${alpha})`;
        ctx.fillRect(mark.x - 2, mark.y - 2, 4, 4);
        if (mark.boxed) {
          ctx.strokeStyle = `rgb(255 255 255 / ${0.6 * alpha})`;
          ctx.strokeRect(mark.x - 6.5, mark.y - 6.5, 13, 13);
        }
        ctx.fillText(mark.text, mark.x + 6, mark.y + 1);
      }
    }

    if (frame.code) {
      ctx.font = `11px ${this.font}`;
      for (const block of this.blocks) {
        const [x, y] = block.place(this.width, this.height);
        ctx.fillStyle = `rgb(255 255 255 / ${block.alpha})`;
        block.lines.forEach((code, index) => {
          if (!code.hidden) ctx.fillText(code.shown, x + code.dx, y + index * 14);
        });
      }
    }
  }

  private fade(item: { born: number; life: number }, time: number) {
    const age = time - item.born;
    if (age < 0) return 0;
    if (age < 0.15) return Math.random() < 0.5 ? 1 : 0;
    return Math.min(1, (item.life - age) / 0.3);
  }

  private spawnTrace(frame: OverlayFrame) {
    const left = frame.edge - this.width * 0.12;
    const x0 = left + (this.width - left) * Math.sqrt(Math.random());
    let y = 20 + Math.random() * this.height * 0.85;
    const count = 2 + Math.floor(Math.random() * 6);
    const life = 1.5 + Math.random() * 3;

    for (let index = 0; index < count && y < this.height - 10; index++) {
      const x = x0 + (Math.random() - 0.5) * 10;
      const point = frame.locate(x, y);
      if (point) {
        this.marks.push({
          x,
          y,
          text: format(point),
          born: frame.time + index * 0.06,
          life,
          boxed: Math.random() < 0.12,
        });
      }
      y += 16 + Math.random() * 26;
    }
  }

  private spawnTrack(frame: OverlayFrame) {
    const w = 50 + Math.random() * 130;
    const h = 40 + Math.random() * 100;
    const x = frame.edge - this.width * 0.3 + Math.random() * this.width * 0.35;
    const y = 30 + Math.random() * (this.height - h - 60);
    const a = frame.locate(x, y);
    const b = frame.locate(x + w, y);
    if (!a || !b) return;
    this.tracks.push({
      x,
      y,
      w,
      h,
      a: format(a),
      b: format(b),
      born: frame.time,
      life: 1.6 + Math.random() * 2,
    });
  }

  private spawnLink(frame: OverlayFrame) {
    const near = this.marks.filter((mark) => mark.x < frame.edge + this.width * 0.1);
    const far = this.marks.filter((mark) => mark.x > frame.edge + this.width * 0.1);
    const a = near[Math.floor(Math.random() * near.length)];
    const b = far[Math.floor(Math.random() * far.length)];
    if (!a || !b) return;
    this.links.push({ a, b, born: Math.max(a.born, b.born), life: 0.8 + Math.random() * 1.6 });
  }

  private glitch(code: CodeLine) {
    const roll = Math.random();
    code.hidden = roll < 0.1;
    code.dx = roll > 0.8 ? (Math.random() - 0.5) * 24 : 0;
    code.shown = [...code.text]
      .map((char) => {
        const r = Math.random();
        if (r < 0.12) return " ";
        if (r < 0.15) return glyphs[Math.floor(Math.random() * glyphs.length)];
        return char;
      })
      .join("");
  }
}
