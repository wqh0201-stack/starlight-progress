import React from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {StarlightProgress} from '../components/StarlightProgress';
import {DEMO_FIELD, DEMO_ZONES, THEME, cssHsl, withAlpha} from '../lib/palette';
import {
  clamp,
  easeInOutCubic,
  easeOutCubic,
  lerp,
  rand,
  section,
  smoothstep,
} from '../lib/anim';

const CARD = {x: 320, y: 300, w: 1280, h: 366, r: 30};
const PAD = 48;
const COVER = 180;
const COL_X = PAD + COVER + 40; // 268
const COL_W = CARD.w - PAD - COL_X; // 964
const BAR = {x: COL_X, y: 258, w: COL_W, h: 24};
const BAR_ABS_X = CARD.x + BAR.x;
const BAR_ABS_Y = CARD.y + BAR.y;
const BAR_CENTER_Y = BAR_ABS_Y + BAR.h / 2;
const DURATION_SEC = 284;

const FONT_UI =
  '-apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Helvetica Neue", Arial, sans-serif';
const FONT_SERIF = '"Songti SC", "STSong", "Noto Serif SC", Georgia, serif';
const FONT_MONO = '"SF Mono", "Menlo", "Consolas", monospace';

/** Progress across the 15 seconds: ignition, playback, a seek, then drift. */
const progressAt = (t: number) => {
  const ignition = 0.2 * section(t, 1.2, 2.6, easeOutCubic);
  const playback = 0.16 * section(t, 2.6, 5.4);
  const macro = 0.24 * section(t, 5.4, 10.0);
  const seek = 0.16 * section(t, 11.2, 12.15, easeOutCubic);
  const tail = 0.03 * section(t, 12.15, 15);
  return ignition + playback + macro + seek + tail;
};

type Camera = {s: number; tx: number; ty: number};

const macroCamera = (progress: number, targetX: number, scale = 3.8): Camera => ({
  s: scale,
  tx: targetX - scale * (BAR_ABS_X + progress * BAR.w),
  ty: 560 - scale * BAR_CENTER_Y,
});

const cameraAt = (t: number, progress: number): Camera => {
  if (t <= 5.2) return {s: 1, tx: 0, ty: 0};
  if (t < 6.4) {
    const k = section(t, 5.2, 6.4, easeInOutCubic);
    const startHead = BAR_ABS_X + progressAt(5.2) * BAR.w;
    const targetX = lerp(startHead, 1100, k);
    const macro = macroCamera(progress, targetX);
    return {
      s: lerp(1, macro.s, k),
      tx: lerp(0, macro.tx, k),
      ty: lerp(0, macro.ty, k),
    };
  }
  if (t <= 10.0) {
    const targetX = 1100 + 350 * smoothstep(6.4, 10.0, t);
    return macroCamera(progress, targetX);
  }
  if (t < 11.2) {
    const k = section(t, 10.0, 11.2, easeInOutCubic);
    const macro = macroCamera(progressAt(10.0), 1450);
    return {
      s: lerp(macro.s, 1, k),
      tx: lerp(macro.tx, 0, k),
      ty: lerp(macro.ty, 0, k),
    };
  }
  return {s: 1, tx: 0, ty: 0};
};

const CoverArt: React.FC<{t: number}> = ({t}) => {
  const stars = Array.from({length: 16}, (_, i) => ({
    x: rand(i + 1) * 100,
    y: rand(i + 9) * 100,
    size: 0.6 + rand(i + 21) * 1.4,
    opacity: 0.25 + rand(i + 33) * 0.6,
  }));
  return (
    <div
      style={{
        position: 'relative',
        width: COVER,
        height: COVER,
        borderRadius: 18,
        overflow: 'hidden',
        background:
          'radial-gradient(circle at 26% 22%, rgba(111,211,230,0.92), transparent 34%),' +
          'radial-gradient(circle at 74% 26%, rgba(143,127,232,0.72), transparent 40%),' +
          'radial-gradient(circle at 62% 78%, rgba(232,138,168,0.62), transparent 44%),' +
          'radial-gradient(circle at 18% 84%, rgba(232,187,122,0.55), transparent 40%),' +
          'linear-gradient(150deg, #0a1020 0%, #131a2e 55%, #080b14 100%)',
        boxShadow:
          '0 24px 50px rgba(0,0,0,0.5), inset 0 0 0 1px rgba(255,255,255,0.08)',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: '-6%',
          transform: `scale(${1 + 0.035 * (t / 15)})`,
          transformOrigin: '55% 45%',
        }}
      >
        <div
          style={{
            position: 'absolute',
            right: -30,
            bottom: -36,
            width: 150,
            height: 150,
            borderRadius: '50%',
            background:
              'radial-gradient(circle at 32% 26%, #2c3b58 0%, #0a0f1a 68%)',
            boxShadow:
              'inset -7px 5px 20px rgba(140,200,255,0.26), 0 0 34px rgba(120,180,255,0.14)',
          }}
        />
        {stars.map((star, i) => (
          <span
            key={i}
            style={{
              position: 'absolute',
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: star.size,
              height: star.size,
              borderRadius: '50%',
              background: 'rgba(240,245,255,0.9)',
              opacity: star.opacity,
            }}
          />
        ))}
        <div
          style={{
            position: 'absolute',
            left: 14,
            bottom: 12,
            fontFamily: FONT_UI,
            fontSize: 7,
            letterSpacing: '0.28em',
            color: 'rgba(242,237,226,0.62)',
            textTransform: 'uppercase',
          }}
        >
          Starlight Session
        </div>
      </div>
    </div>
  );
};

