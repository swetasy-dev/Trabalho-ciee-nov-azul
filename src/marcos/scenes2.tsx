import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {clamp, Dust, FONT, p, Rays, Shot, useT} from '../curta/cine';
import E from './events.json';
import {Flame, FlameDefs, Fog, ridge, Tree, wob} from './fx';
import {CloseHand, Hero} from './Hero';
import {along, GCam} from './scenes1';

type Pt = [number, number];
const polyD = (pts: Pt[]) => pts.map((q, i) => `${i ? 'L' : 'M'} ${q[0]} ${q[1]}`).join(' ');
const tipAt = (pts: Pt[], k: number): Pt => {
  const seg = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]));
  const tot = seg.reduce((a, b) => a + b, 0);
  let d = k * tot;
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i]) {
      const u = d / seg[i];
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u];
    }
    d -= seg[i];
  }
  return pts[pts.length - 1];
};

/** traço de carvão que se desenha de a até b */
const Charcoal: React.FC<{pts: Pt[]; a: number; b: number; w?: number; color?: string; dash?: string}> = ({pts, a, b, w = 7, color = '#221C18', dash}) => {
  const t = useT();
  const k = p(t, a, b, (v) => v);
  if (k <= 0) return null;
  const d = polyD(pts);
  return (
    <g>
      <path d={d} pathLength={1} strokeDasharray={`${k} 2`} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />
      <path d={d} pathLength={1} strokeDasharray={`${k} 2`} stroke={color} strokeWidth={w * 0.4} fill="none" strokeLinecap="round" opacity={0.5} transform="translate(2 -2)" />
      {dash && <path d={d} stroke="#E9DCC0" strokeWidth={w + 2} strokeDasharray={dash} fill="none" opacity={0} />}
    </g>
  );
};

const Mountain: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -40 0 L 0 -50 L 40 0" stroke="#5A4630" strokeWidth={4} fill="none" />
    <path d="M -10 -36 L 0 -50 L 8 -40" stroke="#5A4630" strokeWidth={3} fill="none" />
    <path d="M 0 -50 L 14 -14 M 6 -30 L 24 -10" stroke="#5A4630" strokeWidth={2} opacity={0.6} />
  </g>
);

// ===========================================================================
// III · RECALCULAR A ROTA (45–75)
// ===========================================================================
const START: Pt = [250, 560];
const DEST: Pt = [1030, 250];
const ROUTE_A: Pt[] = [START, [360, 600], [480, 640], [620, 650], [760, 600], [860, 520], [930, 410], [990, 320], DEST];
const ROUTE_B: Pt[] = [START, [330, 480], [430, 380], [520, 250], [660, 200], [820, 210], [940, 230], DEST];
const ROUTE_C: Pt[] = [[480, 640], [560, 700], [700, 720], [840, 690], [960, 600], [1040, 470], [1060, 360], DEST];
const DANGER: Pt = [620, 420];

