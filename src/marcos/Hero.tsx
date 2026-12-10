import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';

/**
 * Marcos — jovem que acabou de deixar a guarda.
 * Sempre a mesma aparência: cabelo castanho-escuro curto, barba rala,
 * túnica marrom, capa verde-musgo, cinto de couro, botas gastas.
 * Desenho de perfil (olhando para a direita); origem nos pés; altura ≈ 560 px em scale 1.
 */
export const HERO = {
  skin: '#B98568',
  skinShade: '#8E5F48',
  hair: '#2B1D16',
  tunic: '#5A4130',
  tunicShade: '#3F2C20',
  cloak: '#2E3B30',
  cloakShade: '#1F2921',
  trousers: '#3A332D',
  boots: '#2B2019',
  belt: '#1E1611',
  buckle: '#B59A5E',
};

export type HeroPose = 'stand' | 'walk' | 'kneel' | 'work' | 'reach' | 'look';

type Props = {
  x: number;
  y: number;
  scale?: number;
  pose?: HeroPose;
  flip?: boolean;
  /** cor da luz de recorte (rgba) e de que lado vem: 1 = direita, -1 = esquerda */
  rim?: string;
  rimSide?: 1 | -1;
  /** escurece o personagem (0 = cor cheia, 1 = silhueta) */
  shade?: number;
  wind?: number;
  walkPeriod?: number;
  /** segundos em que a caminhada começou (para os passos baterem com o som) */
  walkFrom?: number;
  breath?: number;
  reach?: number;
};

const Limb: React.FC<{len: number; w0: number; w1: number; fill: string}> = ({len, w0, w1, fill}) => (
  <path d={`M ${-w0 / 2} 0 L ${w0 / 2} 0 L ${w1 / 2} ${len} L ${-w1 / 2} ${len} Z`} fill={fill} strokeLinejoin="round" />
);

