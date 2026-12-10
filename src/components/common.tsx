import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  OffthreadVideo,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {C, F} from '../theme';

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const ease = Easing.bezier(0.25, 0.1, 0.25, 1);
export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);

/** segundos locais da sequência atual */
export const useSec = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return frame / fps;
};

/** 0→1 entre a e b (segundos), com easing */
export const prog = (t: number, a: number, b: number, e = easeOut) =>
  interpolate(t, [a, b], [0, 1], {...clamp, easing: e});

export const useSpring = (delaySec: number, config = {damping: 16, mass: 0.7, stiffness: 120}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - delaySec * fps, fps, config});
};

// ---------------------------------------------------------------------------
// Visual de filme: granulação, vinheta, vazamento de luz, poeira, tremor de gate
// ---------------------------------------------------------------------------
export const FilmLook: React.FC<{leak?: number}> = ({leak = 0}) => {
  const frame = useCurrentFrame();
  const g = Math.floor(frame / 2) % 6;
  const ox = Math.floor(random(`gx${frame}`) * 400);
  const oy = Math.floor(random(`gy${frame}`) * 300);
  const leakX = 70 + Math.sin(frame / 90) * 25;
  const leakY = 20 + Math.cos(frame / 130) * 15;
  const flicker = 1 + (random(`fl${frame}`) - 0.5) * 0.04;
  // partículas de poeira raras
  const dust = Array.from({length: 3}).map((_, i) => {
    const seed = Math.floor(frame / 3) * 3 + i;
    const show = random(`d${seed}`) > 0.82;
    return show ? (
      <div
        key={i}
        style={{
          position: 'absolute',
          left: random(`dx${seed}`) * 1920,
          top: random(`dy${seed}`) * 1080,
          width: 2 + random(`ds${seed}`) * 4,
          height: 2 + random(`dh${seed}`) * 6,
          borderRadius: 4,
          background: random(`dc${seed}`) > 0.5 ? 'rgba(255,248,235,0.5)' : 'rgba(20,15,10,0.45)',
        }}
      />
    ) : null;
  });
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {/* vazamento de luz quente */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 55% 60% at ${leakX}% ${leakY}%, rgba(255,170,90,${0.1 + leak * 0.45}), rgba(255,120,60,0) 70%)`,
          mixBlendMode: 'screen',
        }}
      />
      {/* granulação */}
      <AbsoluteFill style={{overflow: 'hidden', opacity: 0.16 * flicker, mixBlendMode: 'overlay'}}>
        <Img
          src={staticFile(`assets/textures/grain_${g}.png`)}
          style={{
            position: 'absolute',
            left: -ox,
            top: -oy,
            width: 2400,
            height: 1350,
            imageRendering: 'pixelated',
          }}
        />
      </AbsoluteFill>
      {dust}
      {/* vinheta */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse 75% 70% at 50% 50%, rgba(0,0,0,0) 55%, rgba(12,8,5,0.55) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};

/** leve tremor de projeção + correção de cor quente */
export const Graded: React.FC<{children: React.ReactNode}> = ({children}) => {
  const frame = useCurrentFrame();
  const dx = (random(`wx${Math.floor(frame / 2)}`) - 0.5) * 1.4;
  const dy = (random(`wy${Math.floor(frame / 2)}`) - 0.5) * 1.4;
  return (
    <AbsoluteFill
      style={{
        transform: `translate(${dx}px, ${dy}px) scale(1.004)`,
        filter: 'sepia(0.08) saturate(0.95) contrast(0.97) brightness(1.01)',
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/** Faz fade de entrada/saída de uma cena (crossfade entre sequências sobrepostas). */
export const SceneFade: React.FC<{
  children: React.ReactNode;
  durationInFrames: number;
  fadeIn?: number;
  fadeOut?: number;
}> = ({children, durationInFrames, fadeIn = 12, fadeOut = 0}) => {
  const frame = useCurrentFrame();
  const o1 = fadeIn ? interpolate(frame, [0, fadeIn], [0, 1], clamp) : 1;
  const o2 = fadeOut
    ? interpolate(frame, [durationInFrames - fadeOut, durationInFrames], [1, 0], clamp)
    : 1;
  return <AbsoluteFill style={{opacity: Math.min(o1, o2)}}>{children}</AbsoluteFill>;
};

/** Movimento lento de câmera (Ken Burns) */
export const Drift: React.FC<{
  children: React.ReactNode;
  from?: number;
  to?: number;
  x?: number;
  y?: number;
  seconds: number;
}> = ({children, from = 1, to = 1.06, x = 0, y = 0, seconds}) => {
  const t = useSec();
  const p = interpolate(t, [0, seconds], [0, 1], {...clamp, easing: Easing.linear});
  const s = from + (to - from) * p;
  return (
    <AbsoluteFill style={{transform: `translate(${x * p}px, ${y * p}px) scale(${s})`}}>{children}</AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Mídia do usuário (fotos/vídeos reais) — substitui a ilustração se existir
// ---------------------------------------------------------------------------
export const UserMedia: React.FC<{src: string; seconds: number}> = ({src, seconds}) => {
  const isVideo = /\.(mp4|mov|webm)$/i.test(src);
  return (
    <AbsoluteFill style={{background: C.night}}>
      <Drift seconds={seconds} from={1.02} to={1.1}>
        {isVideo ? (
          <OffthreadVideo src={staticFile(src)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        ) : (
          <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        )}
      </Drift>
      {/* escurece para dar leitura ao texto */}
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(22,18,15,0.65) 0%, rgba(22,18,15,0.15) 35%, rgba(22,18,15,0.2) 65%, rgba(22,18,15,0.7) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Pessoa estilizada (silhueta) com ciclo de caminhada
// ---------------------------------------------------------------------------
export const Person: React.FC<{
  x: number;
  y: number;
  scale?: number;
  color?: string;
  walking?: boolean;
  phase?: number;
  bag?: boolean;
  hair?: 'short' | 'long' | 'bun';
  flip?: boolean;
  speed?: number;
}> = ({x, y, scale = 1, color = C.ink, walking = true, phase = 0, bag = false, hair = 'short', flip = false, speed = 1}) => {
  const frame = useCurrentFrame();
  const a = walking ? Math.sin((frame / 30) * Math.PI * 2 * 0.9 * speed + phase) : 0;
  const bob = walking ? Math.abs(Math.cos((frame / 30) * Math.PI * 2 * 0.9 * speed + phase)) * 3 : 0;
  return (
    <g transform={`translate(${x} ${y - bob}) scale(${flip ? -scale : scale} ${scale})`}>
      {/* pernas */}
      <g transform={`rotate(${a * 22} 0 -78)`}>
        <rect x={-9} y={-80} width={17} height={82} rx={8} fill={color} />
      </g>
      <g transform={`rotate(${-a * 22} 0 -78)`}>
        <rect x={-8} y={-80} width={17} height={82} rx={8} fill={color} opacity={0.85} />
      </g>
      {/* braço de trás */}
      <g transform={`rotate(${-a * 18} 0 -150)`}>
        <rect x={-7} y={-152} width={14} height={66} rx={7} fill={color} opacity={0.8} />
      </g>
      {/* tronco */}
      <rect x={-24} y={-162} width={48} height={92} rx={22} fill={color} />
      {bag && <rect x={-40} y={-150} width={22} height={52} rx={8} fill={color} opacity={0.75} />}
      {/* braço da frente */}
      <g transform={`rotate(${a * 18} 0 -150)`}>
        <rect x={-7} y={-152} width={14} height={66} rx={7} fill={color} />
      </g>
      {/* cabeça */}
      <circle cx={0} cy={-186} r={22} fill={color} />
      {hair === 'long' && <rect x={-24} y={-200} width={20} height={50} rx={10} fill={color} />}
      {hair === 'bun' && <circle cx={-14} cy={-206} r={11} fill={color} />}
    </g>
  );
};

// ---------------------------------------------------------------------------
// Rótulos e cartões de pergunta
// ---------------------------------------------------------------------------
export const TopBrand: React.FC<{part?: 1 | 2; dark?: boolean}> = ({part, dark}) => {
  const col = dark ? 'rgba(42,35,32,0.7)' : 'rgba(250,243,230,0.75)';
  return (
    <div
      style={{
        position: 'absolute',
        right: 80,
        top: 64,
        fontFamily: F.mono,
        fontSize: 20,
        letterSpacing: 3,
        color: col,
        textAlign: 'right',
        lineHeight: 1.6,
      }}
    >
      EM TEMPOS… <span style={{opacity: 0.6}}>/ 2026</span>
      {part ? (
        <div style={{fontSize: 16, opacity: 0.75}}>
          CAP. {part} · {part === 1 ? 'O QUE VIVEMOS?' : 'O QUE NOS MOVE?'}
        </div>
      ) : null}
    </div>
  );
};

/** Cartão de pergunta: começa grande no centro, depois vira cabeçalho no topo. */
export const QuestionCard: React.FC<{
  part: 1 | 2;
  number: number;
  question: string;
  bigUntil: number; // segundos locais em que o cartão grande sai
  dark?: boolean; // fundo da cena é claro?
}> = ({part, number, question, bigUntil, dark}) => {
  const t = useSec();
  const words = question.split(' ');
  const bigOut = prog(t, bigUntil - 0.35, bigUntil + 0.15, easeInOut);
  const headerIn = prog(t, bigUntil - 0.05, bigUntil + 0.55);
  const label = `PARTE ${part} · PERGUNTA ${number}`;
  const txt = dark ? C.ink : C.cream;
  return (
    <>
      {/* cartão grande */}
      {bigOut < 1 && (
        <AbsoluteFill
          style={{
            background: `rgba(22,18,15,${0.92 * (1 - bigOut)})`,
            justifyContent: 'center',
            alignItems: 'center',
            opacity: 1 - bigOut,
          }}
        >
          <div style={{width: 1400, textAlign: 'center', transform: `translateY(${-bigOut * 40}px) scale(${1 - bigOut * 0.05})`}}>
            <div
              style={{
                fontFamily: F.mono,
                fontSize: 24,
                letterSpacing: 6,
                color: C.amber,
                opacity: prog(t, 0.05, 0.4),
                marginBottom: 34,
              }}
            >
              {label}
            </div>
            <div style={{fontFamily: F.serif, fontWeight: 400, fontSize: question.length > 80 ? 60 : 68, lineHeight: 1.18, color: C.cream}}>
              {words.map((w, i) => {
                const p = prog(t, 0.1 + i * 0.045, 0.5 + i * 0.045);
                return (
                  <span
                    key={i}
                    style={{
                      display: 'inline-block',
                      opacity: p,
                      transform: `translateY(${(1 - p) * 18}px)`,
                      filter: `blur(${(1 - p) * 6}px)`,
                      marginRight: '0.26em',
                    }}
                  >
                    {w}
                  </span>
                );
              })}
            </div>
            <div
              style={{
                margin: '40px auto 0',
                width: interpolate(prog(t, 0.4, 1.4), [0, 1], [0, 220]),
                height: 2,
                background: C.amber,
              }}
            />
          </div>
        </AbsoluteFill>
      )}
      {/* cabeçalho */}
      {headerIn > 0 && (
        <div
          style={{
            position: 'absolute',
            left: 90,
            top: 62,
            width: 1250,
            opacity: headerIn,
            transform: `translateY(${(1 - headerIn) * 16}px)`,
          }}
        >
          <div style={{fontFamily: F.mono, fontSize: 18, letterSpacing: 4, color: dark ? C.terracotta : C.amber, marginBottom: 10}}>
            {label}
          </div>
          <div
            style={{
              fontFamily: F.serif,
              fontStyle: 'italic',
              fontWeight: 300,
              fontSize: 34,
              lineHeight: 1.25,
              color: txt,
              textShadow: dark ? 'none' : '0 2px 14px rgba(0,0,0,0.35)',
            }}
          >
            {question}
          </div>
        </div>
      )}
    </>
  );
};

/** Etiqueta/cartão de texto que aparece com mola */
export const Tag: React.FC<{
  x: number;
  y: number;
  at: number;
  children: React.ReactNode;
  bg?: string;
  color?: string;
  rotate?: number;
  size?: number;
  font?: string;
  anchor?: 'center' | 'left';
}> = ({x, y, at, children, bg = C.cream, color = C.ink, rotate = 0, size = 34, font = F.sans, anchor = 'center'}) => {
  const s = useSpring(at);
  if (s <= 0.001) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(${anchor === 'center' ? '-50%' : '0'}, -50%) scale(${0.6 + s * 0.4}) rotate(${rotate * s}deg)`,
        opacity: Math.min(1, s * 1.4),
        background: bg,
        color,
        padding: '14px 26px',
        borderRadius: 14,
        fontFamily: font,
        fontWeight: 600,
        fontSize: size,
        whiteSpace: 'nowrap',
        boxShadow: '0 14px 30px rgba(0,0,0,0.25)',
      }}
    >
      {children}
    </div>
  );
};
