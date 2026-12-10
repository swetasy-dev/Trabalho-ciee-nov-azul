// Gera out/Em_Tempos_2026.srt e ROTEIRO.md a partir de src/data/script.ts
import fs from 'fs';
import {ALL_CUES, FINAL_TITLE_AT, SCENES} from '../src/data/script';

const ts = (s: number) => {
  const ms = Math.round(s * 1000);
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const sec = Math.floor((ms % 60000) / 1000);
  const r = ms % 1000;
  const p = (n: number, w = 2) => String(n).padStart(w, '0');
  return `${p(h)}:${p(m)}:${p(sec)},${p(r, 3)}`;
};
const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${(s % 60).toFixed(1).padStart(4, '0')}`;

fs.mkdirSync('out', {recursive: true});
const srt = ALL_CUES.map((c, i) => `${i + 1}\n${ts(c.start)} --> ${ts(c.end)}\n${c.text}\n`).join('\n');
fs.writeFileSync('out/Em_Tempos_2026.srt', srt);
console.log('ok out/Em_Tempos_2026.srt', ALL_CUES.length, 'legendas');

const label: Record<string, string> = {
  title: 'ABERTURA — título',
  intro: 'ABERTURA — introdução',
  chapter: 'TRANSIÇÃO DE CAPÍTULO',
  closing: 'PARTE 3 — ENCERRAMENTO',
};
const visual: Record<string, string> = {
  'abertura-titulo': 'Fundo escuro com luz quente. "EM TEMPOS..." surge letra a letra. Trilha: pad suave + chiado de vinil.',
  abertura: 'Manhã na escola: estudantes chegando. Um jornal entra girando ("O Diário de 2026") e a manchete é datilografada. Carimbo "APRENDIZADO GARANTIDO".',
  'capitulo-1': 'Cartão "CAPÍTULO 1 — O que vivemos?". A batida lo-fi entra.',
  'p1-q1': 'Mesa de estudos. Calendário 2026 vira de janeiro a dezembro; cartão "MANCHETE DO ANO" é datilografado; uma plantinha cresce em "crescimento".',
  'p1-q2': 'Caderno aberto: checklist do que era difícil (marcado no ritmo da fala), barra "difícil → um pouco mais fácil", tentativas 1 ✗ 2 ✗ 3 ✓. Relógio com tique-taque.',
  'p1-q3': 'Corredor da escola com estudantes. Notificação "A vida (sem aviso prévio)"; cartões: responsabilidades, oportunidades, pessoas, outro jeito de enxergar. Caminhos se abrem no chão.',
  'p1-q4': 'Papel quadriculado: Plano A bloqueado por um imprevisto, tags "paciência" e "mudar a estratégia", Plano B desenhado. Barra "recomeçando (faz parte)…".',
  'capitulo-2': 'Riser + queima de filme. Cartão "CAPÍTULO 2 — O que nos move?". A batida respira e volta.',
  'p2-q1': 'Círculo de respiração "inspira… expira…". Depois, mapa com "GPS da vida": rota bloqueada, recalculando, alternativas, nova rota até o mesmo objetivo.',
  'p2-q2': 'Zona de conforto (sofá dentro de um círculo). Medidor "100% preparado?" que trava em 99%. Escada: um passo de cada vez até "o novo", com alguém estendendo a mão.',
  'p2-q3': 'Estrada à noite com neblina. Placas surgem: "O que a gente sabe", "Possíveis consequências", "Escolha responsável". "Decidir só no impulso" riscado; mostrador "pode ajustar depois". A neblina vai abrindo.',
  'p2-q4': 'Encruzilhada ao entardecer, placa CONTINUAR / OUTRO CAMINHO, bússola que muda de direção. "persistir ≠ insistir no que não faz sentido", carimbo "MUDAR ≠ FRACASSAR".',
  encerramento: `Pôr do sol, estrada até o horizonte, três amigos caminhando. Aos ${mmss(FINAL_TITLE_AT)}: "EM TEMPOS..." + "O que vivemos. O que nos move. O que ainda podemos ser." Fade para preto.`,
};

let md = `# Em tempos... O que vivemos e o que nos move?\n\nRoteiro com timestamps — duração total 03:00 (180 s · 5400 frames · 30 fps · 1920x1080).\n\n`;
md += `> Gerado automaticamente a partir de \`src/data/script.ts\` (rode \`npm run srt\` após editar).\n`;
md += `> **Narração:** leia o texto de cada bloco dentro da janela indicada (ritmo ~2,2–2,6 palavras/s, tom de conversa).\n\n`;
for (const s of SCENES) {
  const title = s.kind === 'question' ? `PARTE ${s.part} · PERGUNTA ${s.number}` : label[s.kind];
  md += `## ${mmss(s.from)} – ${mmss(s.to)} · ${title}\n\n`;
  if (s.question) md += `**Pergunta (na tela):** ${s.question}\n\n`;
  md += `**Visual:** ${visual[s.id]}\n\n`;
  if (s.narration) {
    md += `**Narração** \`${s.narration.id}\` (${mmss(s.narration.start)} – ${mmss(s.narration.end)}, ${(s.narration.end - s.narration.start).toFixed(1)} s):\n\n> ${s.narration.text}\n\n`;
  }
}
fs.writeFileSync('ROTEIRO.md', md);
console.log('ok ROTEIRO.md');
