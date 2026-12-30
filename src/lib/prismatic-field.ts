/**
 * Prismatic light field — raw-WebGL port of the reference shader
 * ("Enter to Other Dimension", sabosugi). The GLSL is preserved verbatim; the
 * original used three.js only as a fullscreen-quad harness, which is why none
 * of it survives here.
 *
 * CURSOR EFFECTS: fields may opt into per-field cursor-reactive modes (lens,
 * dither, chroma) driven by six extra uniforms set at that field's draw. The
 * effects COMPOSE with the burst — they bend its input coordinates or
 * requantize its output, never replace its GLSL — and every effect path is
 * uniform-gated so a field with no cursor engaged costs what it always did.
 * Effect geometry is PHYSICAL: radii are constants in CSS pixels (converted
 * per draw via uFxScale), so one gesture reads the same on a short plate and
 * a full-height band, and the lens is a capped-angle rotation about the
 * cursor — displacement θ·d vanishes at the center, so it bends like mass,
 * never knots like a twirl filter.
 * Pointer tracking lives on the field's host element; the cursor and its
 * strength are eased every frame (exponential critically-damped-feeling
 * springs) so motion reads as physical. prefers-reduced-motion disables the
 * whole system.
 *
 * Anisotropic streaks of thin-film spectrum converge on a deliberate dark
 * center. Brightness accumulates where streaks bunch, so exposureScale is the
 * dimmer: raise it to push the field back under content.
 *
 * CALIBRATION: behind hero content, run exposureScale at 4200 or above. The
 * preset values below are the shader author's originals, tuned for a field
 * shown on its own; at those levels the burst floods edge to edge, the dark
 * center that frames the composition disappears, and the result reads as a
 * muddy multi-hue gradient rather than dispersed light. Preset 2 closings sit
 * lower (2400-3200) because that dome is inherently dimmer.
 *
 * ARCHITECTURE: exactly ONE WebGL context exists for the whole app, no matter
 * how many fields are mounted. Fields register with a shared engine that draws
 * into an offscreen GL canvas and blits the result into each field's own 2D
 * canvas. This is not a micro-optimisation — a context per field exhausted the
 * browser's ~16-context budget after a handful of client-side navigations
 * between directions, after which getContext returned null and every field
 * silently rendered black. One context also means the shader program, quad
 * buffer and uniform lookups are created once per context instead of per field,
 * and a single rAF loop can skip any field that is offscreen or paused. The
 * context is built for the first field and lost on purpose a second after
 * the last one leaves (gl-release.ts), so a page without a field holds none.
 */

import { glRelease, loseGl } from '@/lib/gl-release';
import { prefersReducedMotion } from '@/lib/reduced-motion';

export type PrismaticParams = {
  initialDepth: number;
  safeMinimum: number;
  fieldTimeRate: number;
  forwardTravelRate: number;
  domainStrength: number;
  domainScale: number;
  domainAttenuation: number;
  cameraFocalLength: number;
  fieldSlope: number;
  fieldDetailScale: number;
  distanceBase: number;
  distanceDepthFactor: number;
  exposureScale: number;
};

export type PrismaticFieldHandle = {
  setParams: (patch: Partial<PrismaticParams>) => void;
  pause: () => void;
  resume: () => void;
  renderStatic: (time?: number) => void;
  /** Switch the cursor effect. No-op for fields that never opted in. */
  setEffectMode: (mode: PrismaticEffectMode | 'off') => void;
  getEffectMode: () => PrismaticEffectMode | 'off';
  /**
   * Demonstrate the current mode at a fixed showcase point (canvas-box
   * fractions) — the effects menu calls this on chip hover/focus so the
   * preview is visible even when the pointer sits over occluded chrome.
   * Pins the cursor there until previewRelease() (or a 2.6s touch drain).
   */
  previewPulse: (x: number, y: number) => void;
  /** End a menu preview: unpin, and drain unless a real pointer is inside. */
  previewRelease: () => void;
  destroy: () => void;
};

/** The cursor-reactive modes the shader implements. */
export type PrismaticEffectMode = 'lens' | 'dither' | 'chroma';

export type PrismaticEffectsOptions = {
  /** Element whose pointer drives the effect — the field's host plate/band. */
  host: HTMLElement;
  /** Modes this field offers (the menu lists them in this order). */
  modes: readonly PrismaticEffectMode[];
  /** Mode engaged on mount. Defaults to the first of `modes`. */
  initial?: PrismaticEffectMode | 'off';
};

export type PrismaticOptions = {
  preset?: '1' | '2';
  dpr?: number;
  speed?: number;
  params?: Partial<PrismaticParams>;
  /**
   * Opt this field into cursor-reactive effects. Ignored entirely under
   * prefers-reduced-motion; fields that omit it behave exactly as before.
   */
  effects?: PrismaticEffectsOptions;
};

const EFFECT_INDEX: Record<PrismaticEffectMode, number> = {
  lens: 1,
  dither: 2,
  chroma: 3,
};

