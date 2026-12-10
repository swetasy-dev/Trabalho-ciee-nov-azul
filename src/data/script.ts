import timingData from './narration-timing.json';

/**
 * ROTEIRO + LINHA DO TEMPO (fonte única de verdade)
 * -------------------------------------------------
 * Tudo no vídeo (cenas, legendas, narração e o arquivo .srt) sai daqui.
 * Tempos em SEGUNDOS. O vídeo tem 180 s a 30 fps = 5400 frames.
 *
 * Os tempos foram calculados a partir da narração gravada (voz: ElevenLabs) por
 * `python3 scripts/relayout.py`, que lê `narration-timing.json` (duração de cada
 * bloco + tempo de cada letra, usado para sincronizar legendas e animações).
 * Para mudar um texto: edite `text` e gere de novo o áudio daquele bloco.
 * Para mudar o tempo à mão: edite `start`/`end` (cena e narração).
 * Depois rode `npm run srt` para regenerar as legendas .srt.
 */

export const FPS = 30;
export const DURATION_S = 180;
export const DURATION_FRAMES = FPS * DURATION_S; // 5400

export type SceneKind =
  | 'title'
  | 'intro'
  | 'chapter'
  | 'question'
  | 'closing';

export type NarrationBlock = {
  id: string; // também é o nome do arquivo de áudio: public/audio/narracao/<id>.mp3
  start: number;
  end: number;
  text: string;
};

export type SceneDef = {
  id: string;
  kind: SceneKind;
  from: number;
  to: number;
  part?: 1 | 2;
  number?: number;
  question?: string;
  narration?: NarrationBlock;
};

const n = (id: string, start: number, end: number, text: string): NarrationBlock => ({
  id,
  start,
  end,
  text,
});

