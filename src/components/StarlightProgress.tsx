import React, {CSSProperties} from 'react';
import {SPARKS, SparkSpec} from '../lib/sparks';
import {StripField, THEME, mix, withAlpha} from '../lib/palette';
import {clamp, cycle, easeInOutCubic, keyframes, lerp} from '../lib/anim';

const BASE_HEIGHT = 14; // the production bar height all px values were authored at

export type StarlightProgressProps = {
  /** 0..1 */
  progress: number;
  width: number;
  height?: number;
  /** Seconds since the composition started; drives every ambient cycle. */
  time: number;
  field: StripField;
  paper?: string;
  surface?: string;
  showTime?: boolean;
  durationSec?: number;
  /** 0..1 seek-band intensity (the glass front that appears while scrubbing). */
  front?: number;
  style?: CSSProperties;
};

const formatTime = (sec: number) => {
  const total = Math.max(0, Math.floor(sec));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
};

const GlowLayer: React.FC<{
  unit: number;
  glow: string;
  time: number;
  variant: 'glow' | 'haze';
}> = ({unit, glow, time, variant}) => {
  const period = variant === 'glow' ? 7.6 : 10.3;
  const delay = variant === 'glow' ? -2.4 : -6.7;
  const p = cycle(time, period, delay);
  const opacity =
    variant === 'glow'
      ? keyframes(p, [
          [0, 0.36],
          [0.5, 0.76],
          [1, 0.36],
        ])
      : keyframes(p, [
          [0, 0.24],
          [0.5, 0.48],
          [1, 0.24],
        ]);
  if (variant === 'glow') {
    const x = keyframes(p, [
      [0, -10],
      [0.5, 10],
      [1, -10],
    ]);
    const y = keyframes(p, [
      [0, -2],
      [0.5, 3],
      [1, -2],
    ]);
    const scale = keyframes(p, [
      [0, 1.02],
      [0.5, 1.08],
      [1, 1.02],
    ]);
    return (
      <div
        style={{
          position: 'absolute',
          inset: `${-8 * unit}px ${-20 * unit}px`,
          backgroundImage: glow,
          opacity,
          transform: `translate(${x * unit}px, ${y * unit}px) scale(${scale})`,
          pointerEvents: 'none',
        }}
      />
    );
  }
  const x = keyframes(p, [
    [0, -8],
    [0.5, 12],
    [1, -8],
  ]);
  return (
    <div
      style={{
        position: 'absolute',
        inset: `${-8 * unit}px ${-20 * unit}px`,
        backgroundImage: glow,
        opacity,
        transform: `scaleX(-1) translateX(${x * unit}px)`,
        pointerEvents: 'none',
      }}
    />
  );
};

const Spark: React.FC<{
  spec: SparkSpec;
  index: number;
  playedWidth: number;
  unit: number;
  time: number;
  paper: string;
  color: string;
}> = ({spec, index, playedWidth, unit, time, paper, color}) => {
  const flow = cycle(time, spec.flow, spec.flowDelay);
  const flowOpacity = keyframes(
    flow,
    [
      [0, 0],
      [0.06, 1],
      [0.85, 1],
      [1, 0],
    ],
    (x) => x, // strip-ambient-flow is linear
  );
  const pulse = cycle(time, spec.period, spec.delay);
  const pulseOpacity = keyframes(pulse, [
    [0, 0.18],
    [0.28, 0.68],
    [0.55, 1],
    [0.78, 0.38],
    [1, 0.18],
  ]);
  const pulseScale = keyframes(pulse, [
    [0, 0.65],
    [0.55, 1.25],
    [1, 0.65],
  ]);

  const size = spec.size * unit;
  const isCross = index % 6 === 1; // .strip-flight:nth-child(6n+2)
  const core = mix(paper, color, 0.72);

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: `${spec.top}%`,
        width: playedWidth,
        height: 1 * unit,
        pointerEvents: 'none',
        transform: `translate(${-playedWidth * flow}px, ${spec.y * unit * flow}px)`,
        opacity: flowOpacity,
      }}
    >
      <span
        style={{
          position: 'absolute',
          left: `calc(100% - ${2 * unit}px)`,
          top: 0,
          width: size,
          height: size,
          borderRadius: '50%',
          background: core,
          color,
          boxShadow: `0 0 ${4 * unit}px ${1 * unit}px ${color}, 0 0 ${
            10 * unit
          }px ${2 * unit}px ${withAlpha(color, 0.58)}`,
          opacity: pulseOpacity,
          transform: `scale(${pulseScale})`,
          transformOrigin: 'center',
        }}
      >
        {isCross && (
          <>
            <span
              style={{
                position: 'absolute',
                left: -3 * unit,
                top: `calc(50% - ${0.5 * unit}px)`,
                width: `calc(100% + ${6 * unit}px)`,
                height: 1 * unit,
                background: `linear-gradient(to right, transparent, ${paper}, transparent)`,
                opacity: 0.9,
              }}
            />
            <span
              style={{
                position: 'absolute',
                left: -3 * unit,
                top: `calc(50% - ${0.5 * unit}px)`,
                width: `calc(100% + ${6 * unit}px)`,
                height: 1 * unit,
                background: `linear-gradient(to right, transparent, ${paper}, transparent)`,
                opacity: 0.9,
                transform: 'rotate(90deg)',
              }}
            />
          </>
        )}
      </span>
    </div>
  );
};