export const PRISMATIC_PRESETS: Record<'1' | '2', PrismaticParams> = {
  '1': {
    initialDepth: 1.46,
    safeMinimum: 0.0001,
    fieldTimeRate: 0.1,
    forwardTravelRate: 0.23,
    domainStrength: 1.69,
    domainScale: 3.84,
    domainAttenuation: 3.86,
    cameraFocalLength: 0.22,
    fieldSlope: -0.1,
    fieldDetailScale: 4.6,
    distanceBase: 2.6,
    distanceDepthFactor: 0.45,
    exposureScale: 2000.0,
  },
  '2': {
    initialDepth: 3.044,
    safeMinimum: 0.000001,
    fieldTimeRate: 0.1,
    forwardTravelRate: 0.351,
    domainStrength: 2.652,
    domainScale: 3.362,
    domainAttenuation: 3.194,
    cameraFocalLength: 0.321,
    fieldSlope: -0.459,
    fieldDetailScale: 2.276,
    distanceBase: 2.322,
    distanceDepthFactor: 0.515,
    exposureScale: 1673.0,
  },
};

export const VERT = `
attribute vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

export const FRAG = `
precision highp float;
precision highp int;

uniform vec2 uResolution;
uniform float uTime;
uniform float uInitialDepth;
uniform float uSafeMinimum;
uniform float uFieldTimeRate;
uniform float uForwardTravelRate;
uniform float uDomainStrength;
uniform float uDomainScale;
uniform float uDomainAttenuation;
uniform float uCameraFocalLength;
uniform float uFieldSlope;
uniform float uFieldDetailScale;
uniform float uDistanceBase;
uniform float uDistanceDepthFactor;
uniform float uExposureScale;

/* ---- cursor effects (all zero when no effect is engaged) ----
   uCursor lives in the same coordinate space getScreenCoordinates()
   produces; uEffectMode is 0 off · 1 lens · 2 dither · 3 chroma. The modes
   compose WITH the burst above (bending its inputs or requantizing its
   output), and every path is gated on uCursorStrength, so an idle field
   costs what it always did. uFxScale converts shader screen units to CSS
   pixels (res.y/2 ÷ dpr), which makes every effect a PHYSICAL size: the
   same gesture produces the same halo on a short plate and a 1400px band.
   uCursorVel is smoothed pointer speed in kpx/s. */
uniform vec2 uCursor;
uniform float uCursorStrength;
uniform float uEffectMode;
uniform float uCursorVel;
uniform float uFxScale;

const int TRACE_STEP_COUNT = 50;
const int TRACE_START_INDEX = 30;
const int DOMAIN_LAYER_COUNT = 3;

vec2 getScreenCoordinates(vec2 fragCoord) {
  vec2 viewport = max(uResolution, vec2(1.0));
  return (2.0 * fragCoord - viewport) / viewport.y;
}

vec3 getViewRay(vec2 screenPosition) {
  return normalize(vec3(screenPosition, uCameraFocalLength));
}

vec3 deformDomain(vec3 samplePosition, float depth, float timeValue, float tracePhase) {
  vec3 warpedPosition = samplePosition;
  for (int layerIndex = 0; layerIndex < DOMAIN_LAYER_COUNT; ++layerIndex) {
    float octave = float(layerIndex + 2);
    float frequency = octave * uDomainScale;
    float attenuation = octave + uDomainAttenuation;
    vec3 phase = warpedPosition.yzx * frequency - depth + timeValue + tracePhase;
    warpedPosition += sin(phase) * (uDomainStrength / attenuation);
  }
  return warpedPosition;
}

float evaluateFieldDistance(vec3 warpedPosition, float localDepth, float rayDepth) {
  float primaryShape = abs(warpedPosition.y + localDepth * uFieldSlope);
  vec3 secondaryShape = sin(warpedPosition - rayDepth) / uFieldDetailScale;
  vec4 fieldVector = vec4(primaryShape, secondaryShape);
  float depthNormalization = uDistanceBase + rayDepth * rayDepth * uDistanceDepthFactor;
  return max(length(fieldVector) / depthNormalization, uSafeMinimum);
}

vec3 getTracePalette(float tracePhase) {
  return 0.9 + sin(tracePhase * 1.3 - vec3(4.8, -0.4, 1.2));
}

vec3 accumulateLight(vec3 palette, float fieldDistance, float rayDepth) {
  float safeDepth = max(rayDepth, uInitialDepth);
  float densityDenominator = max(fieldDistance * fieldDistance * safeDepth, uSafeMinimum);
  vec3 concentratedLight = palette / densityDenominator;
  vec3 depthGlow = fieldDistance * rayDepth / vec3(1.000, 0.812, 0.600);
  return concentratedLight + depthGlow;
}

/*
 * Cursor-effect state. gDist (CSS px) and gFall are evaluated once per
 * fragment (in warpAroundCursor, which main() always routes through) and
 * read again by the beam carve, the chroma fringe and the dither halo; the
 * g* mode flags are derived from a uniform, so every branch below is
 * coherent across the whole quad.
 */
