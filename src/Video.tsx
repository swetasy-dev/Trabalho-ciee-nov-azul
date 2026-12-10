import React from 'react';
import {AbsoluteFill, Html5Audio, interpolate, Sequence, staticFile, useVideoConfig} from 'remotion';
import {FilmLook, Graded, QuestionCard, SceneFade, TopBrand, UserMedia} from './components/common';
import {Subtitles} from './components/Subtitles';
import {FINAL_TITLE_AT, NARRATION, phraseAt, SCENES, SceneDef} from './data/script';
import {ChapterScene, ClosingScene, IntroScene, TitleScene} from './scenes/Bookends';
import {P1Q1, P1Q2, P1Q3, P1Q4} from './scenes/Part1';
import {P2Q1, P2Q2, P2Q3, P2Q4} from './scenes/Part2';
import {SceneProps} from './scenes/shared';
import {C, loadAllFonts} from './theme';

loadAllFonts();

export type VideoProps = {
  /** mostra as legendas queimadas no vídeo */
  showSubtitles: boolean;
  /** volume geral da trilha (0–1) */
  musicVolume: number;
  /** preenchido automaticamente: arquivos de narração encontrados em public/audio */
  narration: {mode: 'none' | 'single' | 'blocks'; file?: string; blocks?: Record<string, string>};
  /** preenchido automaticamente: fotos/vídeos encontrados em public/assets/cenas */
  media: Record<string, string>;
};

const ILLUSTRATIONS: Record<string, React.FC<SceneProps>> = {
  'p1-q1': P1Q1,
  'p1-q2': P1Q2,
  'p1-q3': P1Q3,
  'p1-q4': P1Q4,
  'p2-q1': P2Q1,
  'p2-q2': P2Q2,
  'p2-q3': P2Q3,
  'p2-q4': P2Q4,
};

/** cenas com fundo claro (cabeçalho em tinta escura) */
const LIGHT_SCENES = new Set(['p1-q4', 'p2-q1', 'p2-q2', 'p2-q4']);

const OVERLAP = 0.4; // s de crossfade entre cenas

