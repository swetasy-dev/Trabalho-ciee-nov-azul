import tl from './timeline.json';
import narration from './narration.json';

/**
 * Linha do tempo do curta "Um dia de cada vez".
 * Gerada por `python3 scripts/curta/build_timeline.py` a partir dos áudios da
 * narração (public/curta/narracao) e dos textos em `narration.json`.
 */
export const FPS = 30;
export const DURATION_S = Math.ceil(tl.duration);
export const DURATION_FRAMES = DURATION_S * FPS;

export type Block = {id: string; scene: string; text: string; start: number; end: number};
export type Scene = {id: string; from: number; to: number; narration?: Block};

const texts = narration as {id: string; scene: string; text: string}[];

export const SCENES: Scene[] = tl.scenes.map((s) => {
  const t = texts.find((x) => x.id === s.id);
  return {
    id: s.id,
    from: s.from,
    to: s.id === tl.scenes[tl.scenes.length - 1].id ? DURATION_S : s.to,
    narration: t && 'narration' in s && s.narration ? {...t, start: s.narration.start, end: s.narration.end} : undefined,
  };
});
export const BLOCKS: Block[] = SCENES.flatMap((s) => (s.narration ? [s.narration] : []));
export const scene = (id: string) => SCENES.find((s) => s.id === id)!;

// --------------------------------------------------------------- legendas
export type Cue = {start: number; end: number; text: string};
const CH = tl.chars as Record<string, {s: number[]; e: number[]}>;
const MAX = 70;

const splitLong = (s: string): string[] => {
  if (s.length <= MAX) return [s];
  const mid = s.length / 2;
  let best = -1;
  let bd = Infinity;
  for (let i = 18; i < s.length - 18; i++) {
    if ((s[i] === ',' || s[i] === ':' || s[i] === '.') && s[i + 1] === ' ' && Math.abs(i - mid) < bd) {
      best = i + 1;
      bd = Math.abs(i - mid);
    }
  }
  if (best < 0) {
    for (let i = 0; i < s.length; i++) if (s[i] === ' ' && Math.abs(i - mid) < bd) {
      best = i;
      bd = Math.abs(i - mid);
    }
  }
  return [...splitLong(s.slice(0, best).trim()), ...splitLong(s.slice(best).trim())];
};

export const cuesFor = (b: Block): Cue[] => {
  const sentences = b.text.match(/[^.!?]+(\.\.\.|[.!?])+/g)?.map((x) => x.trim()) ?? [b.text];
  const pieces = sentences.flatMap(splitLong);
  const tm = CH[b.id];
  if (tm && tm.s.length === b.text.length) {
    let cur = 0;
    const raw = pieces.map((p) => {
      const i = b.text.indexOf(p, cur);
      cur = i + p.length;
      return {text: p, start: b.start + tm.s[i], end: b.start + tm.e[i + p.length - 1]};
    });
    return raw.map((c, i) => ({
      text: c.text,
      start: Math.max(b.start, c.start - 0.05),
      end: raw[i + 1] ? Math.min(raw[i + 1].start - 0.1, c.end + 0.6) : Math.min(c.end, b.end) + 0.5,
    }));
  }
  const w = pieces.map((p) => p.length + 6);
  const tot = w.reduce((a, c) => a + c, 0);
  let t = b.start;
  return pieces.map((p, i) => {
    const d = (w[i] / tot) * (b.end - b.start);
    const c = {text: p, start: t, end: t + d - 0.1};
    t += d;
    return c;
  });
};
export const CUES: Cue[] = BLOCKS.flatMap(cuesFor);

/** segundos LOCAIS da cena em que um trecho é falado */
export const makeAt = (sc: Scene) => (phrase: string) => {
  const b = sc.narration!;
  const tm = CH[b.id];
  const i = b.text.indexOf(phrase);
  if (i < 0) throw new Error(`Trecho não encontrado (${b.id}): ${phrase}`);
  if (tm && tm.s.length === b.text.length) return b.start + tm.s[i] - sc.from;
  return b.start + (b.end - b.start) * (i / b.text.length) - sc.from;
};