float gDist = 0.0;
float gFall = 0.0;
float gLens = 0.0;
float gDither = 0.0;
float gChroma = 0.0;

/* The lens' physical reach: falloff sigma in CSS px, everywhere. */
const float FX_RADIUS = 190.0;

/*
 * Weak-lensing warp: space near the cursor rotates and contracts, like light
 * passing a mass. Formulated as a ROTATION about the cursor with a capped
 * angle (≈66° at dead center, gaussian falloff outward) plus a gentle radial
 * pinch, so displacement is θ·d, which vanishes at the center instead of
 * winding into a pinwheel knot, and the outer falloff keeps the slow
 * gravity read. Applied to the screen position BEFORE the raymarch, so the
 * whole burst (streaks, beams, dark center) bends around the cursor
 * rather than hosting an overlay. Chroma keeps a whisper of the swirl.
 */
vec2 warpAroundCursor(vec2 screenPosition) {
  vec2 toCursor = screenPosition - uCursor;
  gDist = length(toCursor) * uFxScale;
  float q = gDist / FX_RADIUS;
  gFall = exp(-q * q);
  float amount = uCursorStrength * gFall;
  if (amount < 0.003) return screenPosition;
  float theta = amount * (gLens * 1.3 + gChroma * 0.22);
  float pinch = 1.0 - amount * gLens * 0.26;
  float s = sin(theta);
  float c = cos(theta);
  vec2 rotated = vec2(c * toCursor.x - s * toCursor.y, s * toCursor.x + c * toCursor.y);
  return uCursor + rotated * pinch;
}

/*
 * BAYER_8 from src/lib/dither.ts, ported exactly via its own recursive
 * construction: M2 = [[0,2],[3,1]] closed over as m2(x,y) = 2x + 3y − 4xy,
 * and M(2n)(x,y) = 4·M(n)(low bits) + m2(high bits), which unrolls for 8×8
 * to 16·m2(bit0) + 4·m2(bit1) + m2(bit2). Spot-checked against the TS
 * table: (1,0)→32, (0,1)→48, (7,7)→21.
 */
float bayerCell(vec2 c) {
  return 2.0 * c.x + 3.0 * c.y - 4.0 * c.x * c.y;
}

float bayer8(vec2 cell) {
  vec2 b0 = mod(cell, 2.0);
  vec2 b1 = mod(floor(cell / 2.0), 2.0);
  vec2 b2 = mod(floor(cell / 4.0), 2.0);
  float m = 16.0 * bayerCell(b0) + 4.0 * bayerCell(b1) + bayerCell(b2);
  return (m + 0.5) / 64.0;
}

/*
 * Ordered-dither halo: within a soft radius of the cursor the tone-mapped
 * field requantizes per channel through the Bayer matrix, the house 1-bit
 * texture erupting out of the continuous field. The radius is physical
 * (CSS px, same on every mount) and the boundary breathes with cursor
 * velocity: a fast sweep blooms the halo open, a resting cursor lets it
 * settle. Cells are 2 CSS px: uFxScale is height / 2dpr.
 */
vec3 applyDitherHalo(vec3 mappedColor) {
  float halo = gDither * uCursorStrength;
  if (halo < 0.002) return mappedColor;
  float radius = 195.0 + min(uCursorVel * 120.0, 170.0);
  float inHalo = (1.0 - smoothstep(radius * 0.32, radius, gDist)) * halo;
  if (inHalo < 0.002) return mappedColor;
  float threshold = bayer8(floor(gl_FragCoord.xy * uFxScale / uResolution.y));
  vec3 quantized = step(vec3(threshold), mappedColor * 1.08);
  return mix(mappedColor, quantized, inHalo);
}

/*
 * Chroma fringe: the light near the cursor re-prints through separated
 * spectral plates: concentric R/G/B separation riding an annulus that
 * peaks halfway down the lens falloff and vanishes at the center. It is
 * multiplicative on the field's own light (dark stays dark), so it reads
 * as the burst splitting, not a decal.
 */
vec3 applyChromaFringe(vec3 mappedColor) {
  float w = gChroma * uCursorStrength;
  if (w < 0.003) return mappedColor;
  float ring = gFall * (1.0 - gFall) * 4.0;
  vec3 plates = 0.55 + 0.45 * cos(gDist / 40.0 - vec3(0.0, 1.05, 2.09));
  return mappedColor * mix(vec3(1.0), plates * 1.4, clamp(w * ring, 0.0, 1.0));
}

/*
 * Beam carving. The raymarch produces a continuous streak field; this
 * collects that light into discrete radial beams that sweep slowly around
 * the dark center: three angular harmonics drifting against each other so
 * the pattern never repeats readably. Each channel samples the profile at
 * a slightly rotated angle (dispersion grows with radius), which fringes
 * every beam edge with spectrum while the cores stay coherent.
 */