export const S3: React.FC = () => {
  const t = useT();
  const frame = useCurrentFrame();
  const S = E.shots;
  const [d0, d1] = E.mapDraw;
  const [b0, b1] = E.routesBC;
  const tip = tipAt(ROUTE_A, p(t, d0, d1, (v) => v));
  const drawingA = t > d0 - 0.4 && t < d1 + 0.4;
  const tipB = tipAt(ROUTE_B, p(t, b0, b0 + 2.2, (v) => v));
  const tipC = tipAt(ROUTE_C, p(t, b0 + 2.6, b1, (v) => v));
  const handPt: Pt | null = drawingA ? tip : t > b0 - 0.3 && t < b0 + 2.4 ? tipB : t > b0 + 2.4 && t < b1 + 0.4 ? tipC : null;
  const needle = 40 + Math.sin((t - 45) * 2.2) * 50 * Math.exp(-(t - 45) * 0.35);
  const sk = E.sketch;
  return (
    <AbsoluteFill>
      {/* ---- mesa à luz de vela, mapa visto de cima */}
      <Shot a={S.map[0]} b={S.map[1]} fade={0.9}>
        <GCam a={S.map[0]} b={S.map[1] + 0.9} s0={1.02} s1={1.16} r0={-1.5} r1={1.5} ox="45% 50%">
          <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, #3A271B 0px, #3A271B 150px, #2E1F15 150px, #2E1F15 156px)'}} />
          <svg width={1920} height={1080} style={{position: 'absolute'}}>
            <FlameDefs />
            <defs>
              <radialGradient id="parch" cx="50%" cy="50%" r="70%">
                <stop offset="0" stopColor="#EADBB8" />
                <stop offset="0.7" stopColor="#D9C292" />
                <stop offset="1" stopColor="#9C7E52" />
              </radialGradient>
              <pattern id="hatch" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width="4" height="14" fill="rgba(120,40,30,0.55)" />
              </pattern>
            </defs>
            <g transform="translate(300 150) rotate(-2)">
              <rect x={0} y={0} width={1240} height={800} rx={14} fill="url(#parch)" style={{filter: 'drop-shadow(0 30px 40px rgba(0,0,0,0.6))'}} />
              {/* rio */}
              <path d="M 1240 120 Q 1000 180 900 300 T 700 520 T 420 700 T 0 760" stroke="#6E7E86" strokeWidth={10} fill="none" opacity={0.7} />
              {/* montanhas */}
              {Array.from({length: 14}).map((_, i) => (
                <Mountain key={i} x={480 + (i % 7) * 70 + (i > 6 ? 35 : 0)} y={360 + (i > 6 ? 70 : 0) + (i % 2) * 10} s={0.9 + (i % 3) * 0.15} />
              ))}
              {/* floresta */}
              {Array.from({length: 18}).map((_, i) => (
                <circle key={i} cx={120 + random(`fz${i}`) * 260} cy={180 + random(`fy${i}`) * 220} r={12} fill="none" stroke="#5A6A40" strokeWidth={3} />
              ))}
              {/* zona de perigo */}
              <circle cx={DANGER[0]} cy={DANGER[1]} r={120} fill="url(#hatch)" stroke="#7A2E25" strokeWidth={5} strokeDasharray="14 8" />
              <text x={DANGER[0]} y={DANGER[1] - 136} textAnchor="middle" fontFamily={FONT.serif} fontStyle="italic" fontSize={30} fill="#7A2E25">
                passagem perigosa
              </text>
              {/* rota antiga, reta, cortando o perigo — riscada */}
              <path d={polyD([START, DEST])} stroke="#3A2E22" strokeWidth={5} strokeDasharray="16 12" fill="none" opacity={1 - p(t, 47, 48) * 0.6} />
              <g opacity={p(t, 46.8, 47.3)}>
                <path d="M 610 380 L 680 440 M 680 380 L 610 440" stroke="#7A2E25" strokeWidth={9} strokeLinecap="round" />
              </g>
              {/* origem e destino */}
              <g transform={`translate(${START[0]} ${START[1]})`}>
                <rect x={-22} y={-22} width={44} height={30} fill="#5A4630" />
                <path d="M -28 -22 L 0 -46 L 28 -22 Z" fill="#5A4630" />
              </g>
              <g transform={`translate(${DEST[0]} ${DEST[1]})`}>
                <rect x={-14} y={-60} width={28} height={64} fill="#5A4630" />
                <path d="M -20 -60 L -20 -74 L -8 -74 L -8 -66 L 8 -66 L 8 -74 L 20 -74 L 20 -60 Z" fill="#5A4630" />
              </g>
              <Charcoal pts={ROUTE_A} a={d0} b={d1} w={9} />
              <Charcoal pts={ROUTE_B} a={b0} b={b0 + 2.2} w={5} />
              <Charcoal pts={ROUTE_C} a={b0 + 2.6} b={b1} w={5} />
              {[
                ['B', 330, 420, b0 + 1.2],
                ['C', 740, 760, b0 + 3.8],
                ['abrigo', 860, 170, b0 + 2.3],
                ['água', 610, 690, b0 + 4.4],
              ].map(([s, x, y, at], i) => (
                <text key={i} x={x as number} y={y as number} fontFamily={FONT.serif} fontStyle="italic" fontSize={34} fill="#2A221C" opacity={p(t, at as number, (at as number) + 0.6)}>
                  {s}
                </text>
              ))}
              {handPt && <CloseHand x={handPt[0]} y={handPt[1]} rot={22} scale={0.75} holding="charcoal" />}
            </g>
            {/* bússola antiga */}
            <g transform="translate(1660 860)">
              <circle r={120} fill="#7A5A2E" />
              <circle r={104} fill="#E8DCC0" />
              <circle r={104} fill="none" stroke="#5A4224" strokeWidth={4} />
              {Array.from({length: 16}).map((_, i) => (
                <line key={i} x1={0} y1={-104} x2={0} y2={i % 4 ? -92 : -80} stroke="#5A4224" strokeWidth={3} transform={`rotate(${i * 22.5})`} />
              ))}
              <text x={0} y={-56} textAnchor="middle" fontFamily={FONT.serif} fontSize={26} fill="#5A4224">N</text>
              <g transform={`rotate(${needle})`}>
                <path d="M 0 -84 L 12 0 L 0 10 L -12 0 Z" fill="#8A2E25" />
                <path d="M 0 84 L 12 0 L -12 0 Z" fill="#3A3A3A" />
              </g>
              <circle r={8} fill="#B59A5E" />
            </g>
            {/* vela */}
            <g transform="translate(180 260)">
              <ellipse cx={0} cy={60} rx={70} ry={22} fill="#5A4224" />
              <rect x={-26} y={-80} width={52} height={140} rx={6} fill="#E6D8BC" />
              <path d="M -26 -60 Q -30 -20 -22 0" stroke="#F2E6CE" strokeWidth={8} fill="none" />
              <Flame x={0} y={-82} s={1.1} seed={7} glow={2.6} />
            </g>
          </svg>
          <AbsoluteFill style={{background: `radial-gradient(circle at 10% 22%, rgba(255,170,90,${0.3 + wob(t * 3, 2) * 0.05}), rgba(0,0,0,0) 55%)`, mixBlendMode: 'screen'}} />
          <AbsoluteFill style={{background: 'radial-gradient(ellipse at 40% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.55) 100%)'}} />
        </GCam>
      </Shot>

      {/* ---- olhando a estrada da montanha */}
      <Shot a={S.ridge[0]} b={S.ridge[1]} fade={0.9}>
        <GCam a={S.ridge[0]} b={S.ridge[1] + 0.9} s0={1.0} s1={1.08} x0={0} x1={-40} ox="30% 70%">
          <svg width={1920} height={1080} style={{position: 'absolute'}}>
            <defs>
              <linearGradient id="ridgeSky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#6E7C92" />
                <stop offset="0.65" stopColor="#E2B88A" />
                <stop offset="1" stopColor="#E9C79C" />
              </linearGradient>
            </defs>
            <rect width={1920} height={1080} fill="url(#ridgeSky)" />
            <circle cx={1500} cy={520} r={70} fill="#FFE6BC" opacity={0.9} />
            <path d={ridge('r1', 560, 260, 110)} fill="#8C8090" opacity={0.75} />
            <path d={ridge('r2', 680, 200, 90)} fill="#6A5E6A" />
            {/* estrada que sobe a montanha em zigue-zague */}
            <path d="M 1060 900 L 1340 820 L 1150 760 L 1400 700 L 1230 640 L 1440 590 L 1330 550" stroke="#C9A982" strokeWidth={10} fill="none" opacity={0.85} strokeLinejoin="round" />
            <path d={ridge('r3', 820, 120, 70)} fill="#4A4248" />
            <Tree x={1100} y={830} h={170} seed="rt1" color="#353A33" bend={4 + wob(t, 2) * 3} />
            <Tree x={1640} y={850} h={210} seed="rt2" color="#353A33" bend={4 + wob(t, 3) * 3} />
            {/* rocha em primeiro plano */}
            <path d="M -20 1100 L -20 860 Q 200 800 420 830 Q 600 850 700 940 L 760 1100 Z" fill="#2C2826" />
            <Hero x={360} y={846} scale={0.95} pose="look" rim="rgba(255,200,140,0.95)" rimSide={1} wind={0.9} />
          </svg>
          <Fog y={740} color="230,210,200" opacity={0.3} speed={0.6} seed="rf" />
          <Rays x={1500} y={520} strength={0.3} angle={190} />
        </GCam>
      </Shot>

      {/* ---- rotas paralelas no pergaminho, no joelho */}
      <Shot a={S.sketch[0]} b={S.sketch[1]} fade={0.9}>
        <GCam a={S.sketch[0]} b={S.sketch[1] + 0.9} s0={1.05} s1={1.0}>
          <AbsoluteFill style={{background: 'linear-gradient(180deg, #8C8090 0%, #B89A84 50%, #4A4248 100%)', filter: 'blur(16px)'}} />
          <svg width={1920} height={1080} style={{position: 'absolute'}}>
            <path d="M 1300 1100 L 1500 300 L 1640 1100 Z" fill="rgba(60,50,56,0.5)" style={{filter: 'blur(20px)'}} />
            <g transform="translate(520 220) rotate(3)">
              <rect width={880} height={600} rx={10} fill="#E3D2AC" style={{filter: 'drop-shadow(0 26px 34px rgba(0,0,0,0.5))'}} />
              {/* a estrada principal (já desenhada) */}
              <path d="M 120 520 L 340 450 L 220 380 L 420 320 L 300 250 L 480 190 L 420 120" stroke="#3A2E22" strokeWidth={6} fill="none" strokeLinejoin="round" />
              <text x={70} y={560} fontFamily={FONT.serif} fontStyle="italic" fontSize={30} fill="#3A2E22">estrada</text>
              <Charcoal pts={[[120, 520], [380, 520], [560, 440], [640, 330], [620, 220], [480, 120], [420, 120]]} a={sk[0]} b={sk[0] + 2.1} w={5} />
              <Charcoal pts={[[120, 520], [100, 380], [150, 240], [260, 150], [420, 120]]} a={sk[0] + 2.4} b={sk[1]} w={5} />
              <text x={600} y={500} fontFamily={FONT.serif} fontStyle="italic" fontSize={30} fill="#3A2E22" opacity={p(t, sk[0] + 1.6, sk[0] + 2.2)}>rota 2</text>
              <text x={40} y={330} fontFamily={FONT.serif} fontStyle="italic" fontSize={30} fill="#3A2E22" opacity={p(t, sk[1] - 0.6, sk[1])}>rota 3</text>
              <path d="M 400 100 L 440 140 M 440 100 L 400 140" stroke="#7A2E25" strokeWidth={5} opacity={0} />
              {(() => {
                const a1 = [[120, 520], [380, 520], [560, 440], [640, 330], [620, 220], [480, 120], [420, 120]] as Pt[];
                const a2 = [[120, 520], [100, 380], [150, 240], [260, 150], [420, 120]] as Pt[];
                const on1 = t > sk[0] - 0.3 && t < sk[0] + 2.2;
                const on2 = t > sk[0] + 2.3 && t < sk[1] + 0.3;
                const q = on1 ? tipAt(a1, p(t, sk[0], sk[0] + 2.1, (v) => v)) : on2 ? tipAt(a2, p(t, sk[0] + 2.4, sk[1], (v) => v)) : null;
                return q ? <CloseHand x={q[0]} y={q[1]} rot={20} scale={0.7} holding="charcoal" /> : null;
              })()}
            </g>
          </svg>
          <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.5) 100%)'}} />
        </GCam>
      </Shot>
    </AbsoluteFill>
  );
};

