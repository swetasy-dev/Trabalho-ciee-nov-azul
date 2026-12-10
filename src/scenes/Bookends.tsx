import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {FINAL_TITLE_AT} from '../data/script';
import {C, F} from '../theme';
import {clamp, Drift, easeInOut, easeOut, Person, prog, useSec, useSpring} from '../components/common';
import {DarkBg, makeAt, SceneProps, sceneSeconds} from './shared';

// ===========================================================================
// ABERTURA — título
// ===========================================================================
export const TitleScene: React.FC<SceneProps> = () => {
  const t = useSec();
  const letters = 'EM TEMPOS'.split('');
  const dots = Math.floor(t * 2.2) % 4;
  return (
    <AbsoluteFill>
      <DarkBg glow="rgba(232,140,70,0.22)" />
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
        <div style={{fontFamily: F.mono, fontSize: 22, letterSpacing: 8, color: C.amber, opacity: prog(t, 0.2, 0.9), marginBottom: 30}}>
          UM MINI-DOCUMENTÁRIO · 2026
        </div>
        <div style={{display: 'flex', alignItems: 'baseline'}}>
          {letters.map((l, i) => {
            const p = prog(t, 0.35 + i * 0.07, 1.25 + i * 0.07);
            return (
              <span
                key={i}
                style={{
                  fontFamily: F.serif,
                  fontWeight: 600,
                  fontSize: 190,
                  color: C.cream,
                  opacity: p,
                  filter: `blur(${(1 - p) * 10}px)`,
                  letterSpacing: interpolate(t, [0, 4.2], [30, 6], clamp),
                  display: 'inline-block',
                  width: l === ' ' ? 60 : undefined,
                  transform: `translateY(${(1 - p) * 30}px)`,
                }}
              >
                {l}
              </span>
            );
          })}
          <span style={{fontFamily: F.serif, fontWeight: 600, fontSize: 190, color: C.amber, width: 160, opacity: prog(t, 1.2, 1.5)}}>
            {'.'.repeat(Math.max(1, dots))}
          </span>
        </div>
        <div
          style={{
            fontFamily: F.serif,
            fontStyle: 'italic',
            fontWeight: 300,
            fontSize: 54,
            color: C.paper,
            opacity: prog(t, 1.7, 2.6),
            transform: `translateY(${(1 - prog(t, 1.7, 2.6)) * 14}px)`,
            marginTop: 10,
          }}
        >
          O que vivemos e o que nos move?
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ===========================================================================
// INTRODUÇÃO — chegada na escola + jornal girando
// ===========================================================================
const School: React.FC = () => {
  const t = useSec();
  const people = [
    {x0: -100, v: 115, y: 900, s: 1.0, c: '#3B2F2A', hair: 'long' as const, bag: true, ph: 0},
    {x0: -380, v: 120, y: 915, s: 1.05, c: '#2E2622', hair: 'short' as const, bag: true, ph: 1},
    {x0: 2050, v: -105, y: 930, s: 1.08, c: '#43352E', hair: 'bun' as const, bag: false, ph: 2},
    {x0: 300, v: 90, y: 885, s: 0.92, c: '#4E3E35', hair: 'short' as const, bag: true, ph: 3},
    {x0: 1700, v: -95, y: 895, s: 0.95, c: '#372C27', hair: 'long' as const, bag: true, ph: 4},
  ];
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <defs>
          <linearGradient id="skyM" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#9DB8C0" />
            <stop offset="0.6" stopColor="#F2CFA0" />
            <stop offset="1" stopColor="#F6B97E" />
          </linearGradient>
        </defs>
        <rect width={1920} height={1080} fill="url(#skyM)" />
        <circle cx={1500} cy={330 - t * 6} r={90} fill="#FFE2A8" opacity={0.9} />
        {/* árvores de fundo */}
        {[120, 260, 1660, 1810].map((x, i) => (
          <g key={i}>
            <rect x={x - 8} y={640} width={16} height={160} fill="#5C4A3A" />
            <circle cx={x} cy={600} r={90 + (i % 2) * 20} fill={i % 2 ? '#7E9471' : '#6E8763'} />
          </g>
        ))}
        {/* prédio da escola */}
        <rect x={420} y={420} width={1080} height={400} fill="#D9C2A0" />
        <rect x={420} y={400} width={1080} height={30} fill="#B98A62" />
        <rect x={820} y={300} width={280} height={140} fill="#E3CDAA" />
        <polygon points="800,300 960,230 1120,300" fill="#B4724F" />
        {/* relógio na fachada */}
        <circle cx={960} cy={360} r={44} fill={C.cream} stroke="#6B4A33" strokeWidth={6} />
        <line x1={960} y1={360} x2={960 + Math.sin(t * 0.6) * 28} y2={360 - Math.cos(t * 0.6) * 28} stroke="#2A2320" strokeWidth={5} strokeLinecap="round" />
        <line x1={960} y1={360} x2={985} y2={372} stroke="#2A2320" strokeWidth={6} strokeLinecap="round" />
        <text x={960} y={478} textAnchor="middle" fontFamily={F.sans} fontWeight={800} fontSize={34} letterSpacing={10} fill="#6B4A33">
          ESCOLA
        </text>
        {/* janelas */}
        {Array.from({length: 2}).map((_, r) =>
          Array.from({length: 8}).map((__, c) => {
            const x = 470 + c * 128 + (c >= 4 ? 40 : 0);
            if (c === 3 || c === 4) return null;
            return <rect key={`${r}-${c}`} x={x} y={520 + r * 130} width={80} height={90} rx={6} fill={(r + c) % 3 ? '#9DB0B0' : '#F4D9A6'} />;
          }),
        )}
        {/* porta */}
        <rect x={880} y={640} width={160} height={180} rx={10} fill="#7A5038" />
        <rect x={895} y={655} width={60} height={165} fill="#F4D9A6" opacity={0.7} />
        {/* calçada */}
        <rect x={0} y={820} width={1920} height={260} fill="#BCA78A" />
        <rect x={0} y={820} width={1920} height={10} fill="#A48F73" />
        {people.map((p, i) => (
          <Person key={i} x={p.x0 + p.v * t} y={p.y} scale={p.s} color={p.c} hair={p.hair} bag={p.bag} phase={p.ph} flip={p.v < 0} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

export const IntroScene: React.FC<SceneProps> = ({scene}) => {
  const t = useSec();
  const at = makeAt(scene);
  const dur = sceneSeconds(scene);
  const paperIn = 2.4;
  const sp = useSpring(paperIn, {damping: 18, mass: 1, stiffness: 70});
  const blur = interpolate(t, [paperIn - 0.3, paperIn + 0.6], [0, 7], clamp);
  const headline = 'MAIS UM ANO DE MUDANÇAS, DESAFIOS E SURPRESAS';
  const hStart = at('mais um ano');
  const hEnd = at('surpresas') + 0.6;
  const shown = Math.floor(interpolate(t, [hStart - 0.1, hEnd], [0, headline.length], clamp));
  const subP = prog(t, at('algumas situações') - 0.1, at('algumas situações') + 0.6);
  const stampS = useSpring(at('acabaram ensinando'), {damping: 9, mass: 0.6, stiffness: 160});
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{filter: `blur(${blur}px) brightness(${1 - blur * 0.05})`}}>
        <Drift seconds={dur} from={1} to={1.08} y={-20}>
          <School />
        </Drift>
      </AbsoluteFill>
      {/* jornal */}
      {sp > 0.001 && (
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
          <div
            style={{
              width: 1180,
              height: 680,
              marginTop: -150,
              background: '#F3EBDD',
              boxShadow: '0 40px 80px rgba(0,0,0,0.45)',
              transform: `scale(${(0.08 + sp * 0.92) * 0.9 + prog(t, 4, dur, (x) => x) * 0.04}) rotate(${(1 - sp) * 720 - 2.5}deg)`,
              padding: '34px 54px',
              boxSizing: 'border-box',
              color: '#1F1A17',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: F.mono, fontSize: 15, letterSpacing: 2, borderBottom: '2px solid #1F1A17', paddingBottom: 8}}>
              <span>EDIÇÃO ESPECIAL</span>
              <span>DEZEMBRO DE 2026</span>
              <span>PREÇO: UM ANO INTEIRO</span>
            </div>
            <div style={{fontFamily: F.serif, fontWeight: 900, fontSize: 78, textAlign: 'center', letterSpacing: 1, margin: '10px 0 6px'}}>
              O Diário de 2026
            </div>
            <div style={{borderTop: '1px solid #1F1A17', borderBottom: '4px double #1F1A17', height: 6, marginBottom: 22}} />
            <div style={{fontFamily: F.serif, fontWeight: 700, fontSize: 58, lineHeight: 1.08, minHeight: 130}}>
              {headline.slice(0, shown)}
              {shown < headline.length && shown > 0 ? <span style={{color: C.terracotta}}>▍</span> : null}
            </div>
            <div style={{display: 'flex', gap: 34, marginTop: 20}}>
              <div style={{flex: 1.2}}>
                <div style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 30, lineHeight: 1.25, opacity: subP, transform: `translateY(${(1 - subP) * 10}px)`}}>
                  Algumas situações ninguém pediu — mas, segundo fontes, acabaram ensinando alguma coisa.
                </div>
                {Array.from({length: 5}).map((_, i) => (
                  <div key={i} style={{height: 10, background: '#CFC3B0', marginTop: 16, width: `${92 - (i % 3) * 10}%`, borderRadius: 3}} />
                ))}
              </div>
              <div style={{flex: 1, height: 250, background: 'linear-gradient(180deg,#B9C9C7,#E9C996)', position: 'relative', overflow: 'hidden'}}>
                <svg width="100%" height="100%" viewBox="0 0 400 250">
                  <circle cx={300} cy={90} r={34} fill="#FFF1CF" />
                  <path d="M0 200 Q 120 140 220 190 T 400 170 L400 250 L0 250 Z" fill="#7E9471" />
                  <path d="M180 250 L 210 180 L 230 180 L 280 250 Z" fill="#CDB892" />
                </svg>
                <div style={{position: 'absolute', bottom: 6, left: 10, fontFamily: F.mono, fontSize: 12, color: '#2A2320'}}>foto ilustrativa</div>
              </div>
            </div>
            {/* carimbo */}
            {stampS > 0.01 && (
              <div
                style={{
                  position: 'absolute',
                  right: 70,
                  bottom: 60,
                  border: `5px solid ${C.terracotta}`,
                  color: C.terracotta,
                  fontFamily: F.sans,
                  fontWeight: 800,
                  fontSize: 30,
                  letterSpacing: 3,
                  padding: '8px 18px',
                  borderRadius: 8,
                  transform: `rotate(-12deg) scale(${2.2 - stampS * 1.2})`,
                  opacity: Math.min(1, stampS * 1.5) * 0.9,
                }}
              >
                APRENDIZADO GARANTIDO
              </div>
            )}
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ===========================================================================
// CAPÍTULOS
// ===========================================================================
export const ChapterScene: React.FC<SceneProps> = ({scene}) => {
  const t = useSec();
  const part = scene.part ?? 1;
  const title = part === 1 ? 'O que vivemos?' : 'O que nos move?';
  const dur = sceneSeconds(scene);
  const burn = part === 2 ? interpolate(t, [0, 0.25, 1.1], [1, 0.9, 0], clamp) : 0;
  const lineW = interpolate(prog(t, 0.3, 1.4, easeInOut), [0, 1], [0, 520]);
  const p = prog(t, 0.2, 1.1);
  const out = prog(t, dur - 0.5, dur, easeInOut);
  return (
    <AbsoluteFill>
      <DarkBg glow={part === 1 ? 'rgba(232,163,90,0.2)' : 'rgba(79,124,128,0.35)'} />
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: 1 - out}}>
        <div style={{fontFamily: F.mono, fontSize: 26, letterSpacing: 10, color: C.amber, opacity: p}}>
          CAPÍTULO {part}
        </div>
        <div
          style={{
            fontFamily: F.serif,
            fontStyle: 'italic',
            fontWeight: 400,
            fontSize: 150,
            color: C.cream,
            marginTop: 14,
            opacity: p,
            transform: `scale(${1.08 - p * 0.08})`,
            filter: `blur(${(1 - p) * 8}px)`,
          }}
        >
          {title}
        </div>
        <div style={{width: lineW, height: 2, background: C.amber, marginTop: 24}} />
        {part === 2 && (
          <div style={{fontFamily: F.sans, fontSize: 28, color: C.paperDark, marginTop: 26, opacity: prog(t, 1.0, 1.8)}}>
            Quatro situações. Nenhuma resposta perfeita.
          </div>
        )}
      </AbsoluteFill>
      {/* queima de filme na virada de capítulo */}
      {burn > 0 && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at 50% 50%, rgba(255,250,235,${burn}), rgba(255,170,80,${burn * 0.8}) 40%, rgba(200,90,40,${burn * 0.5}) 70%, rgba(0,0,0,0) 100%)`,
            mixBlendMode: 'screen',
          }}
        />
      )}
    </AbsoluteFill>
  );
};

// ===========================================================================
// ENCERRAMENTO — pôr do sol + título final
// ===========================================================================
export const ClosingScene: React.FC<SceneProps> = ({scene}) => {
  const t = useSec();
  const frame = useCurrentFrame();
  const dur = sceneSeconds(scene);
  const titleAt = FINAL_TITLE_AT - scene.from;
  const sunY = interpolate(t, [0, dur], [560, 720], clamp);
  const dark = prog(t, titleAt - 1.2, titleAt + 1.2, easeInOut);
  const lines = ['O que vivemos.', 'O que nos move.', 'O que ainda podemos ser.'];
  const fadeBlack = prog(t, dur - 0.8, dur, easeInOut);
  const walkers = [0, 1, 2];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Drift seconds={dur} from={1.0} to={1.1} y={30}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <linearGradient id="sunset" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#3F2B4F" />
              <stop offset="0.35" stopColor="#B4546A" />
              <stop offset="0.6" stopColor="#F08A4B" />
              <stop offset="0.78" stopColor="#FFC27A" />
            </linearGradient>
            <radialGradient id="sunGlow">
              <stop offset="0" stopColor="#FFF3C9" stopOpacity="1" />
              <stop offset="0.25" stopColor="#FFD58A" stopOpacity="0.8" />
              <stop offset="1" stopColor="#FF9A50" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="road" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#8A5A4A" />
              <stop offset="1" stopColor="#3A2622" />
            </linearGradient>
          </defs>
          <rect width={1920} height={1080} fill="url(#sunset)" />
          <circle cx={960} cy={sunY} r={420} fill="url(#sunGlow)" />
          <circle cx={960} cy={sunY} r={95} fill="#FFE9B8" />
          {/* nuvens */}
          {[0, 1, 2, 3].map((i) => (
            <ellipse
              key={i}
              cx={((i * 520 + frame * (0.4 + i * 0.1)) % 2400) - 240}
              cy={190 + i * 70}
              rx={220 + i * 30}
              ry={18 + i * 4}
              fill="#F7B38A"
              opacity={0.35 - i * 0.05}
            />
          ))}
          {/* pássaros */}
          {[0, 1, 2, 3].map((i) => {
            const bx = 500 + i * 70 + t * 40;
            const by = 300 + Math.sin(i * 2 + t) * 14 + i * 18;
            const w = Math.sin(frame / 4 + i) * 8;
            return <path key={i} d={`M ${bx - 16} ${by - w} Q ${bx - 8} ${by - 6} ${bx} ${by} Q ${bx + 8} ${by - 6} ${bx + 16} ${by - w}`} stroke="#3A2436" strokeWidth={3} fill="none" />;
          })}
          {/* colinas */}
          <path d="M0 720 Q 300 610 620 690 T 1250 660 T 1920 700 L1920 1080 L0 1080 Z" fill="#7A3E4C" />
          <path d="M0 790 Q 420 700 860 780 T 1920 760 L1920 1080 L0 1080 Z" fill="#4E2A3A" />
          <path d="M0 880 Q 500 820 960 860 T 1920 850 L1920 1080 L0 1080 Z" fill="#2E1B26" />
          {/* estrada até o horizonte */}
          <path d="M 940 735 L 980 735 L 1400 1080 L 520 1080 Z" fill="url(#road)" opacity={0.95} />
          {Array.from({length: 7}).map((_, i) => {
            const k = (i + ((t * 0.25) % 1)) / 7;
            const y = 740 + Math.pow(k, 2) * 340;
            const h = 4 + k * 30;
            return <rect key={i} x={960 - 2 - k * 6} y={y} width={4 + k * 12} height={h} fill="#F6D6A0" opacity={0.8} />;
          })}
          {/* três pessoas caminhando para o horizonte */}
          {walkers.map((i) => {
            const k = interpolate(t, [0, dur], [0.32, 0.12], clamp);
            const s = 0.22 + k * 0.9 + (i === 1 ? 0.02 : 0);
            const y = 740 + Math.pow(k + 0.05 + (i === 1 ? 0.015 : 0), 2) * 340 * 1.6;
            return <Person key={i} x={930 + (i - 1) * 46 * s * 2.2} y={y} scale={s} color="#1E1219" phase={i * 1.7} hair={i === 0 ? 'long' : i === 2 ? 'bun' : 'short'} speed={0.8} bag={i === 1} />;
          })}
        </svg>
      </Drift>
      {/* escurece para o título */}
      <AbsoluteFill style={{background: `rgba(14,9,12,${dark * 0.62})`}} />
      {t > titleAt - 0.4 && (
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', paddingBottom: 40}}>
          <div
            style={{
              fontFamily: F.serif,
              fontWeight: 600,
              fontSize: 150,
              color: C.cream,
              letterSpacing: interpolate(t, [titleAt, dur], [22, 10], clamp),
              opacity: prog(t, titleAt - 0.3, titleAt + 0.8),
              filter: `blur(${(1 - prog(t, titleAt - 0.3, titleAt + 0.8)) * 10}px)`,
              textShadow: '0 6px 40px rgba(0,0,0,0.4)',
            }}
          >
            EM TEMPOS<span style={{color: C.amber}}>...</span>
          </div>
          <div style={{display: 'flex', gap: 34, marginTop: 18}}>
            {lines.map((l, i) => {
              const p = prog(t, titleAt + 0.7 + i * 0.55, titleAt + 1.5 + i * 0.55, easeOut);
              return (
                <span
                  key={i}
                  style={{
                    fontFamily: F.serif,
                    fontStyle: 'italic',
                    fontWeight: 300,
                    fontSize: 46,
                    color: i === 2 ? C.sky : C.paper,
                    opacity: p,
                    transform: `translateY(${(1 - p) * 14}px)`,
                  }}
                >
                  {l}
                </span>
              );
            })}
          </div>
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{background: `rgba(0,0,0,${fadeBlack})`}} />
    </AbsoluteFill>
  );
};
