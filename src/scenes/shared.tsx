import React from 'react';
import {AbsoluteFill} from 'remotion';
import {phraseAt, SceneDef} from '../data/script';
import {C} from '../theme';

export type SceneProps = {scene: SceneDef};

/** devolve função que converte um trecho da fala em segundos LOCAIS da cena */
export const makeAt = (scene: SceneDef) => (phrase: string) => {
  if (!scene.narration) return 0;
  return phraseAt(scene.narration, phrase) - scene.from;
};

export const sceneSeconds = (scene: SceneDef) => scene.to - scene.from;

/** Mesa de estudos com luz de luminária */
export const Desk: React.FC<{tone?: 'warm' | 'cool'}> = ({tone = 'warm'}) => (
  <AbsoluteFill>
    <AbsoluteFill
      style={{
        background:
          tone === 'warm'
            ? 'linear-gradient(180deg, #6B4A33 0%, #5A3D2A 55%, #4A3122 100%)'
            : 'linear-gradient(180deg, #4C4A45 0%, #3E3B37 100%)',
      }}
    />
    {/* veios da madeira */}
    <svg width={1920} height={1080} style={{position: 'absolute', opacity: 0.18}}>
      {Array.from({length: 18}).map((_, i) => (
        <path
          key={i}
          d={`M -50 ${40 + i * 60} C 400 ${20 + i * 60 + (i % 3) * 18}, 1200 ${70 + i * 60 - (i % 4) * 14}, 1980 ${45 + i * 60}`}
          stroke="#2E1E14"
          strokeWidth={i % 3 === 0 ? 3 : 1.4}
          fill="none"
        />
      ))}
    </svg>
    {/* luz da luminária */}
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(ellipse 60% 70% at 55% 45%, rgba(255,214,150,0.38), rgba(255,190,120,0.05) 60%, rgba(0,0,0,0) 75%)',
      }}
    />
  </AbsoluteFill>
);

/** Fundo escuro com brilho suave */
export const DarkBg: React.FC<{glow?: string}> = ({glow = 'rgba(232,163,90,0.18)'}) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse 70% 65% at 50% 45%, ${glow}, rgba(0,0,0,0) 70%), ${C.night}`,
    }}
  />
);