const Background: React.FC<{t: number}> = ({t}) => {
  const stars = Array.from({length: 84}, (_, i) => ({
    x: rand(i + 3) * 1920,
    y: rand(i + 71) * 1080,
    size: 0.5 + rand(i + 17) * 1.5,
    phase: rand(i + 41) * Math.PI * 2,
  }));
  return (
    <AbsoluteFill style={{background: THEME.ink, overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          inset: '-8%',
          transform: `translate(${Math.sin(t * 0.11) * 16}px, ${
            Math.cos(t * 0.09) * 12
          }px)`,
          background:
            'radial-gradient(900px 720px at 18% 16%, rgba(88,190,210,0.22), transparent 66%),' +
            'radial-gradient(1000px 820px at 84% 74%, rgba(150,120,220,0.20), transparent 66%),' +
            'radial-gradient(760px 620px at 68% 10%, rgba(220,140,170,0.13), transparent 66%),' +
            'radial-gradient(700px 600px at 12% 86%, rgba(232,187,122,0.10), transparent 66%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `url(${staticFile('grain.png')})`,
          backgroundRepeat: 'repeat',
          backgroundSize: '256px 256px',
          opacity: 0.1,
          mixBlendMode: 'overlay',
        }}
      />
      {stars.map((star, i) => (
        <span
          key={i}
          style={{
            position: 'absolute',
            left: star.x,
            top: star.y,
            width: star.size,
            height: star.size,
            borderRadius: '50%',
            background: 'rgba(242,237,226,0.8)',
            opacity: 0.12 + 0.22 * (0.5 + 0.5 * Math.sin(t * 0.9 + star.phase)),
          }}
        />
      ))}
      <div
        style={{
          position: 'absolute',
          left: 300,
          top: 700,
          width: 1320,
          height: 260,
          background:
            'radial-gradient(ellipse at center, rgba(120,190,220,0.10), transparent 70%)',
          filter: 'blur(30px)',
        }}
      />
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at 50% 44%, transparent 32%, rgba(0,0,0,0.62) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};

const TopChrome: React.FC = () => (
  <>
    <div
      style={{
        position: 'absolute',
        left: 64,
        top: 54,
        fontFamily: FONT_UI,
        fontSize: 11,
        letterSpacing: '0.32em',
        color: 'rgba(242,237,226,0.42)',
        textTransform: 'uppercase',
      }}
    >
      Hana Player&nbsp;&nbsp;·&nbsp;&nbsp;Motion Study
    </div>
    <div
      style={{
        position: 'absolute',
        right: 64,
        top: 54,
        fontFamily: FONT_UI,
        fontSize: 11,
        letterSpacing: '0.32em',
        color: 'rgba(242,237,226,0.42)',
        textTransform: 'uppercase',
      }}
    >
      Starlight Progress
    </div>
  </>
);

const Annotation: React.FC<{
  x: number;
  y: number;
  lineToY: number;
  opacity: number;
  side: 'above' | 'below';
  title: string;
  sub: string;
}> = ({x, y, lineToY, opacity, side, title, sub}) => {
  const lineTop = side === 'above' ? y + 58 : lineToY;
  const lineBottom = side === 'above' ? lineToY : y - 10;
  const lineHeight = Math.max(0, lineBottom - lineTop);
  return (
    <div style={{position: 'absolute', inset: 0, opacity, pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          left: x - 340,
          top: y,
          width: 340,
          textAlign: 'right',
          fontFamily: FONT_UI,
        }}
      >
        <div
          style={{
            fontSize: 19,
            color: 'rgba(242,237,226,0.92)',
            letterSpacing: '0.02em',
          }}
        >
          {title}
        </div>
        <div
          style={{
            marginTop: 7,
            fontSize: 10.5,
            letterSpacing: '0.22em',
            color: 'rgba(242,237,226,0.48)',
            textTransform: 'uppercase',
          }}
        >
          {sub}
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          left: x,
          top: lineTop,
          width: 1,
          height: lineHeight,
          background:
            'linear-gradient(to bottom, rgba(242,237,226,0.34), rgba(242,237,226,0.14))',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: x - 2.5,
          top: lineToY - 2.5,
          width: 6,
          height: 6,
          borderRadius: '50%',
          background: 'rgba(242,237,226,0.9)',
          boxShadow: '0 0 8px rgba(242,237,226,0.6)',
        }}
      />
    </div>
  );
};