export const Hero: React.FC<Props> = ({
  x,
  y,
  scale = 1,
  pose = 'stand',
  flip = false,
  rim = 'rgba(255,200,140,0.9)',
  rimSide = 1,
  shade = 0,
  wind = 0.3,
  walkPeriod = 1.1,
  walkFrom = 0,
  breath = 0,
  reach = 1,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const C = HERO;

  // ciclo de caminhada
  const ph = pose === 'walk' ? ((t - walkFrom) / walkPeriod) * Math.PI * 2 : 0;
  const swing = pose === 'walk' ? 24 : 0;
  const thighA = Math.sin(ph) * swing;
  const thighB = -Math.sin(ph) * swing;
  const kneeA = pose === 'walk' ? Math.max(0, -Math.cos(ph)) * 38 : 0;
  const kneeB = pose === 'walk' ? Math.max(0, Math.cos(ph)) * 38 : 0;
  const bob = pose === 'walk' ? Math.abs(Math.cos(ph)) * -6 : 0;
  const br = Math.sin(t * 1.4) * (2 + breath * 5);

  // braços
  let armA = -thighA * 0.8;
  let armB = -thighB * 0.8;
  let foreA = 12;
  let foreB = 12;
  if (pose === 'work') {
    armA = -55 + Math.sin(t * 3) * 4;
    foreA = -70;
    armB = -45 + Math.sin(t * 3 + 1) * 4;
    foreB = -75;
  }
  if (pose === 'reach') {
    armA = -10 - 60 * reach;
    foreA = 10 - 10 * reach;
    armB = 6;
    foreB = 10;
  }
  if (pose === 'look') {
    armA = -35;
    foreA = -105;
    armB = 4;
    foreB = 8;
  }
  if (pose === 'kneel') {
    armA = -40;
    foreA = -10;
    armB = 10;
    foreB = 20;
  }
  const cloakWave = Math.sin(t * 2.3) * 6 * wind + wind * 22 + (pose === 'walk' ? 10 : 0);

  const kneelY = pose === 'kneel' ? 120 : 0;

  const leg = (thigh: number, knee: number, back: boolean) => (
    <g transform={`translate(0 -270) rotate(${thigh})`}>
      <Limb len={140} w0={46} w1={36} fill={back ? C.tunicShade : C.trousers} />
      <g transform={`translate(0 136) rotate(${knee})`}>
        <Limb len={134} w0={34} w1={30} fill={back ? '#2A241F' : C.trousers} />
        <g transform="translate(0 100)">
          <Limb len={36} w0={34} w1={34} fill={C.boots} />
          <path d="M -17 30 L 34 30 Q 42 32 40 40 L -17 40 Z" fill={C.boots} />
        </g>
      </g>
    </g>
  );

  const kneelLegs = (
    <>
      {/* perna de trás: joelho no chão */}
      <g transform="translate(0 -150)">
        <path d="M -20 0 L 22 0 L 30 70 L -60 120 L -70 100 L -10 60 Z" fill="#2A241F" />
        <path d="M -70 100 L -60 120 L -140 120 L -138 98 Z" fill={C.boots} />
      </g>
      {/* perna da frente: pé no chão */}
      <g transform="translate(0 -150)">
        <path d="M -22 0 L 24 0 L 110 30 L 104 58 L 10 40 Z" fill={C.trousers} />
        <path d="M 86 36 L 116 36 L 112 150 L 84 150 Z" fill={C.trousers} />
        <path d="M 80 118 L 118 118 L 118 150 L 150 150 Q 158 152 156 160 L 80 160 Z" fill={C.boots} transform="translate(0 -10)" />
      </g>
    </>
  );

  const arm = (a: number, f: number, back: boolean) => (
    <g transform={`translate(4 -432) rotate(${a})`}>
      <Limb len={128} w0={34} w1={28} fill={back ? C.tunicShade : C.tunic} />
      <g transform={`translate(0 124) rotate(${f})`}>
        <Limb len={112} w0={28} w1={22} fill={back ? C.tunicShade : C.tunic} />
        <rect x={-12} y={84} width={24} height={18} rx={4} fill="#3A2A1E" />
        <ellipse cx={0} cy={118} rx={13} ry={17} fill={back ? C.skinShade : C.skin} />
      </g>
    </g>
  );

  const rimShadow = `drop-shadow(${rimSide * 3}px 0 1px ${rim}) drop-shadow(0 0 10px ${rim.replace(/[\d.]+\)$/, '0.25)')})`;
  return (
    <g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * scale} ${scale})`}>
      <ellipse cx={0} cy={2} rx={110} ry={14} fill="rgba(0,0,0,0.35)" />
      <g style={{filter: rimShadow}} transform={`translate(0 ${bob + kneelY})`}>
        {/* capa (atrás) */}
        <path
          d={`M -6 -444 Q -60 -350 ${-70 - cloakWave} ${-120 + kneelY * -0.4} L ${-20 - cloakWave * 0.6} ${-110 + kneelY * -0.4} Q -10 -300 28 -440 Z`}
          fill={C.cloakShade}
        />
        {pose === 'kneel' ? null : leg(thighB, kneeB, true)}
        {arm(armB, foreB, true)}
        {pose === 'kneel' ? kneelLegs : leg(thighA, kneeA, false)}
        {/* tronco + túnica */}
        <path d={`M -34 -446 Q 0 ${-458 - br} 40 -444 L 46 -300 L 54 -205 L -46 -205 L -38 -300 Z`} fill={C.tunic} />
        <path d="M -38 -300 L -46 -205 L -10 -205 L -14 -300 Z" fill={C.tunicShade} opacity={0.7} />
        {/* gibão sem brasão (o ex-uniforme) */}
        <path d="M -30 -440 L 36 -440 L 40 -320 L -32 -320 Z" fill="#4A3628" opacity={0.85} />
        <rect x={-42} y={-286} width={92} height={18} fill={C.belt} />
        <rect x={20} y={-288} width={18} height={22} rx={3} fill="none" stroke={C.buckle} strokeWidth={4} />
        {/* bolsa de couro */}
        <rect x={-44} y={-270} width={34} height={44} rx={6} fill="#4A3424" />
        {/* capa sobre o ombro */}
        <path d={`M -36 -452 Q 4 -470 44 -450 L 34 -400 Q 0 -410 -40 -398 Z`} fill={C.cloak} />
        {arm(armA, foreA, false)}
        {/* pescoço e cabeça */}
        <rect x={-10} y={-474} width={26} height={30} fill={C.skinShade} />
        <g transform={`translate(4 -510) rotate(${pose === 'kneel' ? 14 : pose === 'look' ? -4 : 0})`}>
          <ellipse cx={0} cy={0} rx={33} ry={40} fill={C.skin} />
          {/* nariz e queixo (perfil) */}
          <path d="M 30 -6 L 42 14 L 30 18 Z" fill={C.skin} />
          {/* barba rala */}
          <path d="M -8 16 Q 8 44 34 26 L 30 18 Q 16 28 0 14 Z" fill={C.hair} opacity={0.75} />
          {/* olho */}
          <ellipse cx={20} cy={-4} rx={3.5} ry={pose === 'kneel' ? 1 : 3.5} fill="#1A120E" />
          <path d="M 12 -14 L 28 -14" stroke={C.hair} strokeWidth={4} strokeLinecap="round" />
          {/* orelha */}
          <ellipse cx={-6} cy={2} rx={7} ry={11} fill={C.skinShade} />
          {/* cabelo curto */}
          <path d="M -34 -2 Q -40 -46 2 -44 Q 34 -44 36 -14 Q 20 -26 0 -22 Q -12 -14 -14 8 Q -26 14 -34 -2 Z" fill={C.hair} />
        </g>
      </g>
      {shade > 0 && (
        <g opacity={shade} style={{mixBlendMode: 'multiply'}}>
          <rect x={-160} y={-600} width={320} height={620} fill="rgba(20,16,20,0.6)" />
        </g>
      )}
    </g>
  );
};

/** mão e antebraço em close (vindo de baixo/direita) */
export const CloseHand: React.FC<{x: number; y: number; rot?: number; scale?: number; holding?: 'charcoal' | 'none'; open?: boolean}> = ({
  x,
  y,
  rot = 0,
  scale = 1,
  holding = 'none',
  open = false,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale}) translate(0 ${holding === 'charcoal' ? 128 : 0})`} style={{filter: 'drop-shadow(0 18px 18px rgba(0,0,0,0.45))'}}>
    {/* manga */}
    <path d="M -50 60 L 50 60 L 60 420 L -60 420 Z" fill={HERO.tunic} />
    <path d="M -50 60 L 50 60 L 52 90 L -52 90 Z" fill="#3A2A1E" />
    {/* punho */}
    <path d="M -40 70 Q -46 0 -20 -30 L 26 -30 Q 48 0 40 70 Z" fill={HERO.skin} />
    {/* dedos */}
    {(open ? [-30, -12, 6, 24] : [-26, -10, 6, 22]).map((fx, i) => (
      <rect key={i} x={fx - 8} y={open ? -96 + Math.abs(i - 1.5) * 8 : -58} width={16} height={open ? 76 : 40} rx={8} fill={HERO.skin} />
    ))}
    <rect x={-52} y={open ? -46 : -24} width={18} height={56} rx={9} fill={HERO.skinShade} transform={open ? 'rotate(-30 -44 0)' : 'rotate(-20 -44 0)'} />
    {holding === 'charcoal' && <rect x={-6} y={-128} width={13} height={96} rx={3} fill="#1C1A1A" />}
  </g>
);
