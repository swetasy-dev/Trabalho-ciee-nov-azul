import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {FONT, p, useT} from '../curta/cine';

/** ruído suave determinístico */
export const wob = (t: number, seed = 0) => Math.sin(t * 1.7 + seed) * 0.5 + Math.sin(t * 3.1 + seed * 2.3) * 0.3 + Math.sin(t * 7.3 + seed * 0.7) * 0.2;

/** silhueta de cordilheira / colina */
export const ridge = (seed: string, base: number, amp: number, step = 60, w = 1920) => {
  let d = `M -20 1100 L -20 ${base}`;
  for (let x = -20, i = 0; x <= w + step; x += step, i++) {
    const y = base - amp * (0.5 * random(`${seed}a${i}`) + 0.35 * Math.sin(i * 0.45 + random(seed) * 6) + 0.15);
    d += ` L ${x} ${y.toFixed(1)}`;
  }
  return d + ` L ${w + step} 1100 Z`;
};

/** árvore pintada; bend = quanto o vento a enverga */
export const Tree: React.FC<{x: number; y: number; h: number; bend?: number; color?: string; trunk?: string; seed: string; leaves?: number}> = ({
  x,
  y,
  h,
  bend = 0,
  color = '#2C3529',
  trunk = '#2A211B',
  seed,
  leaves = 9,
}) => (
  <g transform={`translate(${x} ${y}) skewX(${-bend})`}>
    <path d={`M -${h * 0.04} 0 Q ${h * 0.02} ${-h * 0.4} 0 ${-h * 0.7} L ${h * 0.02} ${-h * 0.7} Q ${h * 0.06} ${-h * 0.4} ${h * 0.05} 0 Z`} fill={trunk} />
    {Array.from({length: leaves}).map((_, i) => {
      const a = random(`${seed}${i}`) * Math.PI * 2;
      const r = h * (0.1 + random(`${seed}r${i}`) * 0.14);
      return <circle key={i} cx={Math.cos(a) * h * 0.18} cy={-h * 0.72 + Math.sin(a) * h * 0.16} r={r} fill={color} />;
    })}
  </g>
);

/** névoa em camadas */
export const Fog: React.FC<{y: number; color?: string; opacity?: number; speed?: number; seed?: string; h?: number}> = ({
  y,
  color = '200,205,215',
  opacity = 0.35,
  speed = 0.3,
  seed = 'f',
  h = 160,
}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none', filter: 'blur(28px)'}}>
      {Array.from({length: 7}).map((_, i) => {
        const w = 500 + random(`${seed}w${i}`) * 500;
        const x = ((random(`${seed}x${i}`) * 2600 + frame * speed * (0.6 + random(`${seed}s${i}`))) % 2800) - 600;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y - h / 2 + (random(`${seed}y${i}`) - 0.5) * h,
              width: w,
              height: h,
              borderRadius: '50%',
              background: `rgba(${color},${opacity})`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** raio: brilha por ~0,25 s a partir de `at` */
export const Lightning: React.FC<{at: number; x: number; seed: string}> = ({at, x, seed}) => {
  const t = useT();
  const k = t - at;
  if (k < 0 || k > 0.45) return null;
  const o = k < 0.06 ? 1 : k < 0.12 ? 0.3 : k < 0.18 ? 0.9 : Math.max(0, 1 - (k - 0.18) / 0.27);
  let d = `M ${x} 60`;
  let cx = x;
  for (let i = 1; i <= 10; i++) {
    cx += (random(`${seed}${i}`) - 0.5) * 90;
    d += ` L ${cx} ${60 + i * 46}`;
  }
  return (
    <>
      <AbsoluteFill style={{background: `rgba(220,228,255,${o * 0.45})`, mixBlendMode: 'screen'}} />
      <svg width={1920} height={1080} style={{position: 'absolute', opacity: o}}>
        <path d={d} stroke="rgba(235,240,255,0.95)" strokeWidth={4} fill="none" style={{filter: 'drop-shadow(0 0 12px rgba(200,210,255,1))'}} />
      </svg>
    </>
  );
};

/** intensidade do clarão dos raios (para iluminar objetos) */
export const flashAt = (t: number, times: number[]) => {
  let o = 0;
  for (const at of times) {
    const k = t - at;
    if (k >= 0 && k < 0.45) o = Math.max(o, k < 0.06 ? 1 : k < 0.12 ? 0.3 : k < 0.18 ? 0.9 : 1 - (k - 0.18) / 0.27);
  }
  return o;
};

/** chama (vela, lamparina, lareira) */
export const Flame: React.FC<{x: number; y: number; s?: number; seed?: number; glow?: number}> = ({x, y, s = 1, seed = 0, glow = 1}) => {
  const t = useT();
  const f = 1 + wob(t * 3, seed) * 0.12;
  const lean = wob(t * 2, seed + 4) * 5;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx={0} cy={-20} r={160 * glow * f} fill="url(#flameGlow)" opacity={0.7} />
      <g transform={`rotate(${lean}) scale(1 ${f})`}>
        <path d="M 0 -64 C 14 -40 20 -20 14 -4 C 8 8 -8 8 -14 -4 C -20 -20 -14 -40 0 -64 Z" fill="#FFB347" />
        <path d="M 0 -46 C 8 -30 10 -16 6 -6 C 2 2 -4 2 -6 -6 C -10 -16 -8 -30 0 -46 Z" fill="#FFF0B8" />
      </g>
    </g>
  );
};

export const FlameDefs: React.FC = () => (
  <defs>
    <radialGradient id="flameGlow">
      <stop offset="0" stopColor="rgba(255,190,110,0.85)" />
      <stop offset="0.4" stopColor="rgba(255,150,70,0.25)" />
      <stop offset="1" stopColor="rgba(255,120,50,0)" />
    </radialGradient>
  </defs>
);

/** título da parte, discreto, canto inferior esquerdo (acima da faixa de cinema) */
export const PartTitle: React.FC<{n: string; title: string; at: number; out: number}> = ({n, title, at, out}) => {
  const t = useT();
  const o = p(t, at, at + 1.4) * (1 - p(t, out, out + 1.2));
  if (o <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 120, bottom: 170, opacity: o, transform: `translateY(${(1 - p(t, at, at + 1.4)) * 8}px)`}}>
      <div style={{fontFamily: FONT.serif, fontSize: 20, letterSpacing: 8, color: 'rgba(240,226,200,0.75)'}}>{n}</div>
      <div style={{fontFamily: FONT.serif, fontStyle: 'italic', fontWeight: 300, fontSize: 42, color: 'rgba(250,240,222,0.95)', textShadow: '0 2px 20px rgba(0,0,0,0.6)'}}>{title}</div>
    </div>
  );
};

/** gotas escorrendo num vidro */
export const Drips: React.FC<{x: number; y: number; w: number; h: number; amount: number; seed?: string}> = ({x, y, w, h, amount, seed = 'dr'}) => {
  const frame = useCurrentFrame();
  if (amount <= 0) return null;
  return (
    <g opacity={amount}>
      {Array.from({length: 26}).map((_, i) => {
        const sp = 2 + random(`${seed}s${i}`) * 5;
        const dx = x + random(`${seed}x${i}`) * w;
        const dy = y + ((random(`${seed}y${i}`) * h + frame * sp) % h);
        return <ellipse key={i} cx={dx} cy={dy} rx={2.4} ry={5} fill="rgba(210,225,245,0.55)" />;
      })}
    </g>
  );
};
