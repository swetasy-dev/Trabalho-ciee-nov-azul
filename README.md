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

Nenhuma ferramenta de voz estava disponível na produção, então **o vídeo foi renderizado com trilha, efeitos e legendas, e a narração ficou preparada para gravação**:

1. Grave lendo o `ROTEIRO.md` (cada bloco tem o tempo de início e a duração; o ritmo é de conversa, ~2,4 palavras/s). Dá para gravar olhando o próprio vídeo, que já mostra as legendas no tempo certo.
2. Salve **um arquivo único** `public/audio/narracao.mp3` (3 min, começando em 00:00) **ou** **um arquivo por bloco** em `public/audio/narracao/` (nomes em `LEIA-ME.txt`).
3. Renderize de novo. O projeto detecta os arquivos sozinho e abaixa a trilha (ducking) enquanto a voz fala.

Se a sua fala ficar mais longa ou mais curta que a janela, ajuste `start`/`end` do bloco em `src/data/script.ts` (as legendas e as animações sincronizadas acompanham) e rode `npm run srt`.

## Como editar e renderizar

```bash
npm install                 # uma vez
npm run studio              # abre o Remotion Studio para ver e editar ao vivo
npm run render              # gera out/Em_Tempos_2026.mp4 (qualidade máxima, CRF 18: ~700 MB por causa da granulação)
npm run srt                 # regenera out/Em_Tempos_2026.srt e ROTEIRO.md
npm run audio               # (opcional) regenera trilha/efeitos — requer python3 + numpy + scipy + pillow
```

- **Textos/tempos:** `src/data/script.ts`.
- **Tirar as legendas queimadas:** no Studio, desligue `showSubtitles` (ou `npx remotion render EmTempos2026 out/sem_legenda.mp4 --props='{"showSubtitles":false}'`) e use o `.srt` separado.
- **Volume da trilha:** prop `musicVolume` (0–1).
- **Fotos e vídeos reais:** coloque em `public/assets/cenas/<id-da-cena>.jpg|mp4` (ex.: `p1-q3.mp4`). Eles substituem a ilustração daquela cena; pergunta, legendas e o visual de filme continuam por cima.
- **Conferir quadros:** `node scripts/stills.mjs 10 45.5 120` (segundos) → `out/frames/`.

> `remotion.config.ts` usa um Chromium local se ele existir em `/opt/pw-browsers`; no seu computador o Remotion baixa o navegador sozinho.

## Créditos

- Trilha e efeitos sonoros: originais, sintetizados em `scripts/gen_audio.py`.
- Ilustrações: vetoriais, feitas em código, sem fotos de acontecimentos pessoais.
- Fontes: Fraunces, Inter, Caveat e IBM Plex Mono (SIL Open Font License, via Fontsource).
- Remotion: veja a [licença do Remotion](https://remotion.dev/license) (gratuita para uso individual/escolar).
