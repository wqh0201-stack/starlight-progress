import React from 'react';
import {AbsoluteFill, staticFile} from 'remotion';
import {THEME} from '../lib/palette';
import {rand} from '../lib/anim';

export const Background: React.FC<{t: number}> = ({t}) => {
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
          left: 240,
          top: 640,
          width: 1440,
          height: 280,
          background:
            'radial-gradient(ellipse at center, rgba(120,190,220,0.09), transparent 70%)',
          filter: 'blur(34px)',
        }}
      />
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at 50% 46%, transparent 34%, rgba(0,0,0,0.62) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};

export const CoverArt: React.FC<{t: number; size: number}> = ({t, size}) => {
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
        width: size,
        height: size,
        borderRadius: 10,
        overflow: 'hidden',
        background:
          'radial-gradient(circle at 26% 22%, rgba(111,211,230,0.92), transparent 34%),' +
          'radial-gradient(circle at 74% 26%, rgba(143,127,232,0.72), transparent 40%),' +
          'radial-gradient(circle at 62% 78%, rgba(232,138,168,0.62), transparent 44%),' +
          'radial-gradient(circle at 18% 84%, rgba(232,187,122,0.55), transparent 40%),' +
          'linear-gradient(150deg, #0a1020 0%, #131a2e 55%, #080b14 100%)',
        boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.08)',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: '-6%',
          transform: `scale(${1 + 0.04 * (t / 18)})`,
          transformOrigin: '55% 45%',
        }}
      >
        <div
          style={{
            position: 'absolute',
            right: -18,
            bottom: -22,
            width: size * 0.88,
            height: size * 0.88,
            borderRadius: '50%',
            background:
              'radial-gradient(circle at 32% 26%, #2c3b58 0%, #0a0f1a 68%)',
            boxShadow:
              'inset -5px 4px 14px rgba(140,200,255,0.26), 0 0 22px rgba(120,180,255,0.14)',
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
            left: 10,
            bottom: 8,
            fontFamily:
              '-apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif',
            fontSize: 6,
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

export const TopChrome: React.FC<{left: string; right: string}> = ({
  left,
  right,
}) => (
  <>
    <div
      style={{
        position: 'absolute',
        left: 64,
        top: 54,
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "PingFang SC", "Helvetica Neue", Arial, sans-serif',
        fontSize: 11,
        letterSpacing: '0.32em',
        color: 'rgba(242,237,226,0.42)',
        textTransform: 'uppercase',
      }}
    >
      {left}
    </div>
    <div
      style={{
        position: 'absolute',
        right: 64,
        top: 54,
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "PingFang SC", "Helvetica Neue", Arial, sans-serif',
        fontSize: 11,
        letterSpacing: '0.32em',
        color: 'rgba(242,237,226,0.42)',
        textTransform: 'uppercase',
      }}
    >
      {right}
    </div>
  </>
);
