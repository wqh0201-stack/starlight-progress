export const clamp = (v: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, v));

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const easeInOutSine = (t: number) =>
  -(Math.cos(Math.PI * t) - 1) / 2;
export const easeOutQuint = (t: number) => 1 - Math.pow(1 - t, 5);

/** Number of seconds the current frame sits at. */
export const s = (frame: number, fps: number) => frame / fps;

/** A section of a timeline, clamped and eased. */
export const section = (
  t: number,
  start: number,
  end: number,
  ease: (x: number) => number = (x) => x,
) => ease(clamp((t - start) / (end - start)));

/** Linear interpolation over a list of time/value stops. */
export const track = (
  t: number,
  stops: Array<[number, number]>,
): number => {
  if (t <= stops[0][0]) return stops[0][1];
  for (let i = 0; i < stops.length - 1; i++) {
    const [t0, v0] = stops[i];
    const [t1, v1] = stops[i + 1];
    if (t <= t1) {
      const p = (t - t0) / (t1 - t0 || 1);
      return lerp(v0, v1, p);
    }
  }
  return stops[stops.length - 1][1];
};

/**
 * CSS keyframe sampler. Stops are [position 0..1, value]; each segment uses
 * the supplied easing, matching how a browser applies its timing function
 * between keyframes.
 */
export const keyframes = (
  p: number,
  stops: Array<[number, number]>,
  ease: (x: number) => number = easeInOutCubic,
): number => {
  const x = clamp(p);
  if (x <= stops[0][0]) return stops[0][1];
  for (let i = 0; i < stops.length - 1; i++) {
    const [p0, v0] = stops[i];
    const [p1, v1] = stops[i + 1];
    if (x <= p1) {
      const local = (x - p0) / (p1 - p0 || 1);
      return lerp(v0, v1, ease(local));
    }
  }
  return stops[stops.length - 1][1];
};

/** Where we are inside an infinite CSS animation with a possibly negative delay. */
export const cycle = (t: number, period: number, delay = 0) => {
  const raw = (t - delay) % period;
  return ((raw % period) + period) % period / period;
};

/** Deterministic pseudo-random, so every render sees the same sky. */
export const rand = (seed: number) => {
  let x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  x -= Math.floor(x);
  return x;
};
