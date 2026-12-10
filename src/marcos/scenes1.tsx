import React from 'react';
import {AbsoluteFill, Easing, interpolate, random, useCurrentFrame} from 'remotion';
import {clamp, Dust, FONT, p, Rain, Rays, Shot, useT} from '../curta/cine';
import E from './events.json';
import {Drips, Flame, FlameDefs, flashAt, Fog, Lightning, ridge, Tree, wob} from './fx';
import {CloseHand, Hero} from './Hero';

/** movimento de câmera em tempo GLOBAL */
export const GCam: React.FC<{a: number; b: number; s0?: number; s1?: number; x0?: number; x1?: number; y0?: number; y1?: number; r0?: number; r1?: number; ox?: string; children: React.ReactNode}> = ({
  a,
  b,
  s0 = 1,
  s1 = 1.06,
  x0 = 0,
  x1 = 0,
  y0 = 0,
  y1 = 0,
  r0 = 0,
  r1 = 0,
  ox = '50% 50%',
  children,
}) => {
  const t = useT();
  const k = interpolate(t, [a, b], [0, 1], {...clamp, easing: Easing.inOut(Easing.sin)});
  const L = (u: number, v: number) => u + (v - u) * k;
  return (
    <AbsoluteFill style={{transform: `translate(${L(x0, x1)}px, ${L(y0, y1)}px) scale(${L(s0, s1)}) rotate(${L(r0, r1)}deg)`, transformOrigin: ox}}>{children}</AbsoluteFill>
  );
};

const walkFor = (t: number) => E.walks.find((w) => t >= w.from && t < w.to);
/** posição ao longo de uma caminhada (0–1) */
const along = (t: number, i: number) => interpolate(t, [E.walks[i].from, E.walks[i].to], [0, 1], clamp);
export {walkFor, along};

