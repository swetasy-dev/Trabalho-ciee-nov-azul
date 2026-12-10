// Gera NARRACAO_ELEVENLABS.md (texto de cada bloco + tempos) a partir de src/data/script.ts
import fs from 'fs';
import {NARRATION} from '../src/data/script';
const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${(s % 60).toFixed(1).padStart(4, '0')}`;
let md = `# Narração para o ElevenLabs — "Em tempos..."\n\n`;
md += `Gere **um áudio por bloco**, salve com o nome indicado em \`public/audio/narracao/\` e rode \`npm run render\`.\n`;
md += `Cada arquivo começa a tocar no "Entra em" (comece a falar logo no início, sem silêncio). Tente ficar perto da duração-alvo; se passar, ajuste \`end\` do bloco em \`src/data/script.ts\`.\n\n`;
md += `| # | Arquivo | Entra em | Termina em | Duração-alvo | Palavras |\n|---|---|---|---|---|---|\n`;
NARRATION.forEach((b, i) => {
  md += `| ${i + 1} | \`${b.id}.mp3\` | ${mmss(b.start)} | ${mmss(b.end)} | ${(b.end - b.start).toFixed(1)} s | ${b.text.split(/\s+/).length} |\n`;
});
md += `\n---\n\n`;
NARRATION.forEach((b, i) => {
  md += `## ${i + 1}. \`${b.id}.mp3\` — ${mmss(b.start)} → ${mmss(b.end)} (${(b.end - b.start).toFixed(1)} s)\n\n\`\`\`\n${b.text}\n\`\`\`\n\n`;
});
fs.writeFileSync('NARRACAO_ELEVENLABS.md', md);
console.log(md);
