import React from 'react';
import {AbsoluteFill, Html5Audio, interpolate, Sequence, staticFile} from 'remotion';
import {CineOverlay, FONT, useT} from './cine';
import {C1, C2, C3, C4, TitleScene} from './scenesA';
import {C5, C6, C7, C8} from './scenesB';
import {BLOCKS, CUES, FPS, makeAt, Scene, scene, SCENES} from './timeline';

const FADE = 0.8;
const COMP: Record<string, React.FC<{sc: Scene}>> = {
  titulo: TitleScene,
  'c1-inicio': C1,
  'c2-escola': C2,
  'c3-emprego': C3,
  'c4-ansiedade': C4,
  'c5-imprevistos': C5,
  'c6-coragem': C6,
  'c7-decisoes': C7,
  'c8-final': C8,
};

const f = (s: number) => Math.round(s * FPS);

/** cena com fusão de entrada (a anterior continua por baixo durante FADE) */
const SceneSeq: React.FC<{sc: Scene; first: boolean; last: boolean}> = ({sc, first, last}) => {
  const C = COMP[sc.id];
  const dur = sc.to - sc.from + (last ? 0 : FADE);
  return (
    <Sequence from={f(sc.from)} durationInFrames={f(dur)} name={sc.id}>
      <FadeIn skip={first}>
        <C sc={sc} />
      </FadeIn>
    </Sequence>
  );
};
const FadeIn: React.FC<{skip: boolean; children: React.ReactNode}> = ({skip, children}) => {
  const t = useT();
  const o = skip ? 1 : interpolate(t, [0, FADE], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill>;
};

const Subtitles: React.FC = () => {
  const t = useT();
  const c = CUES.find((x) => t >= x.start && t <= x.end);
  if (!c) return null;
  const o = Math.min(interpolate(t, [c.start, c.start + 0.2], [0, 1]), interpolate(t, [c.end - 0.2, c.end], [1, 0]));
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 100, pointerEvents: 'none'}}>
      <div
        style={{
          maxWidth: 1500,
          textAlign: 'center',
          fontFamily: FONT.sans,
          fontWeight: 500,
          fontSize: 40,
          lineHeight: 1.3,
          color: '#FFFBF4',
          textShadow: '0 2px 4px rgba(0,0,0,0.85), 0 0 24px rgba(0,0,0,0.6)',
          textWrap: 'balance',
          opacity: o,
        }}
      >
        {c.text}
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- áudio
const speaking = (t: number) => BLOCKS.some((b) => t > b.start - 0.25 && t < b.end + 0.3);

const Loop: React.FC<{file: string; from: number; to: number; vol: number; fade?: number; len: number}> = ({file, from, to, vol, fade = 1.5, len}) => {
  const items = [];
  for (let s = from, i = 0; s < to; s += len - 0.05, i++) {
    const d = Math.min(len, to - s);
    items.push(
      <Sequence key={i} from={f(s)} durationInFrames={Math.max(1, f(d))}>
        <Html5Audio
          src={staticFile(`curta/audio/${file}`)}
          volume={(fr) => {
            const tt = s + fr / FPS;
            return vol * Math.min(1, (tt - from) / fade, (to - tt) / fade);
          }}
        />
      </Sequence>,
    );
  }
  return <>{items}</>;
};

const sfx = (at: number, file: string, volume: number, key: string) => (
  <Sequence key={key} from={Math.max(0, f(at))} durationInFrames={f(3)}>
    <Html5Audio src={staticFile(`audio/sfx/${file}.wav`)} volume={volume} />
  </Sequence>
);

const AudioTrack: React.FC = () => {
  const c3 = scene('c3-emprego');
  const c4 = scene('c4-ansiedade');
  const c5 = scene('c5-imprevistos');
  const c8 = scene('c8-final');
  const a4 = makeAt(c4);
  const beat0 = c4.from + a4('O coração') - 0.4;
  const beats: number[] = [];
  for (let i = 0; i < 6; i++) beats.push(beat0 + i * 0.62);
  const a5 = makeAt(c5);
  return (
    <>
      <Html5Audio
        src={staticFile('curta/audio/trilha_piano.wav')}
        volume={(fr) => {
          const t = fr / FPS;
          // abaixa a música enquanto ela fala (lookahead suave)
          let k = 1;
          for (let d = -0.4; d <= 0.4; d += 0.2) if (speaking(t + d)) k = Math.min(k, 0.42);
          return 0.95 * k;
        }}
      />
      {BLOCKS.map((b) => (
        <Sequence key={b.id} from={f(b.start)} name={`voz ${b.id}`}>
          <Html5Audio src={staticFile(`curta/narracao/${b.id}.mp3`)} volume={1} />
        </Sequence>
      ))}
      {/* ambiências */}
      <Loop file="cidade.wav" from={c3.from} to={c3.to + 0.5} vol={0.22} len={20} />
      <Loop file="passaros.wav" from={c3.from + 0.5} to={c3.from + 10} vol={0.18} len={10} />
      <Loop file="chuva.wav" from={c4.from} to={c5.from + a5('Alguns planos') + 1.5} vol={0.3} fade={2.5} len={25} />
      <Loop file="passaros.wav" from={c8.from} to={c8.to - 2} vol={0.2} fade={2.5} len={10} />
      <Loop file="cidade.wav" from={c8.from + 1} to={c8.to - 4} vol={0.08} fade={3} len={20} />
      {beats.map((b, i) => (
        <Sequence key={`b${i}`} from={f(b)} durationInFrames={f(1)}>
          <Html5Audio src={staticFile('curta/audio/batimento.wav')} volume={0.55 - i * 0.06} />
        </Sequence>
      ))}
      {SCENES.slice(1).map((s, i) => sfx(s.from - 0.15, 'swoosh_soft', 0.22, `sw${i}`))}
      {sfx(makeAt(scene('c3-emprego'))('primeiro emprego') + c3.from - 0.1, 'shimmer', 0.35, 'emp')}
      {sfx(c5.from + a5('última hora') - 0.2, 'page', 0.35, 'pg')}
      {sfx(c8.narration!.end + 0.4, 'shimmer', 0.4, 'fim')}
    </>
  );
};

export const Curta: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    {SCENES.map((sc, i) => (
      <SceneSeq key={sc.id} sc={sc} first={i === 0} last={i === SCENES.length - 1} />
    ))}
    <CineOverlay />
    <Subtitles />
    <AudioTrack />
  </AbsoluteFill>
);
