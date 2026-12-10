import React from 'react';
import {random, useCurrentFrame} from 'remotion';

/**
 * A PROTAGONISTA — sempre a mesma aparência:
 * 15 anos, cabelo escuro na altura dos ombros com franja, moletom lilás,
 * calça jeans, tênis claro e mochila mostarda.
 * Origem (0,0) = entre os pés (ou o assento, na pose "abraçando os joelhos").
 */
export const LOOK = {
  skin: '#E2B796',
  skinShade: '#CF9F7E',
  hair: '#2A1E1B',
  hairHi: '#3E2C27',
  hoodie: '#B9A6D6',
  hoodieShade: '#A390C6',
  jeans: '#4D6B8F',
  jeansShade: '#405A7A',
  shoe: '#F2EEE8',
  bag: '#D9A441',
  bagShade: '#B98632',
  blush: '#E8A3A0',
  ink: '#2A1E1B',
};

export type Expression = 'neutral' | 'smile' | 'happy' | 'worried' | 'sad' | 'closed' | 'focus' | 'surprised';
export type Pose = 'stand' | 'walk' | 'desk' | 'cheer' | 'back' | 'backWalk' | 'hug';

type Props = {
  x: number;
  y: number;
  scale?: number;
  pose?: Pose;
  expression?: Expression;
  gaze?: number; // -1..1 olhar para os lados
  wind?: number; // vento no cabelo 0..1
  walkSpeed?: number;
  headTilt?: number;
  flip?: boolean;
  breathe?: number; // amplitude da respiração (ansiedade = mais rápida)
  seed?: string;
};

const Arm: React.FC<{a1: number; a2: number; color?: string}> = ({a1, a2, color = LOOK.hoodie}) => (
  <g transform={`rotate(${a1})`}>
    <rect x={-12} y={-4} width={24} height={66} rx={12} fill={color} />
    <g transform={`translate(0 58) rotate(${a2})`}>
      <rect x={-11} y={-6} width={22} height={60} rx={11} fill={color} />
      <rect x={-11} y={42} width={22} height={10} rx={4} fill={LOOK.hoodieShade} />
      <circle cx={0} cy={60} r={11} fill={LOOK.skin} />
    </g>
  </g>
);

const Face: React.FC<{expression: Expression; gaze: number; blink: number}> = ({expression, gaze, blink}) => {
  const ex = gaze * 5;
  const eyeY = -386;
  const closedEyes = expression === 'closed' || expression === 'happy';
  const browTilt = expression === 'worried' || expression === 'sad' ? 1 : expression === 'focus' ? -0.6 : 0;
  const browY = expression === 'surprised' ? -412 : -405;
  let mouth: React.ReactNode;
  switch (expression) {
    case 'happy':
      mouth = <path d="M -15 -366 Q 0 -348 15 -366 Q 0 -360 -15 -366 Z" fill="#8E3B3B" stroke="#8E3B3B" strokeWidth={2} strokeLinejoin="round" />;
      break;
    case 'smile':
      mouth = <path d="M -13 -366 Q 0 -355 13 -366" stroke={LOOK.ink} strokeWidth={3.2} fill="none" strokeLinecap="round" />;
      break;
    case 'worried':
      mouth = <path d="M -9 -360 Q -3 -365 2 -361 Q 6 -358 10 -362" stroke={LOOK.ink} strokeWidth={3} fill="none" strokeLinecap="round" />;
      break;
    case 'sad':
      mouth = <path d="M -10 -358 Q 0 -366 10 -358" stroke={LOOK.ink} strokeWidth={3} fill="none" strokeLinecap="round" />;
      break;
    case 'surprised':
      mouth = <ellipse cx={0} cy={-362} rx={6} ry={7} fill="#8E3B3B" />;
      break;
    case 'focus':
      mouth = <path d="M -8 -362 L 8 -362" stroke={LOOK.ink} strokeWidth={3} strokeLinecap="round" />;
      break;
    case 'closed':
      mouth = <path d="M -9 -364 Q 0 -358 9 -364" stroke={LOOK.ink} strokeWidth={3} fill="none" strokeLinecap="round" />;
      break;
    default:
      mouth = <path d="M -10 -364 Q 0 -359 10 -364" stroke={LOOK.ink} strokeWidth={3} fill="none" strokeLinecap="round" />;
  }
  return (
    <g>
      {/* bochechas */}
      <circle cx={-29} cy={-370} r={8} fill={LOOK.blush} opacity={expression === 'sad' ? 0.25 : 0.45} />
      <circle cx={29} cy={-370} r={8} fill={LOOK.blush} opacity={expression === 'sad' ? 0.25 : 0.45} />
      {/* olhos */}
      {closedEyes ? (
        <>
          <path d={expression === 'happy' ? `M -24 ${eyeY + 2} Q -18 ${eyeY - 6} -12 ${eyeY + 2}` : `M -24 ${eyeY} Q -18 ${eyeY + 5} -12 ${eyeY}`} stroke={LOOK.ink} strokeWidth={3.2} fill="none" strokeLinecap="round" />
          <path d={expression === 'happy' ? `M 12 ${eyeY + 2} Q 18 ${eyeY - 6} 24 ${eyeY + 2}` : `M 12 ${eyeY} Q 18 ${eyeY + 5} 24 ${eyeY}`} stroke={LOOK.ink} strokeWidth={3.2} fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <ellipse cx={-18 + ex} cy={eyeY + (expression === 'sad' ? 2 : 0)} rx={5.2} ry={6.8 * blink * (expression === 'sad' ? 0.75 : 1)} fill={LOOK.ink} />
          <ellipse cx={18 + ex} cy={eyeY + (expression === 'sad' ? 2 : 0)} rx={5.2} ry={6.8 * blink * (expression === 'sad' ? 0.75 : 1)} fill={LOOK.ink} />
          {blink > 0.6 && (
            <>
              <circle cx={-16 + ex} cy={eyeY - 2.5} r={1.6} fill="#FFF" />
              <circle cx={20 + ex} cy={eyeY - 2.5} r={1.6} fill="#FFF" />
            </>
          )}
        </>
      )}
      {/* sobrancelhas */}
      <path d={`M -27 ${browY + browTilt * 3} L -11 ${browY - browTilt * 3}`} stroke={LOOK.hair} strokeWidth={3.4} strokeLinecap="round" />
      <path d={`M 11 ${browY - browTilt * 3} L 27 ${browY + browTilt * 3}`} stroke={LOOK.hair} strokeWidth={3.4} strokeLinecap="round" />
      {/* nariz */}
      <path d="M 0 -380 Q 3 -374 -1 -372" stroke={LOOK.skinShade} strokeWidth={2.4} fill="none" strokeLinecap="round" />
      {mouth}
    </g>
  );
};

