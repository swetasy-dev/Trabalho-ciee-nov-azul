# Em tempos... O que vivemos e o que nos move?

Mini-documentário de **3 minutos** (180 s · 1920x1080 · 30 fps · 5400 frames · MP4 H.264 + AAC), feito em **Remotion + React + TypeScript**.

## Entregas

| Item | Onde |
|---|---|
| Vídeo final | `out/Em_Tempos_2026.mp4` (H.264 ~3,6 Mbps + AAC 192k, ~85 MB) |
| Legendas (pt-BR) | `out/Em_Tempos_2026.srt` (também queimadas no vídeo) |
| Roteiro com timestamps | `ROTEIRO.md` |
| Projeto editável | este repositório |

## Estrutura

```
src/
  data/script.ts      ← ROTEIRO + LINHA DO TEMPO (textos, tempos, legendas): edite aqui
  Video.tsx           ← montagem: cenas, transições, áudio, efeitos sonoros
  Root.tsx            ← composição 1920x1080 / 30 fps / 5400 frames + detecção de narração e mídias
  theme.ts            ← cores e fontes
  components/         ← visual de filme (grão, vinheta, luz), cartões de pergunta, legendas, pessoas
  scenes/             ← Bookends (abertura, capítulos, encerramento), Part1, Part2
public/
  assets/fonts/       ← Fraunces, Inter, Caveat, IBM Plex Mono (licença OFL)
  assets/textures/    ← granulação de filme (gerada)
  assets/cenas/       ← (opcional) suas fotos/vídeos — veja LEIA-ME.txt
  audio/trilha_lofi.wav  ← trilha original (sintetizada pelo script, sem direitos de terceiros)
  audio/sfx/          ← efeitos sonoros originais (whoosh, riser, impacto, papel, tique-taque…)
  audio/narracao/     ← coloque aqui a narração gravada — veja LEIA-ME.txt
scripts/
  gen_audio.py        ← gera trilha, efeitos e texturas
  gen-srt.ts          ← gera o .srt e o ROTEIRO.md a partir do script.ts
  stills.mjs          ← renderiza quadros de conferência (em segundos)
out/                  ← vídeo final e legendas
```

## Narração

A narração foi gerada no **ElevenLabs** (voz *Liam*, modelo `eleven_multilingual_v2`), um arquivo por bloco, em `public/audio/narracao/01-abertura.mp3` … `10-encerramento.mp3`. Os silêncios das pontas foram cortados e a fala foi acelerada 3% para caber em 3:00.

- `src/data/narration-timing.json` guarda a duração de cada bloco e o tempo de cada letra. As legendas e as animações sincronizadas usam esses tempos.
- `python3 scripts/relayout.py` recalcula a linha do tempo (`src/data/script.ts`) a partir dessas durações.
- Para trocar a voz por uma gravação própria, substitua os arquivos (mesmos nomes) ou coloque um arquivo único `public/audio/narracao.mp3`, que tem prioridade. Os textos para gravar estão em `NARRACAO_ELEVENLABS.md`. Se o texto de um bloco mudar, as legendas desse bloco voltam a usar a divisão proporcional.
- Com narração presente, a trilha abaixa sozinha (ducking) enquanto a voz fala.

## Como editar e renderizar

```bash
npm install                 # uma vez
npm run studio              # abre o Remotion Studio para ver e editar ao vivo
npm run render              # gera out/Em_Tempos_2026.mp4 (qualidade máxima, CRF 18: ~700 MB por causa da granulação)
npm run srt                 # regenera out/Em_Tempos_2026.srt e ROTEIRO.md
npm run audio               # (opcional) regenera trilha/efeitos seguindo a linha do tempo — requer python3 + numpy + scipy + pillow
```

- **Textos/tempos:** `src/data/script.ts`.
- **Tirar as legendas queimadas:** no Studio, desligue `showSubtitles` (ou `npx remotion render EmTempos2026 out/sem_legenda.mp4 --props='{"showSubtitles":false}'`) e use o `.srt` separado.
- **Volume da trilha:** prop `musicVolume` (0–1).
- **Fotos e vídeos reais:** coloque em `public/assets/cenas/<id-da-cena>.jpg|mp4` (ex.: `p1-q3.mp4`). Eles substituem a ilustração daquela cena; pergunta, legendas e o visual de filme continuam por cima.
- **Conferir quadros:** `node scripts/stills.mjs 10 45.5 120` (segundos) → `out/frames/`.

> `remotion.config.ts` usa um Chromium local se ele existir em `/opt/pw-browsers`; no seu computador o Remotion baixa o navegador sozinho.

## Créditos

- Narração: voz sintética do ElevenLabs (Liam).
- Trilha e efeitos sonoros: originais, sintetizados em `scripts/gen_audio.py`.
- Ilustrações: vetoriais, feitas em código, sem fotos de acontecimentos pessoais.
- Fontes: Fraunces, Inter, Caveat e IBM Plex Mono (SIL Open Font License, via Fontsource).
- Remotion: veja a [licença do Remotion](https://remotion.dev/license) (gratuita para uso individual/escolar).

---

# Curta 2: "Um dia de cada vez"

Curta animado (3:17, 1920x1080, 30 fps) sobre uma adolescente de 15 anos, no 1º ano do ensino médio, com TDAH e ansiedade, ao longo de 2026.

- Vídeo: `out/Um_Dia_De_Cada_Vez.mp4` · Legendas: `out/Um_Dia_De_Cada_Vez.srt` · Roteiro com tempos: `ROTEIRO_CURTA.md`
- Código: `src/curta/` (`Girl.tsx` é a personagem, igual em todas as cenas; `scenesA.tsx` e `scenesB.tsx` são as 8 cenas; `Curta.tsx` junta cenas, legendas e áudio)
- Narração: `public/curta/narracao/<cena>.mp3` (ElevenLabs, voz Jessica) · textos em `src/curta/narration.json`
- Trilha e ambiências originais: `public/curta/audio/` (geradas por `scripts/curta/gen_music.py`)

Para renderizar de novo:

```bash
npx remotion render UmDiaDeCadaVez out/Um_Dia_De_Cada_Vez.mp4
```

Se trocar os áudios da narração, rode `python3 scripts/curta/build_timeline.py` (recalcula os tempos), `python3 scripts/curta/gen_music.py` (ajusta a trilha) e `npx tsx scripts/curta/gen-srt.ts` (legendas e roteiro). A personagem pode ser vista em todas as poses na composição `PersonagemReferencia`.

---

# Curta 3: "Marcos"

Curta medieval de 2:00 (1920x1080, 30 fps, faixas de cinema 2.39:1): um jovem que acabou de deixar a guarda atravessa a tempestade, o luto, a nova rotina e aprende a recalcular a rota, um dia de cada vez. Sem narração: só ambiência e trilha.

- Vídeo: `out/Marcos.mp4`
- Código: `src/marcos/` (`Hero.tsx` é o Marcos, igual em todas as cenas; `scenes1.tsx` tem as partes I–II; `scenes2.tsx` tem as partes III–V; `events.json` guarda todos os tempos)
- Som: `public/marcos/audio/marcos_mix.wav`, gerado por `python3 scripts/marcos/gen_audio.py`. Vento, chuva, trovões, fogo, passos na lama, oficina, água corrente, alaúde, violoncelo e percussão, tudo sintetizado do zero e sincronizado com `events.json`.

Para mudar tempos: edite `src/marcos/events.json`, rode `python3 scripts/marcos/gen_audio.py` e renderize:

```bash
npx remotion render Marcos out/Marcos.mp4
```