float beamProfile(float angle, float t) {
  float sweep = pow(0.5 + 0.5 * cos(angle * 7.0 + t * 1.4 + 1.8 * sin(angle * 3.0 - t * 0.6)), 3.0);
  float needle = pow(0.5 + 0.5 * cos(angle * 15.0 - t * 2.1 + 1.7), 6.0);
  float broad = pow(0.5 + 0.5 * cos(angle * 3.0 + t * 0.8), 2.0);
  return sweep * 0.85 + needle * 0.65 + broad * 0.5;
}

vec3 applyBeams(vec3 hdrColor, vec2 screenPosition) {
  float radius = length(screenPosition);
  // Mirrored angle: the left and right lobes carve IDENTICALLY, so the two
  // bursts read as one symmetric pair of prisms.
  float angle = atan(screenPosition.y, abs(screenPosition.x));
  float t = uTime * 0.12;
  float dispersion = 0.035 + 0.05 * radius;
  /* Cursor effects ride the carve's own per-channel sampling: at the lens'
     rim the spectrum fringes (weak-lensing chromatic aberration, the ring
     term peaks halfway down the falloff), and in chroma mode the whole
     carve shears apart, each channel reading the profile at its own angle
     so the rays split into R/G/B copies around the cursor. */
  float rim = gFall * (1.0 - gFall) * 4.0;
  dispersion += uCursorStrength * (gLens * rim * 0.09 + gChroma * gFall * (0.22 + 0.18 * radius));
  vec3 beams = vec3(
    beamProfile(angle + dispersion, t),
    beamProfile(angle, t),
    beamProfile(angle - dispersion, t)
  );
  // The rays stream from the SIDES: the carve fades to nothing toward
  // vertical, so no beam ever points down from the top or up from the
  // bottom. Those regions keep only the base field's calm.
  float horizontality = pow(max(cos(angle), 0.0), 2.4);
  // The center keeps its calm; the beams own everything outward of it.
  float radial = smoothstep(0.05, 0.6, radius) * horizontality;
  vec3 gain = mix(vec3(1.0), 0.22 + beams * 1.55, radial);
  vec3 carved = hdrColor * gain;
  // Absolute-light cores: where all three channels agree a beam is hot,
  // pour desaturated (white) energy back down the ray so the core reads
  // as light itself rather than a saturated hue.
  float core = beams.r * beams.g * beams.b;
  float luma = dot(hdrColor, vec3(0.2126, 0.7152, 0.0722));
  carved += vec3(luma) * core * 1.35 * radial;
  return carved;
}

vec3 applyToneMapping(vec3 hdrColor) {
  vec3 value = clamp(hdrColor / uExposureScale, vec3(-10.0), vec3(10.0));
  vec3 exponentialValue = exp(2.0 * value);
  vec3 mappedColor = (exponentialValue - 1.0) / max(exponentialValue + 1.0, vec3(uSafeMinimum));
  // Absolute light: hot cores snap toward pure white instead of saturating
  // into a hue, so the brightest beam reads as light itself.
  float luma = dot(mappedColor, vec3(0.2126, 0.7152, 0.0722));
  mappedColor = mix(mappedColor, vec3(1.0), pow(clamp(luma, 0.0, 1.0), 4.0) * 0.6);
  return clamp(mappedColor, 0.0, 1.0);
}