// ===========================================================================
// IV · ADAPTAR SEM ABANDONAR (75–100)
// ===========================================================================
export const S4: React.FC = () => {
  const t = useT();
  const frame = useCurrentFrame();
  const S = E.shots;
  const W = E.workshop;
  const w1 = along(t, 1);
  const w2 = along(t, 2);
  let hx = 140 + w1 * 380;
  let hy = 770;
  let hs = 0.46;
  let pose: 'walk' | 'stand' | 'look' | 'work' = t < E.walks[1].to ? 'walk' : 'stand';
  if (t >= E.walks[1].to && t < 81) pose = 'look';
  if (t >= 81 && t < E.walks[2].from) pose = 'work';
  if (t >= E.walks[2].from) {
    pose = t < E.walks[2].to ? 'walk' : 'stand';
    hx = 520 + w2 * 520;
    hy = 770 + Math.min(1, w2 * 2.4) * 102;
    hs = 0.46 + w2 * 0.1;
  }
  const walkFrom = t >= E.walks[2].from ? E.walks[2].from : E.walks[1].from;

  // oficina
  const tries = W.tryFit.map((at) => interpolate(t, [at - 0.4, at, at + 0.35], [0, 1, 0], clamp));
  const bump = Math.max(...tries);
  const keep = p(t, W.keep[0], W.keep[1]);
  const fit = p(t, W.fit - 0.9, W.fit, (v) => 1 - Math.pow(1 - v, 3));
  const tap = Math.max(0, ...W.taps.map((at) => interpolate(t, [at - 0.18, at, at + 0.15], [0, 1, 0], clamp)));
  return (
    <AbsoluteFill>
      {/* ---- a ponte que a tempestade levou; a rota mais segura pelo vau */}
      <Shot a={S.bridge[0]} b={S.bridge[1]} fade={0.9}>
        <GCam a={S.bridge[0]} b={S.bridge[1] + 0.9} s0={1.0} s1={1.06} ox="40% 70%">
          <svg width={1920} height={1080} style={{position: 'absolute'}}>
            <defs>
              <linearGradient id="brSky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#7D8C9C" />
                <stop offset="1" stopColor="#D6C6AE" />
              </linearGradient>
              <linearGradient id="water" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#5E7480" />
                <stop offset="1" stopColor="#3E525C" />
              </linearGradient>
            </defs>
            <rect width={1920} height={1080} fill="url(#brSky)" />
            <path d={ridge('b1', 520, 140, 90)} fill="#7A8090" opacity={0.7} />
            <path d={ridge('b2', 600, 90, 70)} fill="#5E6458" />
            {/* margens */}
            <path d="M -20 1100 L -20 560 L 1940 540 L 1940 1100 Z" fill="#4E4A3C" />
            {/* rio */}
            <path d="M 700 560 L 1200 545 Q 1190 640 1240 720 Q 1320 830 1520 1100 L 600 1100 Q 610 900 640 820 Q 660 690 700 560 Z" fill="url(#water)" />
            {Array.from({length: 30}).map((_, i) => {
              const ph = ((frame / 70 + random(`wv${i}`)) % 1);
              const u = random(`wx${i}`);
              const y = 580 + ph * 500;
              const l = 700 - (y - 560) * 0.15;
              const r = 1200 + (y - 560) * 0.55;
              const x = l + u * (r - l - 40);
              return <path key={i} d={`M ${x} ${y} q 20 -6 40 0`} stroke={`rgba(230,240,245,${0.5 * Math.sin(ph * Math.PI)})`} strokeWidth={3} fill="none" />;
            })}
            {/* vau: águas rasas com pedras e estacas */}
            {[690, 790, 890, 990, 1090, 1190, 1290].map((x, i) => (
              <ellipse key={i} cx={x} cy={872 + (i % 2) * 6} rx={44} ry={14} fill="#8A8478" />
            ))}
            {[630, 1360].map((x, i) => (
              <g key={i}>
                <rect x={x} y={790} width={10} height={90} fill="#3A2C20" />
                <path d={`M ${x + 10} 800 q 20 ${4 + Math.sin(t * 5 + i) * 4} 36 0`} stroke="#B8A27A" strokeWidth={6} fill="none" />
              </g>
            ))}
            {/* ponte quebrada */}
            <g>
              {[610, 1270].map((x) => (
                <rect key={x} x={x - 12} y={620} width={24} height={110} fill="#3A2C20" />
              ))}
              {Array.from({length: 15}).map((_, i) => {
                const x = 620 + i * 44;
                const broken = i >= 5 && i <= 9;
                if (broken && i !== 5 && i !== 9) return null;
                const hang = i === 5 ? 62 : i === 9 ? -70 : 0;
                return (
                  <rect
                    key={i}
                    x={x}
                    y={680 + Math.sin(i * 0.4) * 6}
                    width={36}
                    height={14}
                    fill="#5A4230"
                    transform={hang ? `rotate(${hang + Math.sin(t * 2 + i) * 3} ${i === 5 ? x : x + 36} 686)` : undefined}
                  />
                );
              })}
              <path d={`M 610 640 Q 760 680 850 ${700 + Math.sin(t * 1.5) * 6} L 860 ${800 + Math.sin(t * 1.7) * 8}`} stroke="#8A7A5A" strokeWidth={3} fill="none" />
              <path d="M 1270 630 Q 1160 660 1060 680" stroke="#8A7A5A" strokeWidth={3} fill="none" />
            </g>
            <Hero x={hx} y={hy} scale={hs} pose={pose} walkFrom={walkFrom} walkPeriod={1.15} rim="rgba(255,240,220,0.6)" wind={0.4} />
          </svg>
          <Fog y={600} color="225,225,230" opacity={0.25} speed={0.5} seed="bf" />
        </GCam>
      </Shot>

      {/* ---- oficina: a peça antiga não encaixa; guardar o que serve, redesenhar */}
      <Shot a={S.workshop[0]} b={S.workshop[1]} fade={0.9}>
        <GCam a={S.workshop[0]} b={S.workshop[1] + 0.9} s0={1.0} s1={1.08} ox="50% 55%">
          <AbsoluteFill style={{background: 'repeating-linear-gradient(90deg, #4A3526 0px, #4A3526 140px, #3E2C20 140px, #3E2C20 146px)'}} />
          <AbsoluteFill style={{background: 'radial-gradient(circle at 30% 20%, rgba(255,200,130,0.4), rgba(0,0,0,0.45) 75%)'}} />
          <svg width={1920} height={1080} style={{position: 'absolute'}}>
            {/* bancada */}
            <rect x={0} y={700} width={1920} height={400} fill="#6E4F36" />
            <rect x={0} y={700} width={1920} height={20} fill="#84603F" />
            {/* viga com o encaixe (mortise) */}
            <g transform="translate(560 560)">
              <rect x={0} y={0} width={520} height={140} fill="#A57B52" />
              <rect x={0} y={0} width={520} height={14} fill="#B88A5E" />
              {[30, 70, 110].map((y) => (
                <path key={y} d={`M 0 ${y} Q 260 ${y + 8} 520 ${y}`} stroke="#8E6844" strokeWidth={2} fill="none" />
              ))}
              <rect x={400} y={36} width={120} height={68} fill="#2E2018" />
            </g>
            {/* desenho novo a giz na bancada */}
            <g transform="translate(300 790)">
              {(() => {
                const pts: Pt[] = [[0, 0], [260, 0], [260, 20], [380, 20], [380, 88], [260, 88], [260, 108], [0, 108], [0, 0]];
                return (
                  <>
                    <Charcoal pts={pts} a={W.redraw[0]} b={W.redraw[1]} w={4} color="#EDE6D6" />
                    <text x={400} y={70} fontFamily={FONT.serif} fontStyle="italic" fontSize={32} fill="#EDE6D6" opacity={p(t, W.redraw[1] - 0.4, W.redraw[1] + 0.2)}>
                      nova medida
                    </text>
                    {(() => {
                      const on = t > W.redraw[0] - 0.3 && t < W.redraw[1] + 0.3;
                      if (!on) return null;
                      const q = tipAt(pts, p(t, W.redraw[0], W.redraw[1], (v) => v));
                      return <CloseHand x={q[0]} y={q[1]} rot={18} scale={0.7} holding="charcoal" />;
                    })()}
                  </>
                );
              })()}
            </g>
            {/* peça antiga: parte boa (fica) + parte que não serve (sai) */}
            {(() => {
              const settle = p(t, W.keep[1], W.keep[1] + 0.8);
              const baseX = 1300 - bump * 70 - fit * 160;
              const tilt = 6 * (1 - fit) + bump * -4;
              const gx = keep > 0 && fit === 0 ? 1300 + settle * 0 : baseX;
              return (
                <g>
                  {/* a parte que não serve mais sai de cena */}
                  <g transform={`translate(${1300 + 260 + keep * 500} ${600 - keep * 40}) rotate(${keep * 20})`} opacity={1 - keep}>
                    <rect x={0} y={0} width={180} height={60} fill="#8C6A46" />
                    <text x={90} y={44} textAnchor="middle" fontFamily={FONT.serif} fontSize={40} fill="#EDE6D6" opacity={p(t, W.keep[0] - 0.6, W.keep[0])}>✕</text>
                  </g>
                  <g transform={`translate(${fit > 0 ? baseX : gx} 586) rotate(${tilt} 0 40)`}>
                    {/* parte boa (guardada) */}
                    <rect x={0} y={0} width={260} height={100} fill="#A57B52" stroke="#7E5C3C" strokeWidth={3} />
                    <text x={130} y={66} textAnchor="middle" fontFamily={FONT.serif} fontSize={44} fill="#F3ECDD" opacity={p(t, W.keep[0], W.keep[0] + 0.5) * (1 - fit)}>✓</text>
                    {/* espiga: antes torta e larga demais; depois do redesenho, na medida */}
                    {fit > 0 || t > W.redraw[1] ? (
                      <rect x={-118} y={18} width={120} height={64} fill="#B88A5E" stroke="#7E5C3C" strokeWidth={3} />
                    ) : (
                      <path d="M 0 6 L -130 -6 L -136 96 L 0 94 Z" fill="#8C6A46" stroke="#6A4C30" strokeWidth={3} />
                    )}
                  </g>
                </g>
              );
            })()}
            {/* martelo de madeira nas batidas finais */}
            <g transform={`translate(1500 420) rotate(${-30 + tap * 30} 120 0)`} opacity={p(t, W.taps[0] - 0.8, W.taps[0] - 0.4)}>
              <rect x={100} y={-10} width={240} height={22} rx={8} fill="#7A5A3C" />
              <rect x={40} y={-60} width={80} height={120} rx={14} fill="#9A7650" />
            </g>
            {/* mão que empurra a peça */}
            {(() => {
              const k = Math.max(bump, p(t, W.fit - 1.2, W.fit - 0.9) * (1 - p(t, W.fit + 0.2, W.fit + 0.6)));
              if (k <= 0) return null;
              return <CloseHand x={1560 - bump * 70 - fit * 160} y={720} rot={-75} scale={0.9} open />;
            })()}
          </svg>
          <Dust seed="s4d" n={40} color="255,225,180" />
        </GCam>
      </Shot>
    </AbsoluteFill>
  );
};