export const StarlightProgress: React.FC<StarlightProgressProps> = ({
  progress,
  width,
  height = BASE_HEIGHT,
  time,
  field,
  paper = THEME.paper,
  surface = THEME.surface,
  showTime = true,
  durationSec = 284,
  front = 0,
  style,
}) => {
  const unit = height / BASE_HEIGHT;
  const p = clamp(progress);
  const playedWidth = width * p;

  const verticalMask = `linear-gradient(to bottom, transparent 0px, #000 ${
    3 * unit
  }px, #000 ${8 * unit}px, rgba(0,0,0,0.44) ${13 * unit}px, rgba(0,0,0,0.44) ${
    17 * unit
  }px, #000 ${23 * unit}px, #000 ${27 * unit}px, transparent ${28 * unit}px)`;

  const tint = mix(field.spark[1], field.spark[4], 0.68);
  const core = mix(paper, tint, 0.85);

  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        ...style,
      }}
    >
      {/* quiet track: the six-zone field, veiled by the surface, at 10% + 88% */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 999,
          overflow: 'hidden',
          background: '#0a0e15',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: field.field,
            opacity: 0.1,
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: field.field,
            opacity: 0.88,
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: withAlpha(surface, 0.38),
          }}
        />
      </div>

      {/* played region: clipped at the playhead, six-pool aurora + drifting sparks */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 999,
          overflow: 'hidden',
          backgroundImage: field.glow,
          clipPath: `inset(0 ${(1 - p) * 100}% 0 0 round 999px)`,
        }}
      >
        <GlowLayer unit={unit} glow={field.glow} time={time} variant="glow" />
        <GlowLayer unit={unit} glow={field.glow} time={time} variant="haze" />

        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            maskImage: verticalMask,
            WebkitMaskImage: verticalMask,
          }}
        >
          {playedWidth > 0.5 &&
            SPARKS.map((spec, i) => (
              <Spark
                key={i}
                spec={spec}
                index={i}
                playedWidth={playedWidth}
                unit={unit}
                time={time}
                paper={paper}
                color={field.spark[spec.color]}
              />
            ))}
        </div>
      </div>

      {/* seek glass: only while scrubbing, anchored to the exact playhead */}
      {front > 0.001 && (
        <>
          <div
            style={{
              position: 'absolute',
              left: `${p * 100}%`,
              top: 0,
              height: '100%',
              width: clamp(50, width * 0.26, 140) * unit,
              transform: `translateX(-100%) scaleX(${lerp(0.8, 1.3, front)})`,
              transformOrigin: 'right center',
              borderRadius: 999,
              background: `radial-gradient(ellipse at right center, ${withAlpha(
                core,
                0.48,
              )}, ${withAlpha(field.spark[4], 0.2)} 38%, transparent 76%)`,
              opacity: front,
              pointerEvents: 'none',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: `${p * 100}%`,
              top: 0,
              height: '100%',
              width: clamp(24, width * 0.07, 64) * unit,
              transform: 'translateX(-100%)',
              transformOrigin: 'right center',
              borderRadius: 999,
              background: `linear-gradient(to bottom, ${withAlpha(
                paper,
                0.26,
              )}, transparent 22%, transparent 76%, ${withAlpha(
                core,
                0.16,
              )}), linear-gradient(to right, transparent, ${withAlpha(
                core,
                0.18,
              )} 30%, ${withAlpha(core, 0.44)} 78%, ${withAlpha(core, 0.68)})`,
              boxShadow: `inset ${-1.5 * unit}px 0 0 ${withAlpha(
                paper,
                0.92,
              )}, inset ${-8 * unit}px 0 ${16 * unit}px ${-8 * unit}px ${withAlpha(
                paper,
                0.48,
              )}, inset 0 ${1 * unit}px 0 ${withAlpha(paper, 0.55)}, inset 0 ${
                -1 * unit
              }px 0 ${withAlpha(paper, 0.26)}`,
              maskImage: 'linear-gradient(to right, transparent, #000 32%)',
              WebkitMaskImage:
                'linear-gradient(to right, transparent, #000 32%)',
              opacity: front,
              pointerEvents: 'none',
            }}
          />
        </>
      )}

      {showTime && (
        <>
          <span
            style={{
              position: 'absolute',
              zIndex: 2,
              left: 9 * unit,
              top: '50%',
              transform: 'translateY(-50%)',
              fontFamily:
                '-apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif',
              fontSize: 11 * unit,
              fontWeight: 500,
              lineHeight: 1,
              fontVariantNumeric: 'tabular-nums',
              color: paper,
              textShadow: `0 ${1 * unit}px ${3 * unit}px ${withAlpha(
                surface,
                0.76,
              )}`,
              pointerEvents: 'none',
            }}
          >
            {formatTime(durationSec * p)}
          </span>
          <span
            style={{
              position: 'absolute',
              zIndex: 2,
              right: 9 * unit,
              top: '50%',
              transform: 'translateY(-50%)',
              fontFamily:
                '-apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif',
              fontSize: 11 * unit,
              fontWeight: 500,
              lineHeight: 1,
              fontVariantNumeric: 'tabular-nums',
              color: paper,
              textShadow: `0 ${1 * unit}px ${3 * unit}px ${withAlpha(
                surface,
                0.76,
              )}`,
              pointerEvents: 'none',
            }}
          >
            {formatTime(durationSec)}
          </span>
        </>
      )}
    </div>
  );
};
