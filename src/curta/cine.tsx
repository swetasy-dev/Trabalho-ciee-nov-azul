import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);
export const p = (t: number, a: number, b: number, e = easeInOut) => interpolate(t, [a, b], [0, 1], {...clamp, easing: e});

export const useT = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return f / fps;
};

export const FONT = {
  serif: '"Fraunces", Georgia, serif',
  sans: '"Inter", Arial, sans-serif',
  hand: '"Caveat", cursive',
  mono: '"IBM Plex Mono", monospace',
};

/** faixas de cinema + grão + vinheta + leve tremor */
export const CineOverlay: React.FC<{bars?: number; grain?: number}> = ({bars = 1, grain = 0.13}) => {
  const frame = useCurrentFrame();
  const g = Math.floor(frame / 2) % 6;
  const ox = Math.floor(random(`cx${frame}`) * 400);
  const oy = Math.floor(random(`cy${frame}`) * 300);
  const h = 78 * bars;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{overflow: 'hidden', opacity: grain, mixBlendMode: 'overlay'}}>
        <Img src={staticFile(`assets/textures/grain_${g}.png`)} style={{position: 'absolute', left: -ox, top: -oy, width: 2400, height: 1350}} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 75% at 50% 50%, rgba(0,0,0,0) 55%, rgba(10,8,12,0.5) 100%)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: h, background: '#07060A'}} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: h, background: '#07060A'}} />
    </AbsoluteFill>
  );
};

/** movimento lento de câmera */
export const Cam: React.FC<{children: React.ReactNode; dur: number; s0?: number; s1?: number; x?: number; y?: number; ox?: string}> = ({
  children,
  dur,
  s0 = 1,
  s1 = 1.06,
  x = 0,
  y = 0,
  ox = '50% 50%',
}) => {
  const t = useT();
  const k = interpolate(t, [0, dur], [0, 1], {...clamp, easing: Easing.inOut(Easing.sin)});
  return <AbsoluteFill style={{transform: `translate(${x * k}px, ${y * k}px) scale(${s0 + (s1 - s0) * k})`, transformOrigin: ox}}>{children}</AbsoluteFill>;
};

/** mostra um "plano" entre a e b (segundos locais) com fusão suave */
export const Shot: React.FC<{a: number; b: number; children: React.ReactNode; fade?: number}> = ({a, b, children, fade = 0.8}) => {
  const t = useT();
  if (t < a - 0.01 || t > b + fade) return null;
  const o = Math.min(a === 0 ? 1 : p(t, a, a + fade), 1 - p(t, b, b + fade));
  return <AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill>;
};

