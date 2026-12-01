export type CorrosionLook = {
  depth: number;
  intensity: number;
  scale: number;
  glow: number;
  grain: number;
  seed: number;
};

/** A box the ink must leave alone, in the layer's own CSS pixels: left, top, right, bottom. */
export type Spare = readonly [left: number, top: number, right: number, bottom: number];

export const MOST_SPARES = 4;

export type CorrosionLayer = {
  draw: (state: CorrosionState, look: CorrosionLook) => void;
  setTexture: (source: TexImageSource | undefined) => void;
  setSpares: (spares: readonly Spare[]) => void;
  dispose: () => void;
};

let inks = false;

/**
 * Whether the last `createCorrosionLayer` got a WebGL 2 context and linked its shader, so a
 * caller can tell if ink will show without making a context of its own. False before any try.
 */
export function canInk() {
  return inks;
}

/**
 * Where the ink stands for one draw. `progress` is the bite from the edges and `flood` carries it
 * on, both 0 to 1. `rip` is how far the spares have been torn, 0 to 1: in a sheet above 0 each
 * spare's island is torn out, leaving a hole of ink with white fibres along its rim that grow
 * with `rip`; in a cutout it is how far those fibres have frayed round the scrap.
 */
export type CorrosionState = { progress: number; flood: number; rip: number };

/**
 * The WebGL 2 side of `Corrosion`: one full-canvas triangle whose shader eats the canvas's
 * edges by `progress`. `flood` carries the ink on from that edge: at 1 it covers the whole box,
 * except a torn margin around each spare, which grows in over the first quarter of the flood.
 * Ink colour is the canvas's CSS `color`, read once. With `cutout` the layer draws the opposite:
 * the canvas colour as paper wherever the ink has not reached, and nothing where it has, so what
 * is left is a torn scrap. Returns undefined without WebGL 2.
 */
export function createCorrosionLayer(
  canvas: HTMLCanvasElement,
  bleed: number,
  options: { cutout?: boolean } = {},
) {
  inks = false;
  const gl = canvas.getContext("webgl2", { premultipliedAlpha: true, antialias: false });
  if (!gl) return undefined;

  const wide = matchMedia("(color-gamut: p3)").matches && "drawingBufferColorSpace" in gl;
  if (wide) gl.drawingBufferColorSpace = "display-p3";

  const program = link(gl);
  if (!program) return undefined;
  inks = true;

  const where = (name: string) => gl.getUniformLocation(program, name);
  const at = {
    size: where("uSize"),
    dpr: where("uDpr"),
    progress: where("uP"),
    flood: where("uFlood"),
    depth: where("uDepth"),
    intensity: where("uIntensity"),
    scale: where("uScale"),
    glow: where("uGlow"),
    grain: where("uGrain"),
    seed: where("uSeed"),
    ink: where("uInk"),
    textured: where("uTextured"),
    bleed: where("uBleed"),
    spares: where("uSpares"),
    spareCount: where("uSpareCount"),
    rip: where("uRip"),
    cutout: where("uCutout"),
  };

  gl.useProgram(program);
  gl.uniform3fv(at.ink, rgb(getComputedStyle(canvas).color, wide ? "display-p3" : "srgb"));
  gl.uniform1f(at.textured, 0);
  gl.uniform1f(at.bleed, bleed);
  gl.uniform1i(at.spareCount, 0);
  gl.uniform1f(at.cutout, options.cutout ? 1 : 0);

  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);

  return {
    draw: ({ progress, flood, rip }, look) => {
      if (gl.isContextLost()) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const pixels = [Math.round(width * dpr), Math.round(height * dpr)] as const;

      if (canvas.width !== pixels[0] || canvas.height !== pixels[1]) {
        canvas.width = pixels[0];
        canvas.height = pixels[1];
      }

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(at.size, width - 2 * bleed, height - 2 * bleed);
      gl.uniform1f(at.dpr, dpr);
      gl.uniform1f(at.progress, Math.min(1, Math.max(0, progress)));
      gl.uniform1f(at.flood, Math.min(1, Math.max(0, flood)));
      gl.uniform1f(at.rip, Math.min(1, Math.max(0, rip)));
      gl.uniform1f(at.depth, look.depth);
      gl.uniform1f(at.intensity, look.intensity);
      gl.uniform1f(at.scale, look.scale);
      gl.uniform1f(at.glow, look.glow);
      gl.uniform1f(at.grain, look.grain);
      gl.uniform2f(at.seed, look.seed * 173.31, look.seed * 91.77);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    setTexture: (source) => {
      gl.bindTexture(gl.TEXTURE_2D, texture);
      if (source) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      gl.uniform1f(at.textured, source ? 1 : 0);
    },
    setSpares: (spares) => {
      const kept = spares.slice(0, MOST_SPARES);
      gl.uniform1i(at.spareCount, kept.length);
      if (kept.length > 0) gl.uniform4fv(at.spares, kept.flat());
    },
    dispose: () => {
      gl.deleteTexture(texture);
      gl.deleteProgram(program);
    },
  } satisfies CorrosionLayer;
}

function rgb(color: string, space: PredefinedColorSpace) {
  const probe = document.createElement("canvas");
  probe.width = 1;
  probe.height = 1;
  const pen = probe.getContext("2d", { colorSpace: space, willReadFrequently: true });
  if (!pen) return [0, 0, 0];
  pen.fillStyle = color;
  pen.fillRect(0, 0, 1, 1);
  const [r = 0, g = 0, b = 0] = pen.getImageData(0, 0, 1, 1, { colorSpace: space }).data;

  return [r / 255, g / 255, b / 255];
}