const HairBack: React.FC<{sway: number}> = ({sway}) => (
  <g transform={`rotate(${sway} 0 -410)`}>
    <path
      d="M -58 -410 C -66 -360, -66 -330, -62 -306 Q -40 -298, -20 -306 L 20 -306 Q 40 -298, 62 -306 C 66 -330, 66 -360, 58 -410 Z"
      fill={LOOK.hair}
    />
  </g>
);

const HairFront: React.FC<{sway: number}> = ({sway}) => (
  <g>
    {/* topo + franja */}
    <path
      d="M -55 -392 C -60 -440, -30 -458, 0 -458 C 32 -458, 60 -440, 55 -392 C 48 -404, 38 -414, 26 -410 C 18 -420, 6 -412, -2 -416 C -12 -408, -26 -418, -34 -408 C -42 -410, -50 -402, -55 -392 Z"
      fill={LOOK.hair}
    />
    <path d="M -30 -448 C -10 -456, 14 -456, 30 -446" stroke={LOOK.hairHi} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.8} />
    {/* mechas laterais emoldurando o rosto */}
    <g transform={`rotate(${sway * 0.6} -50 -400)`}>
      <path d="M -56 -400 C -60 -370, -56 -340, -50 -318 L -40 -322 C -46 -350, -46 -378, -44 -398 Z" fill={LOOK.hair} />
    </g>
    <g transform={`rotate(${sway * 0.6} 50 -400)`}>
      <path d="M 56 -400 C 60 -370, 56 -340, 50 -318 L 40 -322 C 46 -350, 46 -378, 44 -398 Z" fill={LOOK.hair} />
    </g>
  </g>
);

const Head: React.FC<{expression: Expression; gaze: number; blink: number; sway: number; tilt: number}> = ({expression, gaze, blink, sway, tilt}) => (
  <g transform={`rotate(${tilt} 0 -350)`}>
    <HairBack sway={sway} />
    <rect x={-10} y={-352} width={20} height={30} fill={LOOK.skinShade} />
    <ellipse cx={-50} cy={-386} rx={7} ry={10} fill={LOOK.skin} />
    <ellipse cx={50} cy={-386} rx={7} ry={10} fill={LOOK.skin} />
    <ellipse cx={0} cy={-392} rx={50} ry={54} fill={LOOK.skin} />
    <Face expression={expression} gaze={gaze} blink={blink} />
    <HairFront sway={sway} />
  </g>
);