export const SCENES: SceneDef[] = [
  {id: 'abertura-titulo', kind: 'title', from: 0, to: 3.6},
  {
    id: 'abertura',
    kind: 'intro',
    from: 3.6,
    to: 17.65,
    narration: n(
      '01-abertura',
      4,
      17.3,
      'Se 2026 fosse uma notícia de jornal, provavelmente seria alguma coisa como: mais um ano de mudanças, desafios, surpresas e algumas situações que ninguém pediu, mas que acabaram ensinando alguma coisa.',
    ),
  },
  {id: 'capitulo-1', kind: 'chapter', from: 17.65, to: 19.85, part: 1},
  {
    id: 'p1-q1',
    kind: 'question',
    part: 1,
    number: 1,
    from: 19.85,
    to: 33.96,
    question: 'Se 2026 fosse uma notícia de jornal, qual seria a manchete?',
    narration: n(
      '02-p1-manchete',
      22.15,
      33.61,
      '2026: um ano de mudanças, aprendizados e novas experiências. Nem tudo aconteceu como a gente imaginava, mas muita coisa acabou contribuindo para nosso crescimento.',
    ),
  },
  {
    id: 'p1-q2',
    kind: 'question',
    part: 1,
    number: 2,
    from: 33.96,
    to: 52.48,
    question: 'O que parecia difícil no início do ano e hoje conseguimos fazer melhor?',
    narration: n(
      '03-p1-dificil',
      36.26,
      52.13,
      'Coisas que antes pareciam complicadas, como organizar melhor o tempo, lidar com responsabilidades e ter mais iniciativa, hoje ficaram um pouco mais fáceis. A gente percebe que melhora quando pratica e não desiste na primeira tentativa.',
    ),
  },
  {
    id: 'p1-q3',
    kind: 'question',
    part: 1,
    number: 3,
    from: 52.48,
    to: 70.63,
    question: 'Que mudanças aconteceram na vida de vocês que vocês não esperavam?',
    narration: n(
      '04-p1-mudancas',
      54.78,
      70.28,
      'Algumas mudanças aconteceram sem aviso. Novas responsabilidades, oportunidades, pessoas e até mudanças na maneira de enxergar certas situações. Às vezes, aquilo que a gente não planejava acaba abrindo caminhos diferentes.',
    ),
  },
  {
    id: 'p1-q4',
    kind: 'question',
    part: 1,
    number: 4,
    from: 70.63,
    to: 84.44,
    question: 'O que aprendemos quando as coisas não saem como planejamos?',
    narration: n(
      '05-p1-planos',
      72.93,
      84.09,
      'Aprendemos que nem tudo depende da gente. Às vezes é preciso ter paciência, mudar a estratégia e entender que errar ou precisar recomeçar também faz parte do processo.',
    ),
  },
  {id: 'capitulo-2', kind: 'chapter', from: 84.44, to: 87.04, part: 2},
  {
    id: 'p2-q1',
    kind: 'question',
    part: 2,
    number: 1,
    from: 87.04,
    to: 104.05,
    question: 'Um plano importante não saiu como esperado. O que fazer?',
    narration: n(
      '06-p2-plano',
      89.34,
      103.7,
      'Primeiro, respirar e parar de achar que tudo acabou. Um plano dar errado não significa que o objetivo também precisa acabar. A gente pode analisar o que aconteceu, procurar alternativas e tentar de outra maneira.',
    ),
  },
  {
    id: 'p2-q2',
    kind: 'question',
    part: 2,
    number: 2,
    from: 104.05,
    to: 122.26,
    question:
      'Uma oportunidade surgiu, mas exigiu sair da zona de conforto. Como enfrentar a insegurança e o novo?',
    narration: n(
      '07-p2-oportunidade',
      106.35,
      121.91,
      'É normal ficar inseguro quando aparece alguma coisa nova. Mas, se a gente esperar estar completamente preparado para tudo, talvez nunca comece. O importante é dar um passo de cada vez, aprender durante o caminho e pedir ajuda quando necessário.',
    ),
  },
  {
    id: 'p2-q3',
    kind: 'question',
    part: 2,
    number: 3,
    from: 122.26,
    to: 140.66,
    question: 'Você precisa tomar uma decisão sem ter todas as informações. Como lidar com os riscos?',
    narration: n(
      '08-p2-decisao',
      124.56,
      140.31,
      'Nem sempre temos todas as respostas. Então precisamos analisar o que sabemos, pensar nas possíveis consequências e escolher com responsabilidade. O importante é não decidir apenas por impulso e estar preparado para ajustar a decisão depois.',
    ),
  },
  {
    id: 'p2-q4',
    kind: 'question',
    part: 2,
    number: 4,
    from: 140.66,
    to: 158.5,
    question: 'Aquilo que você planejou deixou de fazer sentido. Insistir ou mudar de direção?',
    narration: n(
      '09-p2-direcao',
      142.96,
      158.15,
      'Eu acho que não devemos confundir persistência com insistir em algo que já não faz sentido. Nossos objetivos podem mudar, e isso não significa fracasso. Precisamos reconhecer quando é hora de continuar e quando é melhor escolher outro caminho.',
    ),
  },
  {
    id: 'encerramento',
    kind: 'closing',
    from: 158.5,
    to: 180,
    narration: n(
      '10-encerramento',
      159,
      176.12,
      'No fim, talvez 2026 não tenha sido exatamente como a gente imaginou. Mas cada dificuldade, mudança e oportunidade trouxe algum aprendizado. Porque, no final das contas, não é só sobre chegar onde planejamos. É também sobre quem nos tornamos durante o caminho.',
    ),
  },
];

export const NARRATION: NarrationBlock[] = SCENES.flatMap((s) => (s.narration ? [s.narration] : []));

/** Momento (s) em que o título final aparece por cima do pôr do sol. */
export const FINAL_TITLE_AT = 175.52;

// ---------------------------------------------------------------------------
// Legendas: quebra cada bloco em frases curtas e distribui o tempo
// proporcionalmente ao tamanho do texto (com pausas em pontos finais).
// ---------------------------------------------------------------------------