const SceneRenderer: React.FC<{scene: SceneDef; media?: string}> = ({scene, media}) => {
  const seconds = scene.to - scene.from;
  if (scene.kind === 'title') return <TitleScene scene={scene} />;
  if (scene.kind === 'intro') return media ? <UserMedia src={media} seconds={seconds} /> : <IntroScene scene={scene} />;
  if (scene.kind === 'chapter') return <ChapterScene scene={scene} />;
  if (scene.kind === 'closing') return <ClosingScene scene={scene} />;
  const Ill = ILLUSTRATIONS[scene.id];
  const qStart = scene.narration ? scene.narration.start - scene.from : 2;
  const light = !media && LIGHT_SCENES.has(scene.id);
  return (
    <AbsoluteFill>
      {media ? <UserMedia src={media} seconds={seconds} /> : <Ill scene={scene} />}
      {/* faixa superior para leitura do cabeçalho */}
      <AbsoluteFill
        style={{
          background: light
            ? 'linear-gradient(180deg, rgba(250,243,230,0.85) 0%, rgba(250,243,230,0) 22%)'
            : 'linear-gradient(180deg, rgba(22,18,15,0.6) 0%, rgba(22,18,15,0) 24%)',
        }}
      />
      <TopBrand part={scene.part} dark={light} />
      <QuestionCard part={scene.part!} number={scene.number!} question={scene.question!} bigUntil={qStart - 0.25} dark={light} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// ÁUDIO
// ---------------------------------------------------------------------------
type Sfx = {at: number; file: string; volume?: number};

const sceneAt = (id: string) => SCENES.find((x) => x.id === id)!.from;

const buildSfx = (): Sfx[] => {
  const list: Sfx[] = [
    {at: 0.2, file: 'shimmer', volume: 0.35},
    {at: sceneAt('abertura') + 2.2, file: 'whoosh', volume: 0.6}, // jornal girando
    {at: sceneAt('capitulo-1') - 0.1, file: 'swoosh_soft', volume: 0.5},
    {at: sceneAt('capitulo-2') - 2.8, file: 'riser', volume: 0.55},
    {at: sceneAt('capitulo-2'), file: 'impact', volume: 0.6},
    {at: sceneAt('encerramento') + 0.2, file: 'swoosh_soft', volume: 0.4},
    {at: FINAL_TITLE_AT - 0.3, file: 'shimmer', volume: 0.55},
  ];
  for (const s of SCENES) {
    if (s.kind === 'question') {
      list.push({at: s.from + 0.02, file: 'whoosh', volume: 0.38});
      list.push({at: s.from + 0.35, file: 'pop', volume: 0.25});
    }
  }
  const byId = (id: string) => SCENES.find((x) => x.id === id)!;
  const pa = (id: string, phrase: string) => phraseAt(byId(id).narration!, phrase);
  // máquina de escrever: manchete da abertura e da pergunta 1
  const typing = (a: number, b: number) => {
    for (let t = a; t < b; t += 0.11) list.push({at: t, file: 'type', volume: 0.1 + ((t * 7) % 1) * 0.06});
  };
  typing(pa('abertura', 'mais um ano') - 0.1, pa('abertura', 'surpresas') + 0.6);
  typing(pa('p1-q1', '2026: um ano'), pa('p1-q1', 'Nem tudo') - 0.3);
  list.push({at: pa('abertura', 'acabaram ensinando'), file: 'pop', volume: 0.35});
  // páginas do calendário
  for (let i = 0; i < 6; i++) list.push({at: byId('p1-q1').from + 2.3 + i * 1.2, file: 'page', volume: 0.2});
  // tique-taque do relógio (pergunta 2)
  for (let t = byId('p1-q2').from + 2; t < byId('p1-q2').to - 0.5; t += 1) list.push({at: t, file: 'tick', volume: 0.1});
  // canetinha marcando o checklist
  for (const ph of ['organizar melhor', 'lidar com', 'iniciativa']) list.push({at: pa('p1-q2', ph) + 0.4, file: 'pen', volume: 0.4});
  // cartões de mudanças
  for (const ph of ['sem aviso', 'Novas responsabilidades', 'oportunidades', 'pessoas', 'enxergar'])
    list.push({at: pa('p1-q3', ph) - 0.15, file: 'pop', volume: 0.25});
  list.push({at: pa('p1-q4', 'nem tudo depende') - 0.2, file: 'pop', volume: 0.3});
  list.push({at: pa('p2-q1', 'dar errado') + 0.3, file: 'pop', volume: 0.3});
  list.push({at: pa('p2-q3', 'impulso') - 0.2, file: 'pop', volume: 0.3});
  list.push({at: pa('p2-q4', 'não significa fracasso') - 0.1, file: 'pop', volume: 0.35});
  for (const ph of ['analisar o que sabemos', 'possíveis consequências', 'escolher com responsabilidade'])
    list.push({at: pa('p2-q3', ph) - 0.5, file: 'swoosh_soft', volume: 0.25});
  return list;
};

const SFX = buildSfx();

const AudioLayer: React.FC<{props: VideoProps; extraSfx: Sfx[]}> = ({props, extraSfx}) => {
  const {fps} = useVideoConfig();
  const hasNarr = props.narration.mode !== 'none';
  // trilha com "ducking" automático sob a narração
  const musicVol = (f: number) => {
    const t = f / fps;
    const base = props.musicVolume;
    if (!hasNarr) return base * 0.8;
    const speaking = NARRATION.some((b) => t > b.start - 0.3 && t < b.end + 0.3);
    const near = NARRATION.reduce((m, b) => Math.min(m, Math.max(b.start - 0.3 - t, t - b.end - 0.3, 0)), 99);
    const duck = speaking ? 0.32 : interpolate(near, [0, 0.6], [0.32, 1], {extrapolateRight: 'clamp'});
    return base * duck;
  };
  return (
    <>
      <Html5Audio src={staticFile('audio/trilha_lofi.wav')} volume={musicVol} />
      {props.narration.mode === 'single' && props.narration.file && <Html5Audio src={staticFile(props.narration.file)} />}
      {props.narration.mode === 'blocks' &&
        NARRATION.map((b) => {
          const file = props.narration.blocks?.[b.id];
          if (!file) return null;
          return (
            <Sequence key={b.id} from={Math.round(b.start * fps)} name={`Narração ${b.id}`}>
              <Html5Audio src={staticFile(file)} />
            </Sequence>
          );
        })}
      {[...SFX, ...extraSfx].map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s.at * fps))} durationInFrames={Math.round(5 * fps)} name={`SFX ${s.file}`}>
          <Html5Audio src={staticFile(`audio/sfx/${s.file}.wav`)} volume={s.volume ?? 0.5} />
        </Sequence>
      ))}
    </>
  );
};

// ---------------------------------------------------------------------------
// VÍDEO
// ---------------------------------------------------------------------------
export const EmTempos: React.FC<VideoProps & {extraSfx?: Sfx[]}> = (props) => {
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: C.night}}>
      <Graded>
        {SCENES.map((s, i) => {
          const from = Math.round(s.from * fps);
          const isLast = i === SCENES.length - 1;
          const dur = Math.round((s.to - s.from + (isLast ? 0 : OVERLAP)) * fps);
          const fadeIn = i === 0 ? 10 : s.kind === 'chapter' && s.part === 2 ? 4 : Math.round(OVERLAP * fps);
          return (
            <Sequence key={s.id} from={from} durationInFrames={dur} name={s.id}>
              <SceneFade durationInFrames={dur} fadeIn={fadeIn}>
                <SceneRenderer scene={s} media={props.media[s.id]} />
              </SceneFade>
            </Sequence>
          );
        })}
      </Graded>
      <FilmLook />
      {props.showSubtitles && <Subtitles />}
      <AudioLayer props={props} extraSfx={props.extraSfx ?? []} />
    </AbsoluteFill>
  );
};