// ===========================================================================
// I · A TEMPESTADE NÃO DERRUBOU A CASA (0–20)
// ===========================================================================
export const S1: React.FC = () => {
  const t = useT();
  const frame = useCurrentFrame();
  const flash = flashAt(t, E.lightning);
  const bend = 12 + wob(t * 1.4, 1) * 8;
  const winFlicker = 0.75 + wob(t * 4, 3) * 0.25;
  const clear = p(t, E.clear, E.clear + 3.5);
  const titleO = p(t, E.titleIn, E.titleIn + 2) * (1 - p(t, 8, 9.6));
  return (
    <AbsoluteFill>
      {/* -------- plano aberto: a casa na colina */}
      <Shot a={0} b={E.interior} fade={1.2}>
        <GCam a={0} b={E.interior + 1} s0={1} s1={2.9} ox="62% 47%">
          <svg width={1920} height={1080} style={{position: 'absolute'}}>
            <defs>
              <linearGradient id="storm" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#141A24" />
                <stop offset="0.6" stopColor="#2C3442" />
                <stop offset="1" stopColor="#3A3F48" />
              </linearGradient>
              <radialGradient id="winGlow">
                <stop offset="0" stopColor="rgba(255,190,110,0.9)" />
                <stop offset="1" stopColor="rgba(255,160,80,0)" />
              </radialGradient>
            </defs>
            <rect width={1920} height={1080} fill="url(#storm)" />
            {/* nuvens pesadas */}
            <g style={{filter: 'blur(18px)'}}>
              {Array.from({length: 9}).map((_, i) => (
                <ellipse
                  key={i}
                  cx={((random(`cl${i}`) * 2400 + frame * (2 + random(`cv${i}`) * 2)) % 2600) - 300}
                  cy={80 + random(`cy${i}`) * 260}
                  rx={300 + random(`cr${i}`) * 260}
                  ry={70 + random(`ch${i}`) * 50}
                  fill={`rgba(${12 + i * 3},${16 + i * 3},${24 + i * 3},0.8)`}
                />
              ))}
            </g>
            <path d={ridge('m1', 720, 160, 80)} fill="#1B2028" />
            <path d={ridge('m2', 800, 90, 60)} fill="#161A20" />
            {/* colina */}
            <path d="M -20 1100 L -20 900 Q 500 860 900 700 Q 1190 600 1480 700 Q 1700 790 1940 860 L 1940 1100 Z" fill="#12161A" />
            {/* árvores envergadas */}
            {[
              [820, 742, 260],
              [900, 712, 220],
              [1500, 712, 280],
              [1600, 752, 240],
              [300, 900, 340],
            ].map(([x, y, h], i) => (
              <Tree key={i} x={x} y={y} h={h} bend={bend * (0.8 + (i % 3) * 0.2)} seed={`st${i}`} color="#151A17" trunk="#121212" />
            ))}
            {/* a casa */}
            <g transform="translate(1190 640)">
              <rect x={-150} y={-130} width={300} height={130} fill="#2B2D30" />
              {Array.from({length: 18}).map((_, i) => (
                <rect key={i} x={-150 + (i % 6) * 50 + (Math.floor(i / 6) % 2) * 25} y={-130 + Math.floor(i / 6) * 43} width={46} height={39} fill="none" stroke="#1E1F22" strokeWidth={3} />
              ))}
              <rect x={-150} y={-250} width={300} height={120} fill="#2A231D" />
              {[-150, -60, 30, 144].map((bx) => (
                <rect key={bx} x={bx} y={-250} width={8} height={120} fill="#17120E" />
              ))}
              <path d="M -150 -250 L 150 -130 M 150 -250 L -150 -130" stroke="#17120E" strokeWidth={6} opacity={0.4} />
              <path d="M -195 -248 L 0 -360 L 195 -248 Z" fill="#1A1613" />
              <rect x={70} y={-360} width={34} height={70} fill="#25211E" />
              {/* janela acesa: a pequena chama */}
              <circle cx={-20} cy={-190} r={70} fill="url(#winGlow)" opacity={winFlicker * 0.8} />
              <rect x={-44} y={-216} width={48} height={52} fill={`rgba(255,${170 + winFlicker * 40},90,${0.65 + winFlicker * 0.3})`} />
              <path d="M -20 -216 L -20 -164 M -44 -190 L 4 -190" stroke="#17120E" strokeWidth={4} />
              <rect x={-70} y={-80} width={44} height={80} fill="#17120E" />
            </g>
          </svg>
          <Rain n={260} opacity={0.42} angle={22} />
          <Fog y={930} color="60,66,76" opacity={0.5} speed={1.4} seed="sf" />
        </GCam>
        {E.lightning.map((at, i) => (
          <Lightning key={i} at={at} x={300 + i * 420} seed={`lg${i}`} />
        ))}
      </Shot>

      {/* -------- dentro: a estrutura de madeira resiste, a chama protegida */}
      <Shot a={E.interior} b={21} fade={1.2}>
        <GCam a={E.interior} b={20.5} s0={1.12} s1={1.0} ox="56% 60%">
          <AbsoluteFill style={{background: 'repeating-linear-gradient(90deg, #2B1F17 0px, #2B1F17 118px, #221812 118px, #221812 124px)'}} />
          <svg width={1920} height={1080} style={{position: 'absolute'}}>
            <FlameDefs />
            <defs>
              <linearGradient id="outside" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={clear > 0.5 ? '#E9B57E' : '#2B3442'} />
                <stop offset="1" stopColor={clear > 0.5 ? '#F6D9A6' : '#3D4553'} />
              </linearGradient>
              <linearGradient id="outsideStorm" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#202835" />
                <stop offset="1" stopColor="#3B4351" />
              </linearGradient>
              <linearGradient id="outsideClear" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#8FA6C4" />
                <stop offset="0.6" stopColor="#E9C08E" />
                <stop offset="1" stopColor="#F7DDAE" />
              </linearGradient>
            </defs>
            {/* janela */}
            <rect x={1040} y={230} width={460} height={470} fill="url(#outsideStorm)" />
            <rect x={1040} y={230} width={460} height={470} fill="url(#outsideClear)" opacity={clear} />
            <rect x={1040} y={230} width={460} height={470} fill={`rgba(220,228,255,${flash * 0.7})`} />
            <path d={`M 1040 620 ${Array.from({length: 10}, (_, i) => `L ${1040 + i * 52} ${600 - random(`wr${i}`) * 60}`).join(' ')} L 1500 700 L 1040 700 Z`} fill={clear > 0.3 ? '#7A6A5A' : '#1A1D22'} opacity={0.8} />
            <Drips x={1040} y={230} w={460} h={470} amount={1 - clear} />
            <rect x={1262} y={230} width={16} height={470} fill="#1A120D" />
            <rect x={1040} y={455} width={460} height={16} fill="#1A120D" />
            <rect x={1020} y={210} width={500} height={510} fill="none" stroke="#1A120D" strokeWidth={36} />
            <rect x={990} y={712} width={560} height={34} fill="#3B2A1E" />
            {/* vigas que seguram tudo */}
            <rect x={0} y={90} width={1920} height={70} fill="#1A120D" />
            <rect x={300} y={90} width={80} height={1000} fill="#1E150F" />
            <rect x={1680} y={90} width={80} height={1000} fill="#1E150F" />
            <path d="M 380 160 L 640 420 L 600 440 L 380 220 Z" fill="#1A120D" />
            {/* lamparina com a chama */}
            <g transform="translate(860 712)">
              <rect x={-60} y={-8} width={120} height={14} rx={4} fill="#2A1C12" />
              <rect x={-42} y={-150} width={84} height={142} rx={10} fill="rgba(255,220,170,0.08)" stroke="#2A1C12" strokeWidth={8} />
              <path d="M -52 -150 L 0 -196 L 52 -150 Z" fill="#2A1C12" />
              <rect x={-14} y={-60} width={28} height={52} fill="#E8DCC4" />
              <Flame x={0} y={-60} s={0.8} seed={2} glow={1.6} />
            </g>
          </svg>
          <AbsoluteFill style={{background: 'radial-gradient(circle at 45% 55%, rgba(255,170,90,0.28), rgba(0,0,0,0) 45%)', mixBlendMode: 'screen'}} />
          <Rays x={1270} y={300} strength={0.45 * clear} angle={150} />
          <Dust seed="s1d" n={30} color="255,220,170" />
        </GCam>
      </Shot>
      {/* título */}
      {titleO > 0 && (
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
          <div style={{fontFamily: FONT.serif, fontWeight: 400, fontSize: 150, letterSpacing: 40, color: '#F1E4CC', opacity: titleO, textShadow: '0 0 40px rgba(0,0,0,0.9)', filter: `blur(${(1 - titleO) * 8}px)`, paddingLeft: 40}}>
            MARCOS
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ===========================================================================
// II · CONFLITOS, LUTO E A NOVA ROTINA (20–45)
// ===========================================================================
const Shield: React.FC<{x: number; y: number; r?: number; rot?: number}> = ({x, y, r = 60, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <circle r={r} fill="#5B4A36" stroke="#3A2E22" strokeWidth={8} />
    <path d={`M ${-r} 0 L ${r} 0 M 0 ${-r} L 0 ${r}`} stroke="#7A2E25" strokeWidth={14} opacity={0.55} />
    <circle r={r * 0.22} fill="#8C7A5A" />
  </g>
);

const Villager: React.FC<{x: number; y: number; s?: number; color: string; anger: number; seed: number; flip?: boolean}> = ({x, y, s = 1, color, anger, seed, flip}) => {
  const t = useT();
  const a1 = -40 - anger * (40 + Math.sin(t * 6 + seed) * 35);
  const a2 = 10 - anger * (20 + Math.sin(t * 5 + seed + 2) * 25);
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0} cy={0} rx={90} ry={12} fill="rgba(0,0,0,0.3)" />
      <rect x={-30} y={-250} width={24} height={250} fill="#2F2924" />
      <rect x={6} y={-250} width={24} height={250} fill="#2A241F" />
      <path d="M -44 -470 L 46 -470 L 56 -220 L -56 -220 Z" fill={color} />
      <g transform="translate(20 -450)">
        <g transform={`rotate(${a1})`}>
          <rect x={-13} y={0} width={26} height={200} rx={12} fill={color} />
          <circle cx={0} cy={206} r={15} fill="#B08066" />
        </g>
      </g>
      <g transform="translate(-20 -450)">
        <g transform={`rotate(${a2})`}>
          <rect x={-13} y={0} width={26} height={200} rx={12} fill={color} opacity={0.85} />
        </g>
      </g>
      <ellipse cx={4} cy={-512} rx={32} ry={40} fill="#B08066" />
      <path d="M -30 -520 Q -26 -560 8 -556 Q 36 -552 36 -526 Q 10 -540 -30 -520 Z" fill="#5A4636" />
      <path d={`M 30 -500 L 40 -${494 - anger * 6}`} stroke="#3A2620" strokeWidth={4} />
    </g>
  );
};

export const S2: React.FC = () => {
  const t = useT();
  const frame = useCurrentFrame();
  const S = E.shots;
  const w0 = along(t, 0);
  return (
    <AbsoluteFill>
      {/* ---- acampamento → caminho → vila */}
      <Shot a={S.camp[0]} b={S.camp[1]} fade={0.9}>
        <GCam a={S.camp[0]} b={S.camp[1] + 0.9} s0={1.06} s1={1.06} x0={0} x1={-620} ox="0% 50%">
          <svg width={2700} height={1080} style={{position: 'absolute'}}>
            <defs>
              <linearGradient id="campSky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#4A4E5A" />
                <stop offset="0.6" stopColor="#B88A6A" />
                <stop offset="1" stopColor="#D8A878" />
              </linearGradient>
            </defs>
            <rect width={2700} height={1080} fill="url(#campSky)" />
            <path d={ridge('cm1', 640, 120, 90, 2700)} fill="#6A5E5E" opacity={0.7} />
            <path d={ridge('cm2', 720, 70, 70, 2700)} fill="#4E4646" />
            {/* vila ao longe com fumaça de chaminés */}
            <g transform="translate(2280 760)">
              {[0, 1, 2, 3].map((i) => (
                <g key={i} transform={`translate(${i * 90 - 140} ${i % 2 ? 10 : 0})`}>
                  <rect x={-34} y={-46} width={68} height={46} fill="#3A322C" />
                  <path d="M -44 -46 L 0 -84 L 44 -46 Z" fill="#2A2420" />
                  <circle cx={14} cy={-30} r={5} fill="#F5B870" />
                  {Array.from({length: 5}).map((_, k) => {
                    const ph = (frame / 50 + k / 5) % 1;
                    return <circle key={k} cx={22 + ph * 30} cy={-90 - ph * 140} r={10 + ph * 26} fill={`rgba(200,190,185,${0.35 * (1 - ph)})`} />;
                  })}
                </g>
              ))}
            </g>
            <path d="M -20 1100 L -20 800 Q 900 760 1500 800 T 2720 790 L 2720 1100 Z" fill="#3A332D" />
            {/* estrada */}
            <path d="M 300 1100 Q 900 880 1500 860 T 2300 790 L 2330 800 Q 1700 900 1100 1100 Z" fill="#6B5A48" opacity={0.8} />
            {/* paliçada e tendas do quartel */}
            {Array.from({length: 12}).map((_, i) => (
              <path key={i} d={`M ${40 + i * 40} 860 L ${40 + i * 40} ${620 + (i % 3) * 12} L ${58 + i * 40} ${598 + (i % 3) * 12} L ${76 + i * 40} ${620 + (i % 3) * 12} L ${76 + i * 40} 860 Z`} fill="#2E2620" />
            ))}
            <path d="M 560 860 L 700 680 L 840 860 Z" fill="#5B5040" />
            <path d="M 700 680 L 760 860 L 700 860 Z" fill="#45392E" />
            {/* escudos encostados e lança */}
            <rect x={880} y={700} width={8} height={190} fill="#2A2018" transform="rotate(8 884 890)" />
            <Shield x={940} y={846} rot={-12} />
            <Shield x={1030} y={856} rot={8} r={54} />
            <Shield x={1110} y={862} rot={-4} r={50} />
            {/* botas gastas, em primeiro plano */}
            <g transform="translate(360 1000)" opacity={0.95}>
              <path d="M 0 0 L 0 -130 L 60 -130 L 64 -40 L 150 -24 Q 170 -16 168 0 Z" fill="#2A1E16" />
              <path d="M 120 0 L 120 -118 L 176 -118 L 180 -36 L 262 -20 Q 280 -12 278 4 L 120 4 Z" fill="#33251B" transform="rotate(-6 200 0)" />
              <path d="M 8 -110 L 52 -110" stroke="#4A3A2C" strokeWidth={4} />
            </g>
            {/* Marcos deixa o quartel, a caminho da vila */}
            <Hero
              x={980 + w0 * 820}
              y={884 - w0 * 30}
              scale={0.36 - w0 * 0.06}
              pose={t < E.walks[0].to ? 'walk' : 'stand'}
              walkFrom={E.walks[0].from}
              walkPeriod={E.walks[0].period}
              rim="rgba(255,190,130,0.9)"
              wind={0.5}
            />
          </svg>
          <Dust seed="s2a" n={25} color="255,220,190" />
        </GCam>
      </Shot>

      {/* ---- memorial sob a árvore antiga */}
      <Shot a={S.memorial[0]} b={S.memorial[1]} fade={0.9}>
        <GCam a={S.memorial[0]} b={S.memorial[1] + 0.9} s0={1.0} s1={1.12} ox="46% 70%">
          <svg width={1920} height={1080} style={{position: 'absolute'}}>
            <defs>
              <linearGradient id="memSky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#8C8C8E" />
                <stop offset="0.7" stopColor="#CDB394" />
                <stop offset="1" stopColor="#B59B7E" />
              </linearGradient>
            </defs>
            <rect width={1920} height={1080} fill="url(#memSky)" />
            <path d={ridge('mm', 760, 60, 80)} fill="#8E8070" opacity={0.6} />
            <path d="M -20 1100 L -20 840 Q 960 790 1940 850 L 1940 1100 Z" fill="#5A5240" />
            {/* árvore antiga */}
            <g transform="translate(700 860)">
              <path d="M -90 0 Q -60 -200 -80 -380 Q -140 -460 -260 -500 L -250 -520 Q -120 -490 -40 -420 Q 0 -560 80 -600 L 96 -584 Q 30 -520 40 -400 Q 120 -470 260 -470 L 258 -450 Q 120 -430 70 -340 Q 60 -160 110 0 Z" fill="#3A2F27" />
              {Array.from({length: 16}).map((_, i) => (
                <circle key={i} cx={-280 + random(`mt${i}`) * 560} cy={-560 + random(`mu${i}`) * 200} r={70 + random(`mv${i}`) * 70} fill={i % 3 ? '#4E5A3E' : '#5C6646'} opacity={0.95} />
              ))}
              {/* lenço amarrado num galho, ao vento */}
              <g transform="translate(160 -452)">
                <circle r={7} fill="#7A2E25" />
                <path d={`M 0 0 Q ${30} ${20 + Math.sin(t * 4) * 8} ${60} ${14 + Math.sin(t * 4 + 1) * 14} Q ${80} ${30 + Math.sin(t * 4 + 2) * 12} ${100} ${26 + Math.sin(t * 4 + 2.6) * 18} L ${96} ${44 + Math.sin(t * 4 + 2.6) * 18} Q ${60} ${40 + Math.sin(t * 4 + 1) * 10} ${0} ${12} Z`} fill="#9A3A2E" />
              </g>
            </g>
            {/* pedra simples com uma flor */}
            <g transform="translate(900 870)">
              <path d="M -50 0 L -44 -96 Q 0 -126 44 -96 L 50 0 Z" fill="#7E7A72" />
              <path d="M -20 -60 L 20 -60 M 0 -80 L 0 -30" stroke="#5E5A54" strokeWidth={5} />
              <g transform="translate(-24 -4)">
                <path d="M 0 0 Q 4 -20 0 -34" stroke="#4E6A3E" strokeWidth={3} fill="none" />
                {[0, 72, 144, 216, 288].map((a) => (
                  <ellipse key={a} cx={0} cy={-42} rx={5} ry={10} fill="#F2EBDD" transform={`rotate(${a} 0 -36)`} />
                ))}
                <circle cx={0} cy={-36} r={4} fill="#E3B54A" />
              </g>
            </g>
            <Hero x={1110} y={900} scale={0.62} pose="kneel" flip rim="rgba(255,220,180,0.8)" rimSide={1} wind={0.35} />
            {/* folhas caindo */}
            {Array.from({length: 10}).map((_, i) => {
              const ph = ((t - S.memorial[0]) / 6 + random(`lf${i}`)) % 1;
              return <ellipse key={i} cx={420 + random(`lx${i}`) * 700 + Math.sin(ph * 9 + i) * 40} cy={300 + ph * 600} rx={8} ry={4} fill="#8A6A3A" transform={`rotate(${ph * 400})`} />;
            })}
          </svg>
          <Rays x={1700} y={80} strength={0.25} angle={160} />
          <Dust seed="s2b" n={25} color="255,235,210" />
        </GCam>
      </Shot>

      {/* ---- rotina: café quente perto da lareira */}
      <Shot a={S.hearth[0]} b={S.hearth[1]} fade={0.8}>
        <GCam a={S.hearth[0]} b={S.hearth[1] + 0.8} s0={1.08} s1={1.0} ox="40% 60%">
          <AbsoluteFill style={{background: 'repeating-linear-gradient(90deg, #2A1F18 0px, #2A1F18 130px, #241A14 130px, #241A14 136px)'}} />
          <svg width={1920} height={1080} style={{position: 'absolute'}}>
            <FlameDefs />
            {/* lareira de pedra */}
            <g transform="translate(520 800)">
              <path d="M -260 0 L -260 -420 L 260 -420 L 260 0 L 150 0 L 150 -240 Q 0 -300 -150 -240 L -150 0 Z" fill="#4E4A44" />
              {Array.from({length: 14}).map((_, i) => (
                <rect key={i} x={-260 + (i % 4) * 130} y={-420 + Math.floor(i / 4) * 60} width={124} height={54} fill="none" stroke="#3A3631" strokeWidth={4} />
              ))}
              <rect x={-150} y={-240} width={300} height={240} fill="#140E0A" />
              <Flame x={-40} y={-10} s={1.4} seed={1} glow={1.2} />
              <Flame x={30} y={-6} s={1.7} seed={3} glow={1.2} />
              <Flame x={80} y={-12} s={1.1} seed={5} glow={1} />
              <rect x={-90} y={-14} width={190} height={22} rx={10} fill="#3A2416" />
              {/* caldeirão */}
              <path d="M -10 -180 L -10 -140" stroke="#222" strokeWidth={4} />
              <path d="M -60 -140 L 60 -140 Q 60 -70 0 -66 Q -60 -70 -60 -140 Z" fill="#1E1E1E" />
            </g>
            {/* mesa com a caneca fumegante */}
            <rect x={900} y={820} width={1020} height={300} fill="#3B2A1E" />
            <rect x={900} y={820} width={1020} height={18} fill="#4C3626" />
            <g transform="translate(1180 820)">
              <path d="M -40 0 L -46 -96 L 46 -96 L 40 0 Z" fill="#8C6A4C" />
              <path d="M 44 -80 Q 80 -70 70 -40 Q 60 -20 40 -24" stroke="#8C6A4C" strokeWidth={12} fill="none" />
              {Array.from({length: 5}).map((_, k) => {
                const ph = ((t * 0.5 + k / 5) % 1);
                return <path key={k} d={`M ${-10 + k * 6} -100 q ${Math.sin(ph * 8 + k) * 14} -${40 + ph * 70} 0 -${80 + ph * 120}`} stroke={`rgba(240,230,220,${0.3 * (1 - ph)})`} strokeWidth={8} fill="none" strokeLinecap="round" />;
              })}
            </g>
            <g transform="translate(1400 810)">
              <ellipse cx={0} cy={0} rx={80} ry={30} fill="#B7864E" />
              <ellipse cx={0} cy={-8} rx={70} ry={24} fill="#C99A5E" />
            </g>
            <Hero x={1520} y={1000} scale={0.78} pose="work" flip rim="rgba(255,170,90,0.95)" rimSide={1} wind={0} />
          </svg>
          <AbsoluteFill style={{background: 'radial-gradient(circle at 27% 72%, rgba(255,150,70,0.35), rgba(0,0,0,0) 50%)', mixBlendMode: 'screen'}} />
        </GCam>
      </Shot>

      {/* ---- organizar as ferramentas do novo ofício (carpintaria) */}
      <Shot a={S.tools[0]} b={S.tools[1]} fade={0.8}>
        <GCam a={S.tools[0]} b={S.tools[1] + 0.8} s0={1.0} s1={1.06}>
          <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, #6B4E36 0px, #6B4E36 96px, #5A412D 96px, #5A412D 100px)'}} />
          <AbsoluteFill style={{background: 'radial-gradient(ellipse at 40% 30%, rgba(255,210,150,0.35), rgba(0,0,0,0.45) 80%)'}} />
          <svg width={1920} height={1080} style={{position: 'absolute'}}>
            {[420, 760, 1100, 1440].map((x, i) => {
              const at = E.toolsHung[i];
              const on = p(t, at - 0.05, at + 0.15);
              const drop = (1 - on) * 60;
              return (
                <g key={i}>
                  <circle cx={x} cy={300} r={10} fill="#2A1C12" />
                  <g transform={`translate(${x} ${300 + drop}) rotate(${(1 - on) * -8 + Math.sin((t - at) * 8) * 4 * Math.max(0, 1 - (t - at) * 1.5) * on})`} opacity={on}>
                    {i === 0 && (
                      <>
                        <rect x={-10} y={0} width={20} height={300} rx={6} fill="#8A6440" />
                        <rect x={-70} y={-10} width={140} height={50} rx={6} fill="#4A4A4E" />
                      </>
                    )}
                    {i === 1 && (
                      <>
                        <rect x={-18} y={0} width={36} height={130} rx={10} fill="#8A6440" />
                        <path d="M -12 130 L 12 130 L 12 300 L 0 320 L -12 300 Z" fill="#7E8086" />
                      </>
                    )}
                    {i === 2 && (
                      <>
                        <path d="M -40 0 Q -60 60 -30 110 L 30 110 Q 60 60 40 0 Z" fill="#8A6440" />
                        <path d="M -30 100 L 34 100 L 50 430 L -60 430 Z" fill="#8E9096" />
                        <path d="M -60 430 L 50 430" stroke="#6A6C72" strokeWidth={6} strokeDasharray="8 6" />
                      </>
                    )}
                    {i === 3 && (
                      <>
                        <rect x={-110} y={40} width={220} height={70} rx={12} fill="#8A6440" />
                        <path d="M -40 40 Q 0 -20 40 40" stroke="#6E4E32" strokeWidth={18} fill="none" />
                        <rect x={-14} y={60} width={28} height={50} fill="#7E8086" />
                      </>
                    )}
                  </g>
                </g>
              );
            })}
            {/* mão que pendura cada ferramenta */}
            {E.toolsHung.map((at, i) => {
              const k = p(t, at - 0.45, at - 0.05) * (1 - p(t, at + 0.05, at + 0.45));
              if (k <= 0) return null;
              const x = [420, 760, 1100, 1440][i];
              return <CloseHand key={i} x={x + 40} y={420 + (1 - k) * 700} rot={-8} scale={1.1} />;
            })}
          </svg>
        </GCam>
      </Shot>

      {/* ---- tensão na vila: postura firme e calma */}
      <Shot a={S.village[0]} b={S.village[1]} fade={0.9}>
        <GCam a={S.village[0]} b={S.village[1] + 0.9} s0={1.0} s1={1.1} ox="50% 70%">
          <svg width={1920} height={1080} style={{position: 'absolute'}}>
            <defs>
              <linearGradient id="vilSky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#8F959C" />
                <stop offset="1" stopColor="#C2B8A8" />
              </linearGradient>
            </defs>
            <rect width={1920} height={1080} fill="url(#vilSky)" />
            {/* casas enxaimel */}
            {[
              [-40, 360],
              [330, 420],
              [1300, 400],
              [1640, 350],
            ].map(([x, top], i) => (
              <g key={i} transform={`translate(${x} 0)`}>
                <rect x={0} y={top} width={320} height={860 - top} fill="#BFB29A" />
                <path d={`M -20 ${top} L 160 ${top - 160} L 340 ${top} Z`} fill="#5A4436" />
                {[0, 100, 200, 300].map((bx) => (
                  <rect key={bx} x={bx} y={top} width={16} height={860 - top} fill="#4A3426" />
                ))}
                <path d={`M 0 ${top + 140} L 320 ${top + 140} M 0 ${top} L 110 ${top + 140} M 320 ${top} L 210 ${top + 140}`} stroke="#4A3426" strokeWidth={14} />
                <rect x={130} y={top + 200} width={60} height={80} fill="#3A2C22" />
              </g>
            ))}
            {/* chão de terra molhada, poças */}
            <rect x={0} y={860} width={1920} height={220} fill="#5E5040" />
            <ellipse cx={700} cy={960} rx={160} ry={20} fill="#8A8C90" opacity={0.6} />
            <ellipse cx={1250} cy={1010} rx={120} ry={16} fill="#8A8C90" opacity={0.5} />
            <Hero x={700} y={950} scale={0.82} pose={t > 41 && t < 43.6 ? 'reach' : 'stand'} reach={0.35} rim="rgba(255,240,220,0.6)" wind={0.2} />
            <Villager x={1160} y={950} s={0.8} color="#6A4A5A" anger={1 - p(t, 42.2, 43.6)} seed={0} flip />
            <Villager x={1340} y={960} s={0.78} color="#4A5A6A" anger={0.8 - 0.8 * p(t, 42.6, 44)} seed={2} flip />
          </svg>
          <Fog y={860} color="200,200,200" opacity={0.18} speed={0.4} seed="vf" />
        </GCam>
      </Shot>
    </AbsoluteFill>
  );
};
