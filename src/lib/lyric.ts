import {clamp, smoothstep} from './anim';

export type LyricTiming = {
  dissolve: number;
  lead: number;
  appear: number;
  tail: number;
  particles: number;
};

/**
 * Port of the player's stripLyricTransitionDuration(). The 1.3 multiplier is
 * the "slower" pass the user asked for; the new line still lands on the beat
 * because lead eats into the dissolve, not into the interval.
 */
export const lyricTiming = (interval: number, nextInterval = 0): LyricTiming => {
  const pace = clamp(interval, 0.35, 3.2);
  let dissolve = Math.round((200 + pace * 80) * 1.3);
  let appear = Math.round((150 + pace * 40) * 1.3);
  const tail = Math.round((300 + pace * 150) * 1.3);
  let particles = dissolve + tail;
  if (nextInterval > 0) {
    dissolve = Math.min(dissolve, Math.round(Math.max(150, nextInterval * 650)));
    appear = Math.min(appear, Math.round(Math.max(110, nextInterval * 520)));
    particles = Math.min(particles, Math.round(Math.max(220, nextInterval * 900)));
  }
  const lead = Math.round(dissolve * 0.72);
  appear = Math.min(appear, particles - lead - 16);
  return {dissolve, lead, appear, tail, particles};
};

/** The old sentence disappears with opacity + a sub-pixel blur, not a wipe. */
export const lyricDissolve = (elapsedMs: number, dissolveMs: number) => {
  const p = smoothstep(0, 1, clamp(elapsedMs / Math.max(1, dissolveMs)));
  return {opacity: 1 - p, blur: p * 0.8};
};

export const lyricAppear = (elapsedMs: number, appearMs: number) =>
  smoothstep(0, 1, clamp(elapsedMs / Math.max(1, appearMs)));