// ===========================================================================
// V · UM DIA DE CADA VEZ (100–120)
// ===========================================================================
export const S5: React.FC = () => {
  const t = useT();
  const S = E.shots;
  const k = interpolate(t, [S.road[0], S.road[1] + 1], [0, 1], clamp);
  const sunY = interpolate(t, [100, 120], [720, 470], clamp);
  const w4 = along(t, 4);
  const reach = p(t, E.touchStone - 0.6, E.touchStone + 0.4);
  const flood = p(t, E.touchStone, E.fadeOut + 0.5);
  const breathK = interpolate(t, [E.breath - 0.1, E.breath + 0.5, E.breath + 2.2], [0, 1, 0], clamp);
  return (
    <AbsoluteFill>
      {/* ---- estrada de terra ao amanhecer: passos constantes */}
      <Shot a={S.road[0]} b={S.road[1]} fade={0.9}>
        <AbsoluteFill>
          <svg width={1920} height={1080} style={{position: 'absolute'}}>
            <defs>
              <linearGradient id="dawnSky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#3E4A6A" />
                <stop offset="0.5" stopColor="#C88E7E" />
                <stop offset="0.8" stopColor="#F2C48E" />
              </linearGradient>
              <radialGradient id="sunG">
                <stop offset="0" stopColor="rgba(255,240,200,1)" />
                <stop offset="0.25" stopColor="rgba(255,210,150,0.6)" />
                <stop offset="1" stopColor="rgba(255,180,120,0)" />
              </radialGradient>
            </defs>
            <rect width={1920} height={1080} fill="url(#dawnSky)" />
            <circle cx={1360} cy={sunY} r={420} fill="url(#sunG)" />
            <circle cx={1360} cy={sunY} r={60} fill="#FFF2D2" />
            <g transform={`translate(${-k * 80} 0)`}>
              <path d={ridge('d1', 680, 180, 100, 2100)} fill="#7A6A80" opacity={0.75} />
            </g>
            <g transform={`translate(${-k * 260} 0)`}>
              <path d={ridge('d2', 780, 110, 80, 2300)} fill="#5A4E5E" />
              {[200, 640, 1100, 1500, 1900].map((x, i) => (
                <Tree key={i} x={x} y={770} h={140 + (i % 2) * 40} seed={`dt${i}`} color="#3E3846" trunk="#2E2830" />
              ))}
            </g>
            {/* estrada */}
            <rect x={0} y={880} width={1920} height={200} fill="#6A5446" />
            <rect x={0} y={880} width={1920} height={24} fill="#7E6656" />
            <g transform={`translate(${-(k * 2600) % 300} 0)`}>
              {Array.from({length: 10}).map((_, i) => (
                <g key={i}>
                  <ellipse cx={i * 300 + 80} cy={960} rx={30} ry={6} fill="#5A463A" />
                  <ellipse cx={i * 300 + 220} cy={1010} rx={18} ry={4} fill="#5A463A" />
                </g>
              ))}
            </g>
            {/* cerca em primeiro plano, passando mais rápido */}
            <g transform={`translate(${-(k * 4200) % 420} 0)`}>
              {Array.from({length: 7}).map((_, i) => (
                <g key={i}>
                  <rect x={i * 420} y={960} width={22} height={160} fill="#2E2420" />
                  <rect x={i * 420 - 10} y={990} width={440} height={14} fill="#3A2E26" />
                </g>
              ))}
            </g>
            <Hero x={900} y={920} scale={0.72} pose="walk" walkFrom={E.walks[3].from} walkPeriod={E.walks[3].period} rim="rgba(255,210,160,0.95)" rimSide={1} wind={0.5} />
          </svg>
          <Rays x={1360} y={sunY} strength={0.35} angle={200} />
          <Dust seed="s5a" n={30} color="255,230,190" />
        </AbsoluteFill>
      </Shot>

      {/* ---- mirante: a mão na pedra, respiração funda, o vale se ilumina */}
      <Shot a={S.overlook[0]} b={S.overlook[1]} fade={0.9}>
        <GCam a={S.overlook[0]} b={120} s0={1.0} s1={1.1} ox="60% 60%">
          <svg width={1920} height={1080} style={{position: 'absolute'}}>
            <defs>
              <linearGradient id="ovSky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#56688A" />
                <stop offset="0.5" stopColor="#E2A88A" />
                <stop offset="0.75" stopColor="#FFD9A0" />
              </linearGradient>
              <radialGradient id="sunG2">
                <stop offset="0" stopColor="rgba(255,240,200,1)" />
                <stop offset="0.25" stopColor="rgba(255,210,150,0.6)" />
                <stop offset="1" stopColor="rgba(255,180,120,0)" />
              </radialGradient>
            </defs>
            <rect width={1920} height={1080} fill="url(#ovSky)" />
            <circle cx={1400} cy={sunY} r={480} fill="url(#sunG2)" />
            <circle cx={1400} cy={sunY} r={66} fill="#FFF4DA" />
            <path d={ridge('o1', 620, 140, 110)} fill="#9A88A0" opacity={0.7} />
            <path d={ridge('o2', 720, 90, 90)} fill="#7E6E84" opacity={0.85} />
            {/* vale com rio e vila ao longe */}
            <path d="M -20 1100 L -20 780 Q 900 720 1940 770 L 1940 1100 Z" fill="#6A6070" />
            <path d="M 300 1100 Q 700 900 1000 820 T 1700 760" stroke={`rgba(255,226,180,${0.4 + flood * 0.5})`} strokeWidth={14} fill="none" />
            {[0, 1, 2, 3, 4].map((i) => (
              <g key={i} transform={`translate(${1150 + i * 30} ${800 - (i % 2) * 6})`}>
                <rect x={-10} y={-14} width={20} height={14} fill="#4E4450" />
                <path d="M -13 -14 L 0 -24 L 13 -14 Z" fill="#3E3640" />
              </g>
            ))}
            {/* chão do mirante e mureta de pedra */}
            <path d="M -20 1100 L -20 920 Q 600 880 1200 900 L 1940 910 L 1940 1100 Z" fill="#3A3434" />
            <g transform="translate(1100 920)">
              {Array.from({length: 14}).map((_, i) => (
                <rect key={i} x={(i % 7) * 120 + (Math.floor(i / 7) % 2) * 60} y={-60 + Math.floor(i / 7) * 32} width={114} height={30} rx={6} fill={i % 2 ? '#6E665E' : '#7A7268'} />
              ))}
            </g>
            <Hero
              x={700 + w4 * 300}
              y={930}
              scale={0.85}
              pose={t < E.walks[4].to ? 'walk' : reach > 0 ? 'reach' : 'stand'}
              reach={reach * 0.55}
              breath={breathK}
              walkFrom={E.walks[4].from}
              walkPeriod={E.walks[4].period}
              rim="rgba(255,215,160,1)"
              rimSide={1}
              wind={0.45}
            />
            {/* vapor da respiração no ar frio */}
            {breathK > 0 && (
              <g transform={`translate(${1000 + 40 * 0.85 + breathK * 30} ${930 - 500 * 0.85})`} opacity={breathK * 0.7}>
                <ellipse cx={0} cy={0} rx={20 + breathK * 40} ry={10 + breathK * 14} fill="rgba(255,250,240,0.45)" style={{filter: 'blur(8px)'}} />
              </g>
            )}
          </svg>
          <Fog y={800} color="255,230,210" opacity={0.25 + flood * 0.15} speed={0.4} seed="of" />
          <Rays x={1400} y={sunY} strength={0.25 + flood * 0.4} angle={200} />
          <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(255,210,150,${flood * 0.18}) 0%, rgba(255,190,120,${flood * 0.3}) 100%)`, mixBlendMode: 'screen'}} />
          <Dust seed="s5b" n={40} color="255,235,200" />
        </GCam>
      </Shot>
    </AbsoluteFill>
  );
};