export type Cue = {start: number; end: number; text: string};

const MAX_CHARS = 78;

const splitLong = (sentence: string): string[] => {
  if (sentence.length <= MAX_CHARS) return [sentence];
  // tenta quebrar em vírgula / dois-pontos mais perto do meio
  const mid = sentence.length / 2;
  let best = -1;
  let bestDist = Infinity;
  for (let i = 0; i < sentence.length; i++) {
    const c = sentence[i];
    if ((c === ',' || c === ':') && sentence[i + 1] === ' ') {
      const d = Math.abs(i - mid);
      if (d < bestDist && i > 18 && sentence.length - i > 18) {
        best = i + 1;
        bestDist = d;
      }
    }
  }
  if (best === -1) {
    // quebra no espaço mais perto do meio
    for (let i = 0; i < sentence.length; i++) {
      if (sentence[i] === ' ') {
        const d = Math.abs(i - mid);
        if (d < bestDist) {
          best = i;
          bestDist = d;
        }
      }
    }
  }
  const a = sentence.slice(0, best).trim();
  const b = sentence.slice(best).trim();
  return [...splitLong(a), ...splitLong(b)];
};

type CharTiming = {s: number[]; e: number[]};
const TIMING = (timingData as {chars: Record<string, CharTiming>}).chars;

const splitPieces = (block: NarrationBlock) => {
  const sentences = block.text.match(/[^.!?]+[.!?]+/g)?.map((s) => s.trim()) ?? [block.text];
  const pieces: {text: string; pause: number}[] = [];
  for (const s of sentences) {
    const parts = splitLong(s);
    parts.forEach((p, i) => pieces.push({text: p, pause: i === parts.length - 1 ? 0.35 : 0.15}));
  }
  return pieces;
};

export const cuesForBlock = (block: NarrationBlock): Cue[] => {
  const pieces = splitPieces(block);
  const tm = TIMING[block.id];
  if (tm && tm.s.length === block.text.length) {
    // tempos reais da fala (alinhamento letra a letra do ElevenLabs)
    let cursor = 0;
    const raw = pieces.map((p) => {
      const idx = block.text.indexOf(p.text, cursor);
      cursor = idx + p.text.length;
      return {text: p.text, start: block.start + tm.s[idx], end: block.start + tm.e[idx + p.text.length - 1]};
    });
    return raw.map((c, i) => {
      const next = raw[i + 1];
      const end = next ? Math.min(next.start - 0.1, c.end + 0.5) : Math.min(c.end, block.end) + 0.4;
      return {text: c.text, start: Math.max(block.start, c.start - 0.05), end};
    });
  }
  // sem áudio alinhado: distribui o tempo proporcionalmente ao texto
  const weights = pieces.map((p) => p.text.length + 6);
  const totalPause = pieces.slice(0, -1).reduce((acc, p) => acc + p.pause, 0);
  const speakTime = block.end - block.start - totalPause;
  const totalW = weights.reduce((a, b) => a + b, 0);
  let t = block.start;
  return pieces.map((p, i) => {
    const dur = (weights[i] / totalW) * speakTime;
    const cue = {start: t, end: t + dur, text: p.text};
    t += dur + p.pause;
    return cue;
  });
};

export const ALL_CUES: Cue[] = NARRATION.flatMap(cuesForBlock);

/**
 * Momento (segundos absolutos) em que um trecho da narração é falado,
 * estimado a partir da legenda. Usado para sincronizar animações com a fala.
 */
export const phraseAt = (block: NarrationBlock, phrase: string): number => {
  const cues = cuesForBlock(block);
  for (const c of cues) {
    const idx = c.text.indexOf(phrase);
    if (idx >= 0) return c.start + (c.end - c.start) * (idx / c.text.length);
  }
  throw new Error(`Trecho não encontrado na narração ${block.id}: "${phrase}"`);
};
