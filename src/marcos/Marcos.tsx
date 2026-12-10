import React from 'react';
import {AbsoluteFill, Html5Audio, staticFile} from 'remotion';
import {CineOverlay, p, useT} from '../curta/cine';
import E from './events.json';
import {PartTitle} from './fx';
import {S1, S2} from './scenes1';
import {S3, S4, S5} from './scenes2';

export const MARCOS_FPS = 30;
export const MARCOS_FRAMES = E.duration * MARCOS_FPS;

const PARTS: [string, number, number][] = [
  ['I', 12.6, 17.6],
  ['II', 21.2, 25.4],
  ['III', 46.2, 51],
  ['IV', 76.2, 80.6],
  ['V', 101.4, 106],
];

/** gradação de cor + fade final para o preto */
const Grade: React.FC = () => {
  const t = useT();
  const fade = p(t, E.fadeOut, E.duration - 0.2);
  const fadeIn = 1 - p(t, 0, 1.2);
  return (
    <>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(40,60,80,0.08), rgba(255,170,90,0.06))', mixBlendMode: 'soft-light', pointerEvents: 'none'}} />
      <AbsoluteFill style={{background: `rgba(0,0,0,${Math.max(fade, fadeIn)})`}} />
    </>
  );
};

export const Marcos: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {t < 21.5 && <S1 />}
      {t >= 19.5 && t < 46 && <S2 />}
      {t >= 44 && t < 76 && <S3 />}
      {t >= 74 && t < 101 && <S4 />}
      {t >= 99 && <S5 />}
      {PARTS.map(([n, a, b], i) => (
        <PartTitle key={n} n={n} title={E.scenes[i].title} at={a} out={b} />
      ))}
      <CineOverlay bars={1.7} grain={0.17} />
      <Grade />
      <Html5Audio src={staticFile('marcos/audio/marcos_mix.wav')} />
    </AbsoluteFill>
  );
};
