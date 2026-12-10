import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Girl, Expression, Pose} from './Girl';

/** Folha de personagem (referência de aparência e poses). */
export const CharacterSheet: React.FC = () => {
  const items: [Pose, Expression][] = [
    ['stand', 'neutral'],
    ['stand', 'smile'],
    ['walk', 'focus'],
    ['cheer', 'happy'],
    ['desk', 'worried'],
    ['hug', 'sad'],
    ['back', 'neutral'],
    ['stand', 'closed'],
  ];
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#F3E7DA,#E6D3C4)'}}>
      <svg width={1920} height={1080}>
        {items.map(([p, e], i) => (
          <g key={i}>
            <Girl x={150 + i * 232} y={p === 'hug' ? 700 : 760} scale={0.95} pose={p} expression={e} seed={`s${i}`} />
            {p === 'desk' && <rect x={150 + i * 232 - 110} y={540} width={220} height={240} fill="#8A6A52" />}
            <text x={150 + i * 232} y={840} textAnchor="middle" fontFamily="Inter" fontSize={22} fill="#4A3F38">
              {p} · {e}
            </text>
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};
