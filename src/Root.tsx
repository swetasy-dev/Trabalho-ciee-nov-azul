import React from 'react';
import {CalculateMetadataFunction, Composition, staticFile} from 'remotion';
import {DURATION_FRAMES, FPS, NARRATION, SCENES} from './data/script';
import {EmTempos, VideoProps} from './Video';
import {CharacterSheet} from './curta/CharacterSheet';
import {Curta} from './curta/Curta';
import {Marcos, MARCOS_FRAMES} from './marcos/Marcos';
import {DURATION_FRAMES as CURTA_FRAMES} from './curta/timeline';

/** Verifica se um arquivo existe na pasta public/ */
const exists = async (path: string) => {
  try {
    const res = await fetch(staticFile(path), {method: 'HEAD'});
    return res.ok;
  } catch {
    return false;
  }
};

const firstExisting = async (base: string, exts: string[]) => {
  for (const ext of exts) {
    if (await exists(`${base}.${ext}`)) return `${base}.${ext}`;
  }
  return undefined;
};

const AUDIO_EXT = ['mp3', 'wav', 'm4a', 'aac'];
const MEDIA_EXT = ['mp4', 'mov', 'webm', 'jpg', 'jpeg', 'png', 'webp'];

/**
 * Antes de renderizar, procura automaticamente:
 *  - narração completa: public/audio/narracao.(mp3|wav|m4a)
 *  - ou narração por blocos: public/audio/narracao/<id-do-bloco>.(mp3|wav|m4a)
 *  - fotos/vídeos próprios: public/assets/cenas/<id-da-cena>.(mp4|jpg|png|...)
 */
const calculateMetadata: CalculateMetadataFunction<VideoProps> = async ({props}) => {
  const single = await firstExisting('audio/narracao', AUDIO_EXT);
  let narration: VideoProps['narration'] = {mode: 'none'};
  if (single) {
    narration = {mode: 'single', file: single};
  } else {
    const blocks: Record<string, string> = {};
    for (const b of NARRATION) {
      const f = await firstExisting(`audio/narracao/${b.id}`, AUDIO_EXT);
      if (f) blocks[b.id] = f;
    }
    if (Object.keys(blocks).length > 0) narration = {mode: 'blocks', blocks};
  }
  const media: Record<string, string> = {};
  for (const s of SCENES) {
    if (s.kind !== 'question' && s.kind !== 'intro') continue;
    const f = await firstExisting(`assets/cenas/${s.id}`, MEDIA_EXT);
    if (f) media[s.id] = f;
  }
  return {props: {...props, narration, media}};
};

export const RemotionRoot: React.FC = () => (
  <>
  <Composition
    id="EmTempos2026"
    component={EmTempos}
    durationInFrames={DURATION_FRAMES}
    fps={FPS}
    width={1920}
    height={1080}
    defaultProps={{
      showSubtitles: true,
      musicVolume: 0.9,
      narration: {mode: 'none'},
      media: {},
    } as VideoProps}
    calculateMetadata={calculateMetadata}
  />
  <Composition id="UmDiaDeCadaVez" component={Curta} durationInFrames={CURTA_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="Marcos" component={Marcos} durationInFrames={MARCOS_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="PersonagemReferencia" component={CharacterSheet} durationInFrames={90} fps={30} width={1920} height={1080} />
  </>
);
