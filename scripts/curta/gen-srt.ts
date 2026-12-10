// Gera out/Um_Dia_De_Cada_Vez.srt e ROTEIRO_CURTA.md a partir de src/curta/timeline.ts
import fs from 'fs';
import {BLOCKS, CUES, SCENES} from '../../src/curta/timeline';

const ts = (s: number) => {
  const ms = Math.round(s * 1000);
  const p = (n: number, w = 2) => String(n).padStart(w, '0');
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor((ms % 3600000) / 60000))}:${p(Math.floor((ms % 60000) / 1000))},${p(ms % 1000, 3)}`;
};
const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${(s % 60).toFixed(1).padStart(4, '0')}`;
fs.mkdirSync('out', {recursive: true});
fs.writeFileSync('out/Um_Dia_De_Cada_Vez.srt', CUES.map((c, i) => `${i + 1}\n${ts(c.start)} --> ${ts(c.end)}\n${c.text}\n`).join('\n'));

const info: Record<string, [string, string]> = {
  titulo: ['Título', 'Fundo escuro com luzes desfocadas. "Um dia de cada vez — um relato sobre crescer".'],
  'c1-inicio': ['1 · Início de 2026 e expectativas', 'Ela, de costas, olha a cidade pela janela na virada do ano (fogos). Depois, o caderno "Metas para 2026" é escrito à mão no ritmo da fala.'],
  'c2-escola': ['2 · Rotina escolar e TDAH', 'Sala de aula. Ícones de distração giram em volta da cabeça dela; o livro "relido" em loop; "PRAZO ontem?!". Aos poucos os ícones se alinham e surge o post-it "uma coisa por vez".'],
  'c3-emprego': ['3 · Primeiro emprego', 'Rua de manhã, ela caminha até o prédio do trabalho. Explosão de luz e confete leve, "você é capaz." escrito à mão e o selo "PRIMEIRO EMPREGO — só meu".'],
  'c4-ansiedade': ['4 · Ansiedade', 'Quarto ao entardecer com chuva. Ela abraça os joelhos na cama; porta fechada com a mochila pendurada: "hoje, não consigo." Vinheta escura que aperta e linha de batimento; no fim, uma luz quente volta.'],
  'c5-imprevistos': ['5 · Imprevistos e planos que não deram certo', 'Mesa com a agenda: os planos são riscados, os papéis voam. Um círculo de respiração ("respira") e os papéis voltam organizados. A agenda vira "plano novo ✓".'],
  'c6-coragem': ['6 · Coragem para sair da zona de conforto', 'Rio ao entardecer. Da margem "zona de conforto", pensamentos "e se...?". Ela atravessa pelas pedras, que acendem uma a uma. "coragem é seguir, mesmo com medo".'],
  'c7-decisoes': ['7 · Decisões, mudanças e amadurecimento', 'Trilha que se divide: placas "o plano" e "um novo jeito"; uma plantinha cresce. Depois, sentada num banco com alguém ao lado (pedir ajuda): "no meu tempo."'],
  'c8-final': ['8 · Final', 'Amanhecer sobre a cidade. Ela caminha pela estrada em direção ao sol; nuvens passam (dias difíceis) e se dissipam. Ela se vira e sorri. Título final "Um dia de cada vez. 2026" e fade para o preto.'],
};
let md = '# Um dia de cada vez — roteiro do curta (3:17)\n\nNarração: voz feminina (ElevenLabs, "Jessica", modelo multilíngue, pt-BR). Trilha original de piano e cordas.\n\n';
for (const s of SCENES) {
  const [t, v] = info[s.id];
  md += `## ${mmss(s.from)}–${mmss(s.to)} · ${t}\n\n**Visual:** ${v}\n\n`;
  const b = BLOCKS.find((x) => x.id === s.id);
  if (b) md += `**Narração (${mmss(b.start)}–${mmss(b.end)}):**\n> ${b.text}\n\n`;
}
fs.writeFileSync('ROTEIRO_CURTA.md', md);
console.log('ok', CUES.length, 'legendas');