function link(gl: WebGL2RenderingContext) {
  const program = gl.createProgram();
  const stages = [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const;

  for (const [kind, source] of stages) {
    const shader = gl.createShader(kind);
    if (!shader) return undefined;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }

  gl.linkProgram(program);

  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : undefined;
}

const vertex = `#version 300 es
void main() {
  vec2 corner = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`;

const fragment = `#version 300 es
precision highp float;

uniform vec2 uSize;
uniform float uDpr;
uniform float uP;
uniform float uFlood;
uniform float uDepth;
uniform float uIntensity;
uniform float uScale;
uniform float uGlow;
uniform float uGrain;
uniform vec2 uSeed;
uniform vec3 uInk;
uniform sampler2D uTexture;
uniform float uTextured;
uniform float uBleed;
uniform vec4 uSpares[${MOST_SPARES}];
uniform int uSpareCount;
uniform float uRip;
uniform float uCutout;

out vec4 outColor;

vec2 hash(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return fract(sin(p) * 43758.5453) * 2.0 - 1.0;
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(
    mix(dot(hash(i), f), dot(hash(i + vec2(1, 0)), f - vec2(1, 0)), u.x),
    mix(dot(hash(i + vec2(0, 1)), f - vec2(0, 1)), dot(hash(i + vec2(1, 1)), f - vec2(1, 1)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float sum = 0.0;
  float amp = 0.5;
  mat2 turn = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 5; i++) {
    sum += amp * noise(p);
    p = turn * p;
    amp *= 0.5;
  }
  return sum;
}

void main() {
  vec2 q = vec2(gl_FragCoord.x, (uSize.y + 2.0 * uBleed) * uDpr - gl_FragCoord.y) / uDpr - uBleed;
  float p = uP;

  vec2 mid = uSize * 0.5;
  vec2 inset = mid - abs(q - mid);
  float d = min(inset.x, inset.y);

  float flood = uFlood * (min(uSize.x, uSize.y) * 0.5 + 24.0);

  float torn = step(0.0001, uRip) * (1.0 - uCutout);

  if (torn < 0.5 && uCutout < 0.5 && d > uDepth + flood + 240.0) {
    outColor = vec4(0.0);
    return;
  }

  vec2 w = (q + uSeed) / uScale;
  vec2 warp = vec2(fbm(w + vec2(3.1, 7.7) + p * 0.9), fbm(w + vec2(9.4, 1.3) - p * 0.7));
  float flow = fbm(w * 1.5 + warp * 2.2 + vec2(p * 0.4, -p * 0.3));
  float fibre = (noise(q / 4.0) * 2.4 + noise(q / 11.0) * 3.0) * smoothstep(0.0, 0.1, p);

  float bite = uDepth * pow(p, 0.8) * (mix(-0.3, 1.0, uIntensity) + flow * 1.8);
  float reach = uDepth * tanh(max(bite, 0.0) / uDepth) + flood;
  float f = d + 1.0 - reach + fibre;

  float hold = smoothstep(0.0, 0.25, uFlood);
  float fray = 0.0;
  for (int i = 0; i < ${MOST_SPARES}; i++) {
    if (i >= uSpareCount) break;
    vec4 r = uSpares[i];
    vec2 out2 = max(max(r.xy - q, q - r.zw), 0.0);
    float keep = 22.0 - length(out2) + flow * 16.0 + fibre * 1.2;
    keep = min(keep, d - 4.0 + fibre);
    if (torn > 0.5) {
      f = min(f, -keep);
      fray = max(fray, 1.0 - smoothstep(0.0, 3.0 + 3.0 * flow, abs(keep + 1.0)));
    } else {
      float h = max(10.0 - abs(f - keep), 0.0) / 10.0;
      f = mix(f, max(f, keep) + h * h * 2.5, hold);
    }
  }

  f = min(f, d + 0.5);

  float ink = 1.0 - smoothstep(-0.8, 0.8, f);
  float hair = smoothstep(
    0.1,
    0.55,
    noise(q * vec2(0.9, 0.35) + uSeed) * 0.6 + noise(q * vec2(0.35, 0.9) - uSeed) * 0.6 + 0.35
  );
  vec3 white = vec3(1.0, 0.995, 0.985);

  if (uCutout > 0.5) {
    float edge = 1.0 - smoothstep(0.0, 3.0 + 3.0 * flow, abs(f + 1.5));
    float strand = edge * hair * uRip;
    float sheet = max(1.0 - ink, strand);
    outColor = vec4(mix(uInk, white, strand) * sheet, sheet);
    return;
  }
  float lit = max(f, 0.0);
  float halo = uGlow * (0.6 * exp(-lit / 16.0) + 0.25 * exp(-lit / 70.0)) * (0.85 + 0.3 * flow);

  float soak = max(-f, 0.0);
  float rim = 0.42 * exp(-soak / 4.5) + 0.12 * exp(-soak / 26.0);
  float speck = smoothstep(0.05, 0.45, fbm(q / 6.0 + 17.0 + uSeed)) * 0.16 + smoothstep(0.0, 0.5, flow) * 0.1;
  float pigment = uGrain * smoothstep(0.0, 0.08, p) * (rim + speck);

  vec3 body = mix(uInk, uInk * vec3(0.5, 0.52, 0.72), pigment);
  vec4 pattern = texture(uTexture, q / uSize) * uTextured * step(0.0, d);
  body = pattern.rgb + body * (1.0 - pattern.a);

  outColor = vec4(body, 1.0) * ink + vec4(uInk, 1.0) * halo * (1.0 - ink);

  float strand = fray * hair * torn * uRip;
  outColor = vec4(white * strand, strand) + outColor * (1.0 - strand);
}`;