void main() {
  gLens = (uEffectMode > 0.5 && uEffectMode < 1.5) ? 1.0 : 0.0;
  gDither = (uEffectMode > 1.5 && uEffectMode < 2.5) ? 1.0 : 0.0;
  gChroma = (uEffectMode > 2.5) ? 1.0 : 0.0;
  vec2 screenPosition = warpAroundCursor(getScreenCoordinates(gl_FragCoord.xy));
  vec3 rayDirection = getViewRay(screenPosition);
  float fieldTime = uTime * uFieldTimeRate;
  float cameraTravel = uTime * uForwardTravelRate;
  float rayDepth = uInitialDepth;
  vec3 accumulatedColor = vec3(0.0);

  for (int traceIndex = TRACE_START_INDEX; traceIndex < TRACE_STEP_COUNT; ++traceIndex) {
    float tracePhase = float(traceIndex) + 13.0;
    vec3 rayPosition = rayDirection * rayDepth;
    vec3 travelingPosition = rayPosition;
    travelingPosition.z += cameraTravel;
    vec3 warpedPosition = deformDomain(travelingPosition, rayDepth, fieldTime, tracePhase);
    float localDepth = warpedPosition.z - cameraTravel;
    float fieldDistance = evaluateFieldDistance(warpedPosition, localDepth, rayDepth);
    vec3 palette = getTracePalette(tracePhase);
    accumulatedColor += accumulateLight(palette, fieldDistance, rayDepth);
    rayDepth += fieldDistance;
  }

  accumulatedColor = applyBeams(accumulatedColor, screenPosition);
  gl_FragColor = vec4(applyDitherHalo(applyChromaFringe(applyToneMapping(accumulatedColor))), 1.0);
}
`;

export const UNIFORM_KEYS: (keyof PrismaticParams)[] = [
  'initialDepth',
  'safeMinimum',
  'fieldTimeRate',
  'forwardTravelRate',
  'domainStrength',
  'domainScale',
  'domainAttenuation',
  'cameraFocalLength',
  'fieldSlope',
  'fieldDetailScale',
  'distanceBase',
  'distanceDepthFactor',
  'exposureScale',
];

type Engine = {
  canvas: HTMLCanvasElement;
  gl: WebGLRenderingContext;
  resolutionLoc: WebGLUniformLocation | null;
  timeLoc: WebGLUniformLocation | null;
  paramLocs: Map<keyof PrismaticParams, WebGLUniformLocation | null>;
  /**
   * Draws one frame at the given size into the bottom-left corner of the GL
   * canvas and returns the canvas to blit from.
   * The trailing six numbers are the cursor-effect uniforms (cursor x/y in
   * shader screen space, eased strength, mode index, smoothed velocity in
   * kpx/s, and CSS-px-per-screen-unit scale) — the first five are zero for
   * a field with no effect engaged.
   */
  draw: (
    width: number,
    height: number,
    time: number,
    params: PrismaticParams,
    fxX: number,
    fxY: number,
    fxStrength: number,
    fxMode: number,
    fxVel: number,
    fxScale: number
  ) => HTMLCanvasElement;
};

/**
 * Per-field cursor-effect state. Positions are fractions of the field
 * canvas's own box (top-left origin); the draw converts them to shader
 * screen space at the field's current size. `engaged` keeps the shared rAF
 * alive while a cursor is inside the field or the strength is still
 * draining after it left — and nothing else.
 */
type EffectState = {
  host: HTMLElement;
  modes: readonly PrismaticEffectMode[];
  mode: PrismaticEffectMode | 'off';
  hovering: boolean;
  engaged: boolean;
  /** True while a menu preview pins the cursor to its showcase point. */
  pinned: boolean;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  strength: number;
  strengthTarget: number;
  vel: number;
  velRaw: number;
  lastMoveT: number;
  lastTickT: number;
  touchTimer: ReturnType<typeof setTimeout> | undefined;
  pulseTimer: ReturnType<typeof setTimeout> | undefined;
  engage: () => void;
  detach: () => void;
};

type Subscriber = {
  target: HTMLCanvasElement;
  blit: CanvasRenderingContext2D;
  params: PrismaticParams;
  dpr: number;
  speed: number;
  running: boolean;
  visible: boolean;
  startTime: number;
  observer?: IntersectionObserver;
  resize?: ResizeObserver;
  effect?: EffectState;
};

/** The moment a still field shows: under reduced motion, while paused, and for renderStatic(). */
const STATIC_TIME = 10;

let engine: Engine | null = null;
let engineFailed = false;
const subscribers = new Set<Subscriber>();
let frameId = 0;

/* the context goes once the last field has: it is lost on purpose and the next field builds a new one */
const release = glRelease(
  () => {
    const gone = engine;
    engine = null;
    if (gone) loseGl(gone.gl);
  },
  () => subscribers.size > 0
);

/**
 * Debug probe for perf checks (rAF-idle and engagement assertions in the
 * screenshot harness). One mutated object, no per-frame allocation.
 */
const debugProbe = { ticks: 0, strength: 0, mode: 'off' };
if (typeof window !== 'undefined') {
  (window as Window & { __prism?: typeof debugProbe }).__prism = debugProbe;
}

function compile(gl: WebGLRenderingContext, type: number, src: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('prismatic-field: could not create shader');
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(`prismatic-field compile: ${gl.getShaderInfoLog(shader)}`);
  }
  return shader;
}

/** Builds the one shared context, or returns null once we know it cannot work. */
function getEngine(): Engine | null {
  if (engine) return engine;
  if (engineFailed) return null;

  const canvas = document.createElement('canvas');
  let gl: WebGLRenderingContext | null = null;
  try {
    gl = canvas.getContext('webgl', {
      antialias: false,
      alpha: false,
      powerPreference: 'high-performance',
      // The engine canvas is read back via drawImage in the same task as the
      // draw call; without this the buffer may already be cleared.
      preserveDrawingBuffer: true,
    }) as WebGLRenderingContext | null;
  } catch {
    engineFailed = true;
    return null;
  }
  if (!gl) {
    engineFailed = true;
    return null;
  }
  const ctx = gl;

  let program: WebGLProgram;
  try {
    const created = ctx.createProgram();
    if (!created) {
      engineFailed = true;
      return null;
    }
    program = created;
    ctx.attachShader(program, compile(ctx, ctx.VERTEX_SHADER, VERT));
    ctx.attachShader(program, compile(ctx, ctx.FRAGMENT_SHADER, FRAG));
    ctx.linkProgram(program);
    if (!ctx.getProgramParameter(program, ctx.LINK_STATUS)) {
      engineFailed = true;
      return null;
    }
  } catch {
    engineFailed = true;
    return null;
  }
  ctx.useProgram(program);

  const buffer = ctx.createBuffer();
  ctx.bindBuffer(ctx.ARRAY_BUFFER, buffer);
  ctx.bufferData(ctx.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), ctx.STATIC_DRAW);
  const posLoc = ctx.getAttribLocation(program, 'position');
  ctx.enableVertexAttribArray(posLoc);
  ctx.vertexAttribPointer(posLoc, 2, ctx.FLOAT, false, 0, 0);

  const resolutionLoc = ctx.getUniformLocation(program, 'uResolution');
  const timeLoc = ctx.getUniformLocation(program, 'uTime');
  const cursorLoc = ctx.getUniformLocation(program, 'uCursor');
  const cursorStrengthLoc = ctx.getUniformLocation(program, 'uCursorStrength');
  const effectModeLoc = ctx.getUniformLocation(program, 'uEffectMode');
  const cursorVelLoc = ctx.getUniformLocation(program, 'uCursorVel');
  const fxScaleLoc = ctx.getUniformLocation(program, 'uFxScale');
  const paramLocs = new Map<keyof PrismaticParams, WebGLUniformLocation | null>();
  UNIFORM_KEYS.forEach((key) => {
    paramLocs.set(key, ctx.getUniformLocation(program, `u${key.charAt(0).toUpperCase()}${key.slice(1)}`));
  });

  // Contexts are lost on GPU resets and on tab recovery; rebuild on restore
  // rather than leaving every field black.
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    if (engine?.canvas === canvas) engine = null;
  });

  engine = {
    canvas,
    gl: ctx,
    resolutionLoc,
    timeLoc,
    paramLocs,
    draw(width, height, time, params, fxX, fxY, fxStrength, fxMode, fxVel, fxScale) {
      // The canvas only grows. Resizing it reallocates the drawing buffer,
      // and with two fields of different sizes on screen that happened
      // twice a frame; each field draws into the bottom-left corner instead.
      if (canvas.width < width || canvas.height < height) {
        canvas.width = Math.max(canvas.width, width);
        canvas.height = Math.max(canvas.height, height);
      }
      ctx.viewport(0, 0, width, height);
      ctx.uniform2f(resolutionLoc, width, height);
      ctx.uniform1f(timeLoc, time);
      ctx.uniform2f(cursorLoc, fxX, fxY);
      ctx.uniform1f(cursorStrengthLoc, fxStrength);
      ctx.uniform1f(effectModeLoc, fxMode);
      ctx.uniform1f(cursorVelLoc, fxVel);
      ctx.uniform1f(fxScaleLoc, fxScale);
      UNIFORM_KEYS.forEach((key) => ctx.uniform1f(paramLocs.get(key) ?? null, params[key]));
      ctx.drawArrays(ctx.TRIANGLES, 0, 3);
      return canvas;
    },
  };
  return engine;
}

function sizeOf(sub: Subscriber): { width: number; height: number } {
  const width = Math.max(1, Math.floor((sub.target.clientWidth || 1) * sub.dpr));
  const height = Math.max(1, Math.floor((sub.target.clientHeight || 1) * sub.dpr));
  return { width, height };
}

function renderSubscriber(sub: Subscriber, time: number) {
  const active = getEngine();
  if (!active) return;
  const { width, height } = sizeOf(sub);
  if (sub.target.width !== width || sub.target.height !== height) {
    sub.target.width = width;
    sub.target.height = height;
  }
  // Cursor uniforms: canvas-box fractions → the shader's screen space
  // ((2·frag − res) / res.y), so the GLSL never needs the canvas box.
  // fxScale = CSS px per screen unit, which makes the effects physical:
  // one screen unit is half the canvas height, so scale = clientHeight/2.
  const fx = sub.effect;
  let fxX = 0;
  let fxY = 0;
  let fxStrength = 0;
  let fxMode = 0;
  let fxVel = 0;
  const fxScale = height / (2 * sub.dpr);
  if (fx && fx.mode !== 'off' && fx.strength > 0.001) {
    fxX = (2 * fx.x - 1) * (width / height);
    fxY = 1 - 2 * fx.y;
    fxStrength = fx.strength;
    fxMode = EFFECT_INDEX[fx.mode];
    fxVel = fx.vel;
  }
  sub.target.style.imageRendering = fxMode === EFFECT_INDEX.dither ? 'pixelated' : '';
  const source = active.draw(
    width,
    height,
    time,
    sub.params,
    fxX,
    fxY,
    fxStrength,
    fxMode,
    fxVel,
    fxScale
  );
  // GL's origin is bottom-left, so the field sits at the canvas's bottom rows.
  sub.blit.drawImage(source, 0, source.height - height, width, height, 0, 0, width, height);
}

/**
 * Ease the cursor state toward its targets — exponential smoothing tuned to
 * feel critically damped (no overshoot, fast pursuit). When the strength has
 * fully drained after a pointerleave the field disengages, which is what
 * lets the shared rAF loop stop again.
 */
function stepEffect(fx: EffectState, now: number) {
  const dt = Math.min(Math.max((now - fx.lastTickT) / 1000, 0.001), 0.1);
  fx.lastTickT = now;
  const posK = 1 - Math.exp(-dt * 13);
  fx.x += (fx.targetX - fx.x) * posK;
  fx.y += (fx.targetY - fx.y) * posK;
  const strengthK = 1 - Math.exp(-dt * (fx.strengthTarget > fx.strength ? 7.5 : 4.5));
  fx.strength += (fx.strengthTarget - fx.strength) * strengthK;
  fx.vel += (fx.velRaw - fx.vel) * (1 - Math.exp(-dt * 9));
  fx.velRaw *= Math.exp(-dt * 5);
  if (fx.strengthTarget === 0 && fx.strength < 0.004) {
    fx.strength = 0;
    fx.vel = 0;
    fx.velRaw = 0;
    fx.engaged = false;
  }
  debugProbe.strength = fx.strength;
  debugProbe.mode = fx.mode;
}

function tick(now: number) {
  frameId = 0;
  debugProbe.ticks++;
  // Skip everything the viewer cannot see: a paused field, one scrolled out of
  // view, or a backgrounded tab. Most pages mount two fields and show one.
  const hidden = typeof document !== 'undefined' && document.hidden;
  if (!hidden) {
    for (const sub of subscribers) {
      const engaged = sub.effect !== undefined && sub.effect.engaged;
      if ((!sub.running && !engaged) || !sub.visible) continue;
      if (engaged && sub.effect) stepEffect(sub.effect, now);
      renderSubscriber(sub, ((now - sub.startTime) / 1000) * sub.speed);
    }
  }
  schedule();
}

function schedule() {
  /* an engine that could not rebuild its context draws nothing: no frames */
  if (frameId || engineFailed) return;
  let anyActive = false;
  for (const sub of subscribers) {
    // A field draws while it animates — and also while a cursor is engaged
    // with it (hovering, or the strength still draining after leave).
    if ((sub.running || sub.effect?.engaged === true) && sub.visible) {
      anyActive = true;
      break;
    }
  }
  // With nothing to draw the loop stops entirely rather than spinning.
  if (anyActive) frameId = requestAnimationFrame(tick);
}

/**
 * Wire pointer tracking on the field's host element. Mouse/pen: enter and
 * move aim the cursor and ease strength up; leave eases it down. Touch: a
 * tap plants the cursor with a burst of velocity and lets it ripple out.
 */
function attachEffects(sub: Subscriber, options: PrismaticEffectsOptions): EffectState {
  const initial = options.initial ?? options.modes[0] ?? 'off';
  const state: EffectState = {
    host: options.host,
    modes: options.modes,
    mode: initial === 'off' || options.modes.includes(initial) ? initial : 'off',
    hovering: false,
    engaged: false,
    pinned: false,
    x: 0.5,
    y: 0.5,
    targetX: 0.5,
    targetY: 0.5,
    strength: 0,
    strengthTarget: 0,
    vel: 0,
    velRaw: 0,
    lastMoveT: 0,
    lastTickT: 0,
    touchTimer: undefined,
    pulseTimer: undefined,
    engage: () => undefined,
    detach: () => undefined,
  };

  const engage = () => {
    if (state.mode === 'off') return;
    state.strengthTarget = 1;
    if (!state.engaged) {
      state.engaged = true;
      state.lastTickT = performance.now();
      // A fresh engagement snaps the cursor to the pointer instead of
      // flying in from wherever it last drained out.
      if (state.strength < 0.02) {
        state.x = state.targetX;
        state.y = state.targetY;
      }
      schedule();
    }
  };
  state.engage = engage;

  /**
   * Update the aim point from a pointer event; returns false off-box.
   * The point CLAMPS to the canvas box: hosts often extend past the field
   * (the locadex plate's terminal below its light strip), and the effect
   * should track along the field's nearest edge rather than fly offscreen.
   * Velocity is physical (kpx/s) so the dither halo breathes the same on
   * every mount. A menu preview pin owns the aim until it releases.
   */
  const aim = (event: PointerEvent): boolean => {
    if (state.pinned) return true;
    const rect = sub.target.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return false;
    const nx = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1);
    const ny = Math.min(Math.max((event.clientY - rect.top) / rect.height, 0), 1);
    const t = performance.now();
    const dt = Math.max((t - state.lastMoveT) / 1000, 1 / 240);
    state.velRaw = Math.min(
      Math.hypot((nx - state.targetX) * rect.width, (ny - state.targetY) * rect.height) / dt / 1000,
      3
    );
    state.targetX = nx;
    state.targetY = ny;
    state.lastMoveT = t;
    return true;
  };

  const onEnter = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return;
    state.hovering = true;
    if (state.mode === 'off') return;
    if (aim(event)) engage();
  };
  const onMove = (event: PointerEvent) => {
    if (event.pointerType === 'touch' || state.mode === 'off') return;
    state.hovering = true;
    if (aim(event)) engage();
  };
  const onLeave = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return;
    state.hovering = false;
    state.strengthTarget = 0;
  };
  const onDown = (event: PointerEvent) => {
    if (event.pointerType !== 'touch' || state.mode === 'off') return;
    if (!aim(event)) return;
    state.velRaw = 2.4; // the tap ripples the effect open
    engage();
    clearTimeout(state.touchTimer);
    state.touchTimer = setTimeout(() => {
      state.strengthTarget = 0;
    }, 900);
  };

  options.host.addEventListener('pointerenter', onEnter);
  options.host.addEventListener('pointermove', onMove);
  options.host.addEventListener('pointerleave', onLeave);
  options.host.addEventListener('pointerdown', onDown);
  state.detach = () => {
    options.host.removeEventListener('pointerenter', onEnter);
    options.host.removeEventListener('pointermove', onMove);
    options.host.removeEventListener('pointerleave', onLeave);
    options.host.removeEventListener('pointerdown', onDown);
    clearTimeout(state.touchTimer);
    clearTimeout(state.pulseTimer);
  };
  return state;
}

/**
 * Registers a field. Returns null only when WebGL is unavailable, in which case
 * the caller's canvas is left untouched and the parent's own background shows.
 */
export function createPrismaticField(
  canvas: HTMLCanvasElement,
  options: PrismaticOptions = {}
): PrismaticFieldHandle | null {
  if (!getEngine()) return null;

  const blit = canvas.getContext('2d');
  if (!blit) return null;

  const reduced = prefersReducedMotion();

  const sub: Subscriber = {
    target: canvas,
    blit,
    params: { ...PRISMATIC_PRESETS[options.preset ?? '1'], ...options.params },
    dpr: options.dpr ?? Math.min(window.devicePixelRatio || 1, 1),
    speed: options.speed ?? 1,
    running: !reduced,
    visible: true,
    startTime: performance.now(),
  };
  // Effects are pointer-driven motion: under reduced motion they never
  // attach, so the field stays exactly the static frame it always was.
  if (!reduced && options.effects && options.effects.modes.length > 0) {
    sub.effect = attachEffects(sub, options.effects);
  }
  subscribers.add(sub);

  if (typeof IntersectionObserver !== 'undefined') {
    sub.observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (!entry) return;
        sub.visible = entry.isIntersecting;
        schedule();
      },
      { rootMargin: '120px' }
    );
    sub.observer.observe(canvas);
  }

  // A stilled field (reduced motion or paused) re-renders its one frame at a
  // new size; a running field re-measures every frame.
  if (typeof ResizeObserver !== 'undefined') {
    sub.resize = new ResizeObserver(() => {
      if (!sub.running) renderSubscriber(sub, STATIC_TIME);
    });
    sub.resize.observe(canvas);
  }

  if (reduced) renderSubscriber(sub, STATIC_TIME);
  else schedule();

  return {
    setParams(patch) {
      Object.assign(sub.params, patch);
      if (!sub.running) renderSubscriber(sub, STATIC_TIME);
    },
    pause() {
      sub.running = false;
    },
    resume() {
      if (reduced || sub.running) return;
      sub.running = true;
      sub.startTime = performance.now();
      schedule();
    },
    renderStatic(time = STATIC_TIME) {
      renderSubscriber(sub, time);
    },
    setEffectMode(mode) {
      const fx = sub.effect;
      if (!fx || fx.mode === mode) return;
      if (mode !== 'off' && !fx.modes.includes(mode)) return;
      fx.mode = mode;
      // Switching off drains gracefully; switching modes while the pointer
      // is already inside re-engages so the new mode shows immediately.
      if (mode === 'off') fx.strengthTarget = 0;
      else if (fx.hovering) fx.engage();
    },
    getEffectMode() {
      return sub.effect?.mode ?? 'off';
    },
    previewPulse(x, y) {
      const fx = sub.effect;
      if (!fx || fx.mode === 'off') return;
      fx.pinned = true;
      fx.targetX = x;
      fx.targetY = y;
      if (fx.strength < 0.02) {
        fx.x = x;
        fx.y = y;
      }
      fx.velRaw = 1.4;
      fx.strengthTarget = 1;
      if (!fx.engaged) {
        fx.engaged = true;
        fx.lastTickT = performance.now();
      }
      schedule();
      // Touch has no chip-leave: unpin on a timer, and drain unless a real
      // pointer is inside the host keeping the effect alive.
      clearTimeout(fx.pulseTimer);
      fx.pulseTimer = setTimeout(() => {
        fx.pinned = false;
        if (!fx.hovering) fx.strengthTarget = 0;
      }, 2600);
    },
    previewRelease() {
      const fx = sub.effect;
      if (!fx) return;
      fx.pinned = false;
      clearTimeout(fx.pulseTimer);
      if (!fx.hovering) fx.strengthTarget = 0;
    },
    destroy() {
      sub.effect?.detach();
      sub.observer?.disconnect();
      sub.resize?.disconnect();
      subscribers.delete(sub);
      // The one context outlives each field and goes with the last one
      // (release): lost on purpose, it frees its place in the browser's
      // context budget at once rather than at garbage collection.
      if (subscribers.size === 0) release.idle();
    },
  };
}