const Legs: React.FC<{swing: number; walking: boolean}> = ({swing, walking}) => {
  const a = walking ? swing * 20 : 0;
  const lift = (s: number) => (walking ? Math.max(0, s) * 8 : 0);
  return (
    <g>
      <g transform={`rotate(${a} -16 -195)`}>
        <rect x={-31} y={-198} width={28} height={186 - lift(-swing)} rx={12} fill={LOOK.jeans} />
        <ellipse cx={-18} cy={-8 - lift(-swing)} rx={21} ry={11} fill={LOOK.shoe} />
        <rect x={-38} y={-4 - lift(-swing)} width={40} height={6} rx={3} fill="#CFC8BE" />
      </g>
      <g transform={`rotate(${-a} 16 -195)`}>
        <rect x={3} y={-198} width={28} height={186 - lift(swing)} rx={12} fill={LOOK.jeansShade} />
        <ellipse cx={18} cy={-8 - lift(swing)} rx={21} ry={11} fill={LOOK.shoe} />
        <rect x={-2} y={-4 - lift(swing)} width={40} height={6} rx={3} fill="#CFC8BE" />
      </g>
    </g>
  );
};

const Torso: React.FC<{back?: boolean}> = ({back}) => (
  <g>
    {/* capuz atrás do pescoço */}
    <ellipse cx={0} cy={-326} rx={40} ry={14} fill={LOOK.hoodieShade} />
    <path d="M -44 -326 Q -48 -260, -42 -196 L 42 -196 Q 48 -260, 44 -326 Q 0 -340, -44 -326 Z" fill={LOOK.hoodie} />
    <rect x={-43} y={-206} width={86} height={16} rx={7} fill={LOOK.hoodieShade} />
    {!back && (
      <>
        <path d="M -26 -250 Q 0 -262 26 -250 L 30 -214 L -30 -214 Z" fill={LOOK.hoodieShade} opacity={0.7} />
        <line x1={-8} y1={-322} x2={-9} y2={-290} stroke="#F3EEF8" strokeWidth={3} strokeLinecap="round" />
        <line x1={8} y1={-322} x2={9} y2={-292} stroke="#F3EEF8" strokeWidth={3} strokeLinecap="round" />
        {/* alças da mochila */}
        <path d="M -30 -330 Q -36 -290 -34 -236" stroke={LOOK.bag} strokeWidth={11} fill="none" strokeLinecap="round" />
        <path d="M 30 -330 Q 36 -290 34 -236" stroke={LOOK.bag} strokeWidth={11} fill="none" strokeLinecap="round" />
      </>
    )}
  </g>
);

