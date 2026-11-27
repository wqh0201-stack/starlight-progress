/**
 * The colour engine, ported from Hana Player (ui/app.js: stripColorField).
 *
 * Six zones are read from the album cover (2 rows x 3 columns). Each zone
 * contributes:
 *   - one pool in the quiet field, the same hue at L .24 (dark) / .79 (light)
 *   - one bright spark colour, the zone hue with S x1.15 and L clamped to
 *     [.62, .78] (dark) so a star never disappears into the field
 *   - one pool in the played glow, 22% x 90% ellipses alternating high/low
 *
 * The demo uses six synthetic zone colours from its own cover artwork; the
 * derivation below is the same code path the player runs on real pixels.
 */

export type HSL = [number, number, number];

export type StripField = {
  /** Six radial pools + a diagonal wash, used at 10% and 88% under the track. */
  field: string;
  /** Six soft ellipses, used as the played-region aurora. */
  glow: string;
  /** Six star colours, one per cover zone. */
  spark: string[];
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export const hslToRgb = (h: number, s: number, l: number): [number, number, number] => {
  const hue = ((h % 360) + 360) % 360;
  const sat = clamp01(s);
  const lig = clamp01(l);
  const c = (1 - Math.abs(2 * lig - 1)) * sat;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = lig - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (hue < 60) {
    r = c;
    g = x;
  } else if (hue < 120) {
    r = x;
    g = c;
  } else if (hue < 180) {
    g = c;
    b = x;
  } else if (hue < 240) {
    g = x;
    b = c;
  } else if (hue < 300) {
    r = x;
    b = c;
  } else {
    r = c;
    b = x;
  }
  return [
    Math.round((r + m) * 255),
    Math.round((g + m) * 255),
    Math.round((b + m) * 255),
  ];
};

export const cssHsl = (h: number, s: number, l: number) => {
  const [r, g, b] = hslToRgb(h, s, l);
  return `rgb(${r}, ${g}, ${b})`;
};

export const parseRgb = (color: string): [number, number, number] => {
  const hex = color.trim().match(/^#([0-9a-f]{3,8})$/i);
  if (hex) {
    let h = hex[1];
    if (h.length === 3 || h.length === 4) h = h.replace(/(.)/g, '$1$1');
    if (h.length >= 6) {
      return [
        parseInt(h.slice(0, 2), 16),
        parseInt(h.slice(2, 4), 16),
        parseInt(h.slice(4, 6), 16),
      ];
    }
  }
  const m = color.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i);
  if (!m) return [255, 255, 255];
  return [Number(m[1]), Number(m[2]), Number(m[3])];
};

export const withAlpha = (color: string, a: number) => {
  const [r, g, b] = parseRgb(color);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
};

/** CSS color-mix(in srgb, a `t`, b) for two opaque rgb() strings. */
export const mix = (a: string, b: string, t: number) => {
  const [ar, ag, ab] = parseRgb(a);
  const [br, bg, bb] = parseRgb(b);
  const k = clamp01(t);
  return `rgb(${Math.round(ar * k + br * (1 - k))}, ${Math.round(
    ag * k + bg * (1 - k),
  )}, ${Math.round(ab * k + bb * (1 - k))})`;
};

export const buildStripField = (zones: HSL[]): StripField => {
  const field =
    zones
      .map(
        ([h, s], i) =>
          `radial-gradient(ellipse at ${(i % 3) * 50}% ${
            i < 3 ? 0 : 100
          }%, ${cssHsl(h, s, 0.24)}, transparent 68%)`,
      )
      .reverse()
      .join(',') +
    `,linear-gradient(${cssHsl(zones[0][0], zones[0][1], 0.22)}, ${cssHsl(
      zones[5][0],
      zones[5][1],
      0.22,
    )})`;

  const spark = zones.map(([h, s, l]) => {
    // Bright cover sample: raise the zone lightness into the star band.
    const brightL = Math.max(0.62, Math.min(0.78, l * 1.9 + 0.08));
    return cssHsl(h, Math.min(1, s * 1.15), brightL);
  });

  const glow = spark
    .map(
      (color, i) =>
        `radial-gradient(ellipse 22% 90% at ${8 + i * 17}% ${
          i % 2 ? 88 : 12
        }%, ${color}, transparent 80%)`,
    )
    .join(',');

  return {field, glow, spark};
};

/** Cover artwork for the demo: 夜航星, six zones, two rows by three columns. */
export const DEMO_ZONES: HSL[] = [
  [222, 0.56, 0.3], // indigo
  [188, 0.55, 0.34], // teal
  [268, 0.48, 0.34], // violet
  [338, 0.44, 0.34], // rose
  [204, 0.52, 0.32], // steel blue
  [36, 0.46, 0.36], // amber
];

export const DEMO_FIELD = buildStripField(DEMO_ZONES);

export const THEME = {
  ink: '#05070c',
  surface: '#0b0f16',
  panel: '#121722',
  paper: '#f2ede2',
  muted: 'rgba(242,237,226,0.52)',
  line: 'rgba(242,237,226,0.16)',
};
