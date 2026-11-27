import React from 'react';
import {SPARKS, SparkSpec} from '../lib/sparks';
import {StripField, THEME, mix, withAlpha} from '../lib/palette';
import {cycle, keyframes, lerp} from '../lib/anim';
import {LyricDust} from './LyricDust';

const BASE_STRIP_HEIGHT = 64; // the player's strip bar is 64 px tall

export type StripLyricState = {
  text: string;
  opacity: number;
  previous?: string;
  previousOpacity?: number;
  previousBlur?: number;
};

export type StarlightStripProps = {
  width: number;
  height: number;
  progress: number;
  time: number;
  field: StripField;
  paper?: string;
  surface?: string;
  cover: React.ReactNode;
  title: string;
  artist: string;
  lyric: StripLyricState;
  lyricFontSize: number;
  durationSec: number;
  front?: number;
  /** 1 = full chrome (cover, identity, times); 0 = lyric-only macro. */
  chromeOpacity?: number;
  dust?: {
    text: string;
    elapsed: number;
    dissolve: number;
    tail: number;
    idPrefix: string;
  } | null;
};

const formatTime = (sec: number) => {
  const total = Math.max(0, Math.floor(sec));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
};

const GlowLayer: React.FC<{
  scale: number;
  glow: string;
  time: number;
  variant: 'glow' | 'haze';
}> = ({scale, glow, time, variant}) => {
  const period = variant === 'glow' ? 7.6 : 10.3;
  const delay = variant === 'glow' ? -2.4 : -6.7;
  const p = cycle(time, period, delay);
  if (variant === 'glow') {
    const opacity = keyframes(p, [
      [0, 0.36],
      [0.5, 0.76],
      [1, 0.36],
    ]);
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
    const s = keyframes(p, [
      [0, 1.02],
      [0.5, 1.08],
      [1, 1.02],
    ]);
    return (
      <div
        style={{
          position: 'absolute',
          inset: `${-8 * scale}px ${-20 * scale}px`,
          backgroundImage: glow,
          opacity,
          transform: `translate(${x * scale}px, ${y * scale}px) scale(${s})`,
          pointerEvents: 'none',
        }}
      />
    );
  }
  const opacity = keyframes(p, [
    [0, 0.24],
    [0.5, 0.48],
    [1, 0.24],
  ]);
  const x = keyframes(p, [
    [0, -8],
    [0.5, 12],
    [1, -8],
  ]);
  return (
    <div
      style={{
        position: 'absolute',
        inset: `${-8 * scale}px ${-20 * scale}px`,
        backgroundImage: glow,
        opacity,
        transform: `scaleX(-1) translateX(${x * scale}px)`,
        pointerEvents: 'none',
      }}
    />
  );
};