export const StarlightProgressDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const progress = progressAt(t);
  const cam = cameraAt(t, progress);
  const barTime = t + 4;

  const enter = section(t, 0.35, 1.45, easeOutCubic);
  const chrome = clamp(
    1 - smoothstep(5.15, 5.85, t) + smoothstep(10.3, 10.95, t),
  );
  const barIn = section(t, 0.9, 1.5, easeOutCubic);

  const ignition = 0.9 * section(t, 1.2, 1.5) * (1 - section(t, 2.0, 2.9));
  const seekGlow =
    section(t, 11.05, 11.3, easeOutCubic) * (1 - section(t, 11.7, 12.45));
  const front = Math.max(ignition, seekGlow);

  const headX = cam.tx + cam.s * (BAR_ABS_X + progress * BAR.w);
  const barTop = cam.ty + cam.s * BAR_ABS_Y;
  const barH = BAR.h * cam.s;

  const annA = section(t, 6.6, 7.15) * (1 - section(t, 8.0, 8.5));
  const annB = section(t, 7.5, 8.05) * (1 - section(t, 8.95, 9.45));
  const legend = section(t, 6.9, 7.45) * (1 - section(t, 9.5, 10.0));

  const endIn = section(t, 12.7, 13.5, easeOutCubic);
  const endOut = section(t, 14.35, 14.95);
  const cardDim = 1 - 0.45 * section(t, 12.55, 13.35);

  const fade = clamp(1 - section(t, 0, 0.7) + section(t, 14.3, 15));

  return (
    <AbsoluteFill style={{background: THEME.ink}}>
      <Background t={t} />
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: barTop - 260,
          height: 520,
          background:
            'radial-gradient(ellipse at 50% 50%, rgba(120,185,225,0.11), transparent 70%)',
          opacity: (1 - chrome) * 0.9,
          filter: 'blur(24px)',
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translate(${cam.tx}px, ${cam.ty}px) scale(${cam.s})`,
          transformOrigin: '0 0',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: CARD.x,
            top: CARD.y,
            width: CARD.w,
            height: CARD.h,
            borderRadius: CARD.r,
            opacity: enter * cardDim,
            transform: `translateY(${(1 - enter) * 36}px) scale(${
              0.97 + 0.03 * enter
            })`,
          }}
        >
          {/* the glass card itself dissolves away while the camera is inside the bar */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: CARD.r,
              background:
                'linear-gradient(155deg, rgba(20,26,40,0.90) 0%, rgba(8,11,18,0.94) 62%, rgba(6,8,13,0.96) 100%)',
              border: '1px solid rgba(255,255,255,0.08)',
              boxShadow:
                '0 44px 130px rgba(0,0,0,0.62), inset 0 1px 0 rgba(255,255,255,0.07)',
              overflow: 'hidden',
              opacity: chrome,
            }}
          >
            {/* faint top-left sheen */}
            <div
              style={{
                position: 'absolute',
                left: -120,
                top: -180,
                width: 620,
                height: 420,
                borderRadius: '50%',
                background:
                  'radial-gradient(ellipse at center, rgba(140,200,230,0.10), transparent 68%)',
                filter: 'blur(10px)',
              }}
            />
          </div>

          <div
            style={{
              position: 'absolute',
              left: PAD,
              top: PAD,
              opacity: chrome,
            }}
          >
            <CoverArt t={t} />
          </div>

          <div
            style={{
              position: 'absolute',
              left: COL_X,
              top: PAD + 4,
              width: COL_W,
              opacity: chrome,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                fontFamily: FONT_UI,
                fontSize: 10,
                letterSpacing: '0.30em',
                color: 'rgba(242,237,226,0.42)',
                textTransform: 'uppercase',
              }}
            >
              <span
                style={{
                  width: 5,
                  height: 5,
                  borderRadius: '50%',
                  background: DEMO_FIELD.spark[1],
                  boxShadow: `0 0 8px ${DEMO_FIELD.spark[1]}`,
                }}
              />
              Now Playing
              <span style={{color: 'rgba(242,237,226,0.22)'}}>/</span>
              夜航星
            </div>
            <div
              style={{
                marginTop: 16,
                fontFamily: FONT_SERIF,
                fontSize: 56,
                lineHeight: 1.08,
                fontWeight: 600,
                letterSpacing: '0.02em',
                color: THEME.paper,
              }}
            >
              夜航星
            </div>
            <div
              style={{
                marginTop: 10,
                fontFamily: FONT_UI,
                fontSize: 17,
                letterSpacing: '0.02em',
                color: 'rgba(242,237,226,0.56)',
              }}
            >
              星尘电台&nbsp;&nbsp;·&nbsp;&nbsp;Starlight Session
            </div>
            <div
              style={{
                marginTop: 26,
                fontFamily: FONT_SERIF,
                fontSize: 19,
                letterSpacing: '0.04em',
                color: 'rgba(242,237,226,0.78)',
              }}
            >
              把夜色折成一张唱片
            </div>
            <div
              style={{
                marginTop: 12,
                fontFamily: FONT_UI,
                fontSize: 10,
                letterSpacing: '0.24em',
                color: 'rgba(242,237,226,0.34)',
                textTransform: 'uppercase',
              }}
            >
              Starlight Session&nbsp;&nbsp;·&nbsp;&nbsp;2026
            </div>
          </div>

          <div
            style={{
              position: 'absolute',
              right: PAD,
              top: PAD + 2,
              textAlign: 'right',
              opacity: chrome,
              fontFamily: FONT_MONO,
              fontSize: 9,
              lineHeight: 2,
              letterSpacing: '0.18em',
              color: 'rgba(242,237,226,0.30)',
              textTransform: 'uppercase',
            }}
          >
            <div>Side A</div>
            <div>04:44</div>
            <div>Stereo</div>
          </div>

          <div
            style={{
              position: 'absolute',
              left: BAR.x,
              top: BAR.y,
              width: BAR.w,
              height: BAR.h,
              opacity: barIn,
            }}
          >
            <StarlightProgress
              progress={progress}
              width={BAR.w}
              height={BAR.h}
              time={barTime}
              field={DEMO_FIELD}
              durationSec={DURATION_SEC}
              front={front}
            />
          </div>

          <div
            style={{
              position: 'absolute',
              left: COL_X,
              top: 306,
              width: COL_W,
              display: 'flex',
              justifyContent: 'space-between',
              fontFamily: FONT_UI,
              fontSize: 10,
              letterSpacing: '0.24em',
              color: 'rgba(242,237,226,0.34)',
              textTransform: 'uppercase',
              opacity: chrome,
            }}
          >
            <span>Starlight Progress&nbsp;&nbsp;/&nbsp;&nbsp;Six-Zone Field</span>
            <span>44.1 kHz&nbsp;&nbsp;·&nbsp;&nbsp;24-bit</span>
          </div>
        </div>
      </div>

      {annA > 0.001 && (
        <Annotation
          x={headX - 520}
          y={barTop - 120}
          lineToY={barTop - 10}
          opacity={annA}
          side="above"
          title="36 颗星 · 六档粒径"
          sub="1.1 – 2.8 px / Six-Zone Palette"
        />
      )}
      {annB > 0.001 && (
        <Annotation
          x={headX - 250}
          y={barTop + barH + 58}
          lineToY={barTop + barH + 8}
          opacity={annB}
          side="below"
          title="每 6 颗一颗十字"
          sub="Cross Spark / 0.9 alpha"
        />
      )}

      <div
        style={{
          position: 'absolute',
          right: 64,
          bottom: 66,
          opacity: legend,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <span
          style={{
            fontFamily: FONT_UI,
            fontSize: 10,
            letterSpacing: '0.24em',
            color: 'rgba(242,237,226,0.46)',
            textTransform: 'uppercase',
          }}
        >
          六区封面取色
        </span>
        {DEMO_ZONES.map(([h, s, l], i) => (
          <span
            key={i}
            style={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              background: cssHsl(h, s, Math.max(0.62, Math.min(0.78, l * 1.9 + 0.08))),
              boxShadow: `0 0 7px ${withAlpha(DEMO_FIELD.spark[i], 0.6)}`,
            }}
          />
        ))}
      </div>

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 742,
          textAlign: 'center',
          opacity: endIn * (1 - endOut),
          transform: `translateY(${(1 - endIn) * 26}px)`,
        }}
      >
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontSize: 62,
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
            fontFamily: FONT_UI,
            fontSize: 12,
            letterSpacing: '0.52em',
            color: 'rgba(242,237,226,0.52)',
            textTransform: 'uppercase',
          }}
        >
          Starlight Progress Bar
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
            fontFamily: FONT_MONO,
            fontSize: 10,
            letterSpacing: '0.20em',
            color: 'rgba(242,237,226,0.38)',
            textTransform: 'uppercase',
          }}
        >
          Extracted from Hana Player / 2026
        </div>
      </div>

      <TopChrome />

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
