import React from 'react';
import {DUST_FALLBACK, LYRIC_DUST} from '../lib/lyric-dust';
import {rand} from '../lib/anim';
import {withAlpha} from '../lib/palette';

export type LyricDustProps = {
  text: string;
  /** Milliseconds since the dissolve started. */
  elapsed: number;
  dissolve: number;
  tail: number;
  fontSize: number;
  width: number;
  height: number;
  /** Six star colours, then the lyric colour. */
  colors: string[];
  strength?: number;
  idPrefix: string;
};

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  glow: number;
  core: number;
  color: number;
  kind: 'dot' | 'nebula' | 'flare';
  trail: boolean;
  ray: number;
};

const buildParticles = (props: LyricDustProps): Particle[] => {
  const {elapsed, dissolve, tail, fontSize, width, height, strength = 0.45} = props;
  const line = LYRIC_DUST[props.text] ?? DUST_FALLBACK;
  const scale = fontSize / 18;
  const out: Particle[] = [];
  const halfW = Math.max(0.001, line.widthEm / 2);
  const halfH = Math.max(0.001, line.heightEm / 2);

  line.points.forEach((point, i) => {
    const seed = i * 31 + 7;
    const rx = rand(seed);
    const ry = rand(seed + 7);
    const ox = point.x / halfW;
    const oy = point.y / halfH;
    const velocity = 0.55 + strength * 0.6;
    const vx = (ox * 34 + (rx - 0.5) * 42) * velocity * scale;
    const vy = (oy * 22 + (ry - 0.5) * 30 - 12) * velocity * scale;
    const amp = (1.4 + rx * 4.2) * scale;
    const phase = ry * Math.PI * 2;
    const kind: Particle['kind'] =
      ry > 0.93 ? 'flare' : ry > 0.8 ? 'nebula' : 'dot';
    const glow =
      (kind === 'nebula'
        ? 9 + rx * 7
        : kind === 'flare'
          ? 7 + rx * 5
          : 3.4 + rx * 2.6) * scale;
    const core = (kind === 'flare' ? 1.5 : kind === 'nebula' ? 0.7 : 0.95) * scale;

    const birth = rand(i + 5) * dissolve * 0.38;
    const age = elapsed - birth;
    if (age <= 0 || age >= tail) return;

    const life = age / tail;
    const fadeIn = Math.min(1, age / 80);
    const fadeOut = Math.max(0, 1 - Math.max(0, life - 0.16) / 0.84);
    const alpha = fadeIn * fadeOut * (0.35 + 0.6 * strength);
    if (alpha < 0.02) return;

    const sec = age / 1000;
    const x =
      width / 2 +
      point.x * fontSize +
      vx * sec +
      Math.sin(sec * 5.2 + phase) * amp * sec;
    const y =
      height / 2 + point.y * fontSize + vy * sec - 3 * sec * sec * scale;
    const shrink = 0.86 + 0.3 * Math.min(1, life);
    const color = Math.floor(rand(seed + 3) * props.colors.length);

    out.push({
      x,
      y,
      vx,
      vy,
      alpha,
      glow: glow * shrink,
      core: core * shrink,
      color,
      kind,
      trail: ry < 0.22,
      ray:
        (3.2 + 3.4 * (1 - Math.min(1, life))) *
        (0.5 + strength) *
        scale,
    });
  });

  return out;
};

export const LyricDust: React.FC<LyricDustProps> = (props) => {
  const {width, height, colors, idPrefix, fontSize} = props;
  const particles = buildParticles(props);
  const scale = fontSize / 18;

  return (
    <svg
      width={width}
      height={height}
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 3,
        pointerEvents: 'none',
        overflow: 'visible',
      }}
    >
      <defs>
        {colors.map((color, i) => (
          <radialGradient key={i} id={`${idPrefix}-${i}`}>
            <stop offset="0" stopColor="rgba(255,255,255,0.98)" />
            <stop offset="0.10" stopColor="rgba(255,255,255,0.86)" />
            <stop offset="0.22" stopColor={withAlpha(color, 0.62)} />
            <stop offset="0.46" stopColor={withAlpha(color, 0.24)} />
            <stop offset="0.72" stopColor={withAlpha(color, 0.07)} />
            <stop offset="1" stopColor={withAlpha(color, 0)} />
          </radialGradient>
        ))}
      </defs>
      {particles.map((p, i) => (
        <g
          key={i}
          opacity={p.alpha}
          transform={`translate(${p.x.toFixed(2)},${p.y.toFixed(2)})`}
        >
          {p.trail && (
            <line
              x1={0}
              y1={0}
              x2={-p.vx * 0.045}
              y2={-p.vy * 0.045}
              stroke={colors[p.color]}
              strokeWidth={0.6 * scale}
              opacity={0.34}
            />
          )}
          <circle
            r={p.glow}
            fill={`url(#${idPrefix}-${p.color})`}
            opacity={p.kind === 'nebula' ? 0.5 : 0.62}
          />
          {p.kind === 'flare' && (
            <path
              d={`M${-p.ray},0H${p.ray}M0,${-p.ray}V${p.ray}`}
              stroke="#ffffff"
              strokeWidth={0.7 * scale}
              opacity={0.5}
            />
          )}
          <circle
            r={p.core}
            fill="#ffffff"
            opacity={p.kind === 'nebula' ? 0.5 : 0.95}
          />
        </g>
      ))}
    </svg>
  );
};