/** raios de luz cinematográficos */
export const Rays: React.FC<{x: number; y: number; color?: string; strength?: number; angle?: number}> = ({x, y, color = '255,220,170', strength = 0.35, angle = 200}) => {
  const frame = useCurrentFrame();
  const beams = [0, 1, 2, 3, 4, 5];
  return (
    <AbsoluteFill style={{mixBlendMode: 'screen', pointerEvents: 'none'}}>
      {beams.map((i) => {
        const a = angle - 25 + i * 10 + Math.sin(frame / 90 + i) * 2;
        const o = strength * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(frame / 70 + i * 1.7)));
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: 2600,
              height: 60 + (i % 3) * 50,
              transformOrigin: '0 50%',
              transform: `rotate(${a}deg)`,
              background: `linear-gradient(90deg, rgba(${color},${o}) 0%, rgba(${color},0) 75%)`,
              filter: 'blur(18px)',
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** luzes desfocadas (bokeh) */
export const Bokeh: React.FC<{n?: number; color?: string; seed?: string; y0?: number; y1?: number; size?: number; opacity?: number}> = ({
  n = 14,
  color = '255,210,150',
  seed = 'b',
  y0 = 100,
  y1 = 900,
  size = 90,
  opacity = 0.35,
}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen'}}>
      {Array.from({length: n}).map((_, i) => {
        const x = random(`${seed}x${i}`) * 1920 + Math.sin(frame / 120 + i) * 20;
        const y = y0 + random(`${seed}y${i}`) * (y1 - y0) - frame * 0.08 * (0.5 + random(`${seed}v${i}`));
        const s = size * (0.4 + random(`${seed}s${i}`));
        const o = opacity * (0.4 + 0.6 * Math.abs(Math.sin(frame / 60 + i)));
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x - s / 2,
              top: y - s / 2,
              width: s,
              height: s,
              borderRadius: '50%',
              background: `radial-gradient(circle, rgba(${color},${o}) 0%, rgba(${color},${o * 0.6}) 45%, rgba(${color},0) 70%)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** partículas de poeira na luz */
export const Dust: React.FC<{n?: number; seed?: string; color?: string}> = ({n = 40, seed = 'd', color = '255,240,210'}) => {
  const frame = useCurrentFrame();
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}>
      {Array.from({length: n}).map((_, i) => {
        const x = (random(`${seed}${i}`) * 1920 + frame * (0.2 + random(`${seed}a${i}`) * 0.5)) % 1920;
        const y = (random(`${seed}b${i}`) * 1080 + Math.sin(frame / 50 + i) * 15 - frame * 0.15) % 1080;
        return <circle key={i} cx={x} cy={(y + 1080) % 1080} r={1 + random(`${seed}r${i}`) * 2.2} fill={`rgba(${color},${0.25 + 0.5 * random(`${seed}o${i}`)})`} />;
      })}
    </svg>
  );
};

/** chuva */
export const Rain: React.FC<{n?: number; opacity?: number; angle?: number}> = ({n = 140, opacity = 0.35, angle = 12}) => {
  const frame = useCurrentFrame();
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0, pointerEvents: 'none'}}>
      {Array.from({length: n}).map((_, i) => {
        const sp = 28 + random(`rs${i}`) * 20;
        const len = 30 + random(`rl${i}`) * 40;
        const x0 = random(`rx${i}`) * 2200 - 140;
        const y = ((random(`ry${i}`) * 1200 + frame * sp) % 1300) - 120;
        const x = x0 - y * Math.tan((angle * Math.PI) / 180);
        return <line key={i} x1={x} y1={y} x2={x + len * Math.tan((angle * Math.PI) / 180)} y2={y - len} stroke={`rgba(210,225,240,${opacity})`} strokeWidth={1.6} />;
      })}
    </svg>
  );
};

/** rótulo de capítulo discreto */
export const Chapter: React.FC<{n: number; title: string; at?: number; out?: number}> = ({n, title, at = 0.4, out = 5}) => {
  const t = useT();
  const o = p(t, at, at + 1.2) * (1 - p(t, out, out + 1.2));
  if (o <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 110, top: 118, opacity: o, transform: `translateY(${(1 - p(t, at, at + 1.2)) * 10}px)`}}>
      <div style={{fontFamily: FONT.mono, fontSize: 18, letterSpacing: 6, color: 'rgba(255,244,230,0.75)'}}>{String(n).padStart(2, '0')}</div>
      <div style={{fontFamily: FONT.serif, fontStyle: 'italic', fontWeight: 300, fontSize: 40, color: 'rgba(255,248,238,0.95)', textShadow: '0 2px 18px rgba(0,0,0,0.45)'}}>{title}</div>
    </div>
  );
};

/** texto manuscrito que se escreve */
export const Hand: React.FC<{text: string; x: number; y: number; at: number; dur?: number; size?: number; color?: string; rotate?: number; anchor?: 'start' | 'middle'}> = ({
  text,
  x,
  y,
  at,
  dur = 1.2,
  size = 48,
  color = '#3A2E2A',
  rotate = 0,
  anchor = 'start',
}) => {
  const t = useT();
  const k = p(t, at, at + dur, (v) => v);
  if (k <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(${anchor === 'middle' ? '-50%' : '0'}, -50%) rotate(${rotate}deg)`,
        fontFamily: FONT.hand,
        fontWeight: 700,
        fontSize: size,
        color,
        whiteSpace: 'nowrap',
        clipPath: `inset(-20% ${100 - k * 100}% -20% 0)`,
      }}
    >
      {text}
    </div>
  );
};