export const Girl: React.FC<Props> = ({
  x,
  y,
  scale = 1,
  pose = 'stand',
  expression = 'neutral',
  gaze = 0,
  wind = 0,
  walkSpeed = 1,
  headTilt = 0,
  flip = false,
  breathe = 1,
  seed = 'g',
}) => {
  const frame = useCurrentFrame();
  // piscar (a cada ~3–4 s)
  const period = 100 + Math.floor(random(seed) * 20);
  const ph = (frame + Math.floor(random(seed + 'o') * 60)) % period;
  const blink = ph < 3 ? [0.15, 0.05, 0.4][ph] : 1;
  const sway = Math.sin(frame / 38) * (1.2 + wind * 4) + wind * 3;
  const br = Math.sin((frame / 30) * Math.PI * 2 * 0.25 * breathe) * 1.6;
  const walking = pose === 'walk' || pose === 'backWalk';
  const swing = Math.sin((frame / 30) * Math.PI * 2 * 0.85 * walkSpeed);
  const bob = walking ? Math.abs(Math.cos((frame / 30) * Math.PI * 2 * 0.85 * walkSpeed)) * 5 : 0;

  const tr = `translate(${x} ${y - bob}) scale(${flip ? -scale : scale} ${scale})`;

  if (pose === 'hug') {
    // sentada, abraçando os joelhos (cena da ansiedade)
    return (
      <g transform={tr}>
        <g transform="translate(0 196)">
          <g transform={`translate(0 ${br * 0.6})`}>
            <rect x={-48} y={-330} width={96} height={140} rx={18} fill={LOOK.bagShade} opacity={0} />
            <path d="M -44 -320 Q -48 -260, -42 -196 L 42 -196 Q 48 -260, 44 -320 Q 0 -334, -44 -320 Z" fill={LOOK.hoodie} />
            <g transform="translate(0 40)">
              <Head expression={expression} gaze={gaze} blink={blink} sway={sway} tilt={headTilt || 6} />
            </g>
          </g>
          {/* joelhos dobrados à frente do corpo */}
          <rect x={-42} y={-306} width={38} height={110} rx={19} fill={LOOK.jeans} />
          <rect x={4} y={-306} width={38} height={110} rx={19} fill={LOOK.jeansShade} />
          <ellipse cx={-24} cy={-200} rx={25} ry={12} fill={LOOK.shoe} />
          <ellipse cx={24} cy={-200} rx={25} ry={12} fill={LOOK.shoe} />
          {/* braços envolvendo os joelhos */}
          <rect x={-64} y={-276} width={128} height={28} rx={14} fill={LOOK.hoodie} />
          <rect x={-62} y={-272} width={18} height={22} rx={8} fill={LOOK.hoodieShade} />
          <rect x={44} y={-272} width={18} height={22} rx={8} fill={LOOK.hoodieShade} />
          <circle cx={-7} cy={-262} r={12} fill={LOOK.skin} />
          <circle cx={9} cy={-264} r={12} fill={LOOK.skin} />
        </g>
      </g>
    );
  }

  if (pose === 'back' || pose === 'backWalk') {
    return (
      <g transform={tr}>
        <Legs swing={swing} walking={walking} />
        <g transform={`translate(0 ${br * 0.3})`}>
          <g transform="translate(-44 -322)">
            <Arm a1={8 + (walking ? swing * 14 : 0)} a2={-4} />
          </g>
          <g transform="translate(44 -322) scale(-1 1)">
            <Arm a1={8 - (walking ? swing * 14 : 0)} a2={-4} />
          </g>
          <Torso back />
          {/* mochila */}
          <rect x={-46} y={-322} width={92} height={124} rx={22} fill={LOOK.bag} />
          <rect x={-34} y={-262} width={68} height={50} rx={14} fill={LOOK.bagShade} />
          <line x1={-26} y1={-262} x2={26} y2={-262} stroke="#8C6424" strokeWidth={3} />
          <rect x={-10} y={-334} width={20} height={16} rx={6} fill={LOOK.bagShade} />
          {/* cabeça de costas: só cabelo */}
          <g transform={`rotate(${headTilt} 0 -350)`}>
            <rect x={-10} y={-352} width={20} height={30} fill={LOOK.skinShade} />
            <ellipse cx={-50} cy={-386} rx={7} ry={10} fill={LOOK.skin} />
            <ellipse cx={50} cy={-386} rx={7} ry={10} fill={LOOK.skin} />
            <g transform={`rotate(${sway} 0 -410)`}>
              <path d="M -58 -400 C -62 -444, -30 -460, 0 -460 C 30 -460, 62 -444, 58 -400 C 64 -360, 64 -330, 60 -306 Q 30 -296, 0 -302 Q -30 -296, -60 -306 C -64 -330, -64 -360, -58 -400 Z" fill={LOOK.hair} />
              <path d="M -24 -450 C -6 -456, 10 -456, 24 -450" stroke={LOOK.hairHi} strokeWidth={4} fill="none" strokeLinecap="round" />
            </g>
          </g>
        </g>
      </g>
    );
  }

  // frente (stand / walk / desk / cheer)
  let left: [number, number] = [8, -6];
  let right: [number, number] = [8, -6];
  if (pose === 'walk') {
    left = [6 + swing * 16, -10];
    right = [6 - swing * 16, -10];
  } else if (pose === 'desk') {
    left = [26, -112];
    right = [26, -112];
  } else if (pose === 'cheer') {
    const w = Math.sin(frame / 5) * 8;
    left = [158 + w, 12];
    right = [158 + w, 12];
  } else {
    left = [8 + Math.sin(frame / 50) * 1.5, -6];
    right = [8 - Math.sin(frame / 50) * 1.5, -6];
  }
  return (
    <g transform={tr}>
      {/* mochila atrás */}
      {pose !== 'desk' && <rect x={-50} y={-326} width={100} height={128} rx={22} fill={LOOK.bagShade} />}
      {pose !== 'desk' && <Legs swing={swing} walking={walking} />}
      <g transform={`translate(0 ${br * 0.4})`}>
        <Torso />
        <g transform="translate(-44 -322)">
          <Arm a1={left[0]} a2={left[1]} />
        </g>
        <g transform="translate(44 -322) scale(-1 1)">
          <Arm a1={right[0]} a2={right[1]} />
        </g>
        <Head expression={expression} gaze={gaze} blink={blink} sway={sway} tilt={headTilt} />
      </g>
    </g>
  );
};