const StripSpark: React.FC<{
  spec: SparkSpec;
  index: number;
  playedWidth: number;
  scale: number;
  time: number;
  paper: string;
  color: string;
}> = ({spec, index, playedWidth, scale, time, paper, color}) => {
  const flow = cycle(time, spec.flow, spec.flowDelay);
  const flowOpacity = keyframes(
    flow,
    [
      [0, 0],
      [0.06, 1],
      [0.85, 1],
      [1, 0],
    ],
    (x) => x,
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
  const size = spec.size * scale;
  const isCross = index % 6 === 1;
  const core = mix(paper, color, 0.72);

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: `${spec.top}%`,
        width: playedWidth,
        height: 1 * scale,
        pointerEvents: 'none',
        transform: `translate(${-playedWidth * flow}px, ${spec.y * scale * flow}px)`,
        opacity: flowOpacity,
      }}
    >
      <span
        style={{
          position: 'absolute',
          left: `calc(100% - ${2 * scale}px)`,
          top: 0,
          width: size,
          height: size,
          borderRadius: '50%',
          background: core,
          color,
          boxShadow: `0 0 ${4 * scale}px ${1 * scale}px ${color}, 0 0 ${
            10 * scale
          }px ${2 * scale}px ${withAlpha(color, 0.58)}`,
          opacity: pulseOpacity,
          transform: `scale(${pulseScale})`,
        }}
      >
        {isCross && (
          <>
            <span
              style={{
                position: 'absolute',
                left: -3 * scale,
                top: `calc(50% - ${0.5 * scale}px)`,
                width: `calc(100% + ${6 * scale}px)`,
                height: 1 * scale,
                background: `linear-gradient(to right, transparent, ${paper}, transparent)`,
                opacity: 0.9,
              }}
            />
            <span
              style={{
                position: 'absolute',
                left: -3 * scale,
                top: `calc(50% - ${0.5 * scale}px)`,
                width: `calc(100% + ${6 * scale}px)`,
                height: 1 * scale,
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

export const StarlightStrip: React.FC<StarlightStripProps> = ({
  width,
  height,
  progress,
  time,
  field,
  paper = THEME.paper,
  surface = THEME.surface,
  cover,
  title,
  artist,
  lyric,
  lyricFontSize,
  durationSec,
  front = 0,
  chromeOpacity = 1,
  dust,
}) => {
  const s = height / BASE_STRIP_HEIGHT;
  const coverSize = height * 0.97;
  const coverX = 14;
  const barX = 24 + height;
  const barW = width - barX - 16;
  const p = Math.min(1, Math.max(0, progress));
  const playedWidth = barW * p;
  const sparkScale = s * 1.15;

  const fadePx = Math.max(24, Math.min(80, barW * 0.045));
  const playedMask =
    p >= 0.999
      ? undefined
      : `linear-gradient(to right, #000 calc(${p * 100}% - ${fadePx}px), transparent ${p * 100}%)`;

  const verticalMask = `linear-gradient(to bottom, transparent 0px, #000 ${
    height * 0.094
  }px, #000 ${height * 0.297}px, rgba(0,0,0,0.25) ${
    height * 0.406
  }px, rgba(0,0,0,0.25) ${height * 0.609}px, #000 ${
    height * 0.75
  }px, #000 ${height * 0.922}px, transparent ${height}px)`;

  const tint = mix(field.spark[1], field.spark[4], 0.68);
  const core = mix(paper, tint, 0.85);

  const lyricStyle: React.CSSProperties = {
    fontFamily:
      '"PingFang SC", "Hiragino Sans GB", "Helvetica Neue", Arial, sans-serif',
    fontSize: lyricFontSize,
    lineHeight: 1.2,
    letterSpacing: '0.02em',
    color: paper,
    textShadow: `0 1.5px 2px rgba(5,7,12,0.95), 0 0 8px rgba(5,7,12,0.55), 0 0 22px rgba(242,237,226,0.16)`,
    whiteSpace: 'nowrap',
  };

  return (
    <div style={{position: 'relative', width, height}}>
      <div
        style={{
          position: 'absolute',
          left: coverX,
          top: (height - coverSize) / 2,
          width: coverSize,
          height: coverSize,
          boxShadow: '0 18px 44px rgba(0,0,0,0.5)',
          borderRadius: 10,
          opacity: chromeOpacity,
        }}
      >
        {cover}
      </div>

      <div
        style={{
          position: 'absolute',
          left: barX,
          top: 0,
          width: barW,
          height,
          borderRadius: 6 * s,
          overflow: 'hidden',
          background: '#0a0e15',
          boxShadow:
            '0 30px 90px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.06)',
        }}
      >
        {/* quiet field */}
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

        {/* played field: clipped at the playhead, softened over its last 60 px */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            overflow: 'hidden',
            backgroundImage: field.glow,
            clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`,
            maskImage: playedMask,
            WebkitMaskImage: playedMask,
          }}
        >
          <GlowLayer scale={height / BASE_STRIP_HEIGHT} glow={field.glow} time={time} variant="glow" />
          <GlowLayer scale={height / BASE_STRIP_HEIGHT} glow={field.glow} time={time} variant="haze" />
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
                <StripSpark
                  key={i}
                  spec={spec}
                  index={i}
                  playedWidth={playedWidth}
                  scale={sparkScale}
                  time={time}
                  paper={paper}
                  color={field.spark[spec.color]}
                />
              ))}
          </div>
        </div>

        {/* seek glass */}
        {front > 0.001 && (
          <>
            <div
              style={{
                position: 'absolute',
                left: `${p * 100}%`,
                top: 0,
                height: '100%',
                width: height * 2.4,
                transform: `translateX(-100%) scaleX(${lerp(0.8, 1.3, front)})`,
                transformOrigin: 'right center',
                background: `radial-gradient(ellipse at right center, ${withAlpha(
                  core,
                  0.48,
                )}, ${withAlpha(field.spark[4], 0.2)} 38%, transparent 76%)`,
                opacity: front * 0.65,
                pointerEvents: 'none',
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: `${p * 100}%`,
                top: 0,
                height: '100%',
                width: height * 1.0,
                transform: 'translateX(-100%)',
                transformOrigin: 'right center',
                borderRadius: 6 * s,
                background: `linear-gradient(to bottom, ${withAlpha(
                  paper,
                  0.24,
                )}, transparent 22%, transparent 76%, ${withAlpha(
                  core,
                  0.16,
                )}), linear-gradient(to right, transparent, ${withAlpha(
                  core,
                  0.18,
                )} 30%, ${withAlpha(core, 0.44)} 78%, ${withAlpha(core, 0.68)})`,
                boxShadow: `inset ${-2 * (height / BASE_STRIP_HEIGHT)}px 0 0 ${withAlpha(
                  paper,
                  0.72,
                )}, inset 0 1px 0 ${withAlpha(paper, 0.55)}`,
                maskImage: 'linear-gradient(to right, transparent, #000 32%)',
                WebkitMaskImage:
                  'linear-gradient(to right, transparent, #000 32%)',
                opacity: front * 0.55,
                pointerEvents: 'none',
              }}
            />
          </>
        )}

        {/* identity */}
        <div
          style={{
            position: 'absolute',
            left: 12 * s,
            top: 0,
            height: '100%',
            width: 112 * s,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            zIndex: 2,
            pointerEvents: 'none',
            opacity: chromeOpacity,
            textShadow:
              '0 1px 2px rgba(5,7,12,0.9), 0 0 8px rgba(5,7,12,0.45)',
          }}
        >
          <strong
            style={{
              fontFamily:
                '"PingFang SC", "Hiragino Sans GB", "Helvetica Neue", Arial, sans-serif',
              fontSize: 13 * s,
              fontWeight: 500,
              lineHeight: 1.25,
              color: paper,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {title}
          </strong>
          <span
            style={{
              marginTop: 3,
              fontFamily:
                '"PingFang SC", "Hiragino Sans GB", "Helvetica Neue", Arial, sans-serif',
              fontSize: 11 * s,
              lineHeight: 1.2,
              color: paper,
              opacity: 0.8,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {artist}
          </span>
        </div>

        {/* lyric */}
        <div
          style={{
            position: 'absolute',
            left: 136 * s,
            right: 136 * s,
            top: 0,
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: lyricFontSize * 2.4,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <span style={{...lyricStyle, opacity: lyric.opacity}}>
              {lyric.text}
            </span>
            {lyric.previous && (lyric.previousOpacity ?? 0) > 0.001 && (
              <span
                style={{
                  ...lyricStyle,
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  opacity: lyric.previousOpacity,
                  filter: `blur(${(lyric.previousBlur ?? 0).toFixed(2)}px)`,
                }}
              >
                {lyric.previous}
              </span>
            )}
          </div>
        </div>

        {/* times */}
        <span
          style={{
            position: 'absolute',
            left: 12 * s,
            bottom: 8,
            zIndex: 2,
            fontFamily:
              '"SF Mono", "Menlo", "Helvetica Neue", Arial, sans-serif',
            fontSize: 14,
            fontVariantNumeric: 'tabular-nums',
            color: paper,
            opacity: 0.38 * chromeOpacity,
            pointerEvents: 'none',
          }}
        >
          {formatTime(durationSec * p)}
        </span>
        <span
          style={{
            position: 'absolute',
            right: 12 * s,
            bottom: 8,
            zIndex: 2,
            fontFamily:
              '"SF Mono", "Menlo", "Helvetica Neue", Arial, sans-serif',
            fontSize: 14,
            fontVariantNumeric: 'tabular-nums',
            color: paper,
            opacity: 0.38 * chromeOpacity,
            pointerEvents: 'none',
          }}
        >
          {formatTime(durationSec)}
        </span>

        {dust && (
          <LyricDust
            text={dust.text}
            elapsed={dust.elapsed}
            dissolve={dust.dissolve}
            tail={dust.tail}
            fontSize={lyricFontSize}
            width={barW}
            height={height}
            colors={[...field.spark, paper]}
            idPrefix={dust.idPrefix}
            strength={0.6}
          />
        )}
      </div>
    </div>
  );
};
