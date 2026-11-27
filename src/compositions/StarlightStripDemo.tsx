import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {StarlightStrip, StripLyricState} from '../components/StarlightStrip';
import {Background, CoverArt, TopChrome} from '../components/Stage';
import {DEMO_FIELD, THEME} from '../lib/palette';
import {clamp, easeOutCubic, section} from '../lib/anim';
import {
  lyricAppear,
  lyricDissolve,
  lyricTiming,
  LyricTiming,
} from '../lib/lyric';

const STRIP_W = 1680;
const STRIP_H = 112;
const STRIP_X = 60;
const STRIP_Y = 448;
const LYRIC_FONT = 38;
const DURATION_SEC = 284;

const LYRICS = [
  '把夜色折成一张唱片',
  '让风替我们翻页',
  '星光落在唱针上',
];

type Switch = {
  at: number;
  from: number;
  to: number;
  timing: LyricTiming;
};

const SWITCHES: Switch[] = [
  {at: 4.6, from: 0, to: 1, timing: lyricTiming(3.2, 4.8)},
  {at: 9.4, from: 1, to: 2, timing: lyricTiming(4.8, 0)},
];

const progressAt = (t: number) =>
  0.16 * section(t, 1.0, 2.2, easeOutCubic) +
  0.18 * section(t, 2.2, 4.6) +
  0.18 * section(t, 4.6, 9.4) +
  0.1 * section(t, 9.4, 11.8) +
  0.14 * section(t, 11.9, 13.0, easeOutCubic) +
  0.04 * section(t, 13.0, 18);

type LyricAt = StripLyricState & {
  dust: {
    text: string;
    elapsed: number;
    dissolve: number;
    tail: number;
    idPrefix: string;
  } | null;
};

const lyricAt = (t: number): LyricAt => {
  for (let i = 0; i < SWITCHES.length; i++) {
    const s = SWITCHES[i];
    const start = s.at - s.timing.lead / 1000;
    const end = s.at + s.timing.particles / 1000;
    if (t >= start && t <= end) {
      const elapsed = (t - start) * 1000;
      const dissolve = lyricDissolve(elapsed, s.timing.dissolve);
      return {
        text: LYRICS[s.to],
        opacity:
          t < s.at
            ? 0
            : lyricAppear((t - s.at) * 1000, s.timing.appear),
        previous: LYRICS[s.from],
        previousOpacity: dissolve.opacity,
        previousBlur: dissolve.blur,
        dust: {
          text: LYRICS[s.from],
          elapsed,
          dissolve: s.timing.dissolve,
          tail: s.timing.tail,
          idPrefix: `switch-${i}`,
        },
      };
    }
  }

  const index =
    t < SWITCHES[0].at ? 0 : t < SWITCHES[1].at ? 1 : 2;
  return {
    text: LYRICS[index],
    opacity:
      index === 0 ? section(t, 1.2, 1.9, easeOutCubic) : 1,
    dust: null,
  };
};

export const StarlightStripDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const progress = progressAt(t);
  const lyric = lyricAt(t);
  const barTime = t + 3.2;

  const enter = section(t, 0.3, 1.2, easeOutCubic);
  const stripDim = 1 - 0.42 * section(t, 14.6, 15.4);
  const ignite =
    0.55 * section(t, 1.0, 1.25) * (1 - section(t, 1.7, 2.4));
  const seek =
    section(t, 11.7, 11.95, easeOutCubic) *
    (1 - section(t, 12.2, 13.2));
  const front = Math.max(ignite, seek);

  const zoom =
    1 +
    0.55 *
      Math.max(
        section(t, 4.0, 4.35) * (1 - section(t, 5.5, 5.95)),
        section(t, 8.7, 9.05) * (1 - section(t, 10.9, 11.35)),
      );

  const dustPulse = lyric.dust
    ? Math.sin(
        Math.PI *
          clamp(
            lyric.dust.elapsed /
              Math.max(1, lyric.dust.dissolve + lyric.dust.tail),
          ),
      )
    : 0;

  const endIn = section(t, 14.7, 15.5, easeOutCubic);
  const endOut = section(t, 17.25, 17.85);
  const fade = clamp(1 - section(t, 0, 0.6) + section(t, 17.4, 18));

  return (
    <AbsoluteFill style={{background: THEME.ink}}>
      <Background t={t} />

      {/* a pool of light under the strip, brighter while the lyric is dusting */}
      <div
        style={{
          position: 'absolute',
          left: 260,
          top: 330,
          width: 1400,
          height: 340,
          background: `radial-gradient(ellipse at center, rgba(120,185,225,${
            0.09 + dustPulse * 0.05
          }), transparent 70%)`,
          filter: 'blur(32px)',
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          position: 'absolute',
          left: STRIP_X,
          top: STRIP_Y,
          opacity: enter * stripDim,
          transform: `translateY(${(1 - enter) * 26}px) scale(${
            (0.985 + 0.015 * enter) * zoom
          })`,
          transformOrigin: '900px 56px',
        }}
      >
        <StarlightStrip
          width={STRIP_W}
          height={STRIP_H}
          progress={progress}
          time={barTime}
          field={DEMO_FIELD}
          cover={<CoverArt t={t} size={STRIP_H * 0.97} />}
          title="夜航星"
          artist="星尘电台"
          lyric={lyric}
          lyricFontSize={LYRIC_FONT}
          durationSec={DURATION_SEC}
          front={front}
          chromeOpacity={1 - Math.min(1, (zoom - 1) / 0.55)}
          dust={lyric.dust}
        />
      </div>

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 700,
          textAlign: 'center',
          opacity: endIn * (1 - endOut),
          transform: `translateY(${(1 - endIn) * 26}px)`,
        }}
      >
        <div
          style={{
            fontFamily: '"Songti SC", "STSong", "Noto Serif SC", Georgia, serif',
            fontSize: 64,
            fontWeight: 600,
            letterSpacing: '0.10em',
            color: THEME.paper,
          }}
        >
          星光进度条
        </div>
        <div
          style={{
            marginTop: 18,
            fontFamily:
              '-apple-system, BlinkMacSystemFont, "PingFang SC", "Helvetica Neue", Arial, sans-serif',
            fontSize: 13,
            letterSpacing: '0.44em',
            color: 'rgba(242,237,226,0.54)',
            textTransform: 'uppercase',
          }}
        >
          歌词消散 · Lyric Stardust
        </div>
        <div
          style={{
            margin: '26px auto 0',
            width: 64,
            height: 1,
            background: 'rgba(242,237,226,0.22)',
          }}
        />
        <div
          style={{
            marginTop: 22,
            fontFamily: '"SF Mono", "Menlo", "Consolas", monospace',
            fontSize: 10,
            letterSpacing: '0.20em',
            color: 'rgba(242,237,226,0.38)',
            textTransform: 'uppercase',
          }}
        >
          Hana Player / Strip Layout · 2026
        </div>
      </div>

      <TopChrome
        left="Hana Player · Strip Layout"
        right="Starlight Progress / Lyric Stardust"
      />

      <AbsoluteFill
        style={{
          background: '#000',
          opacity: fade,
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};
