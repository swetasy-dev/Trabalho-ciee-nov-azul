import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Girl} from './Girl';
import {Bokeh, Cam, Chapter, clamp, Dust, easeOut, FONT, Hand, p, Rain, Rays, Shot, useT} from './cine';
import {makeAt, Scene} from './timeline';

type SP = {sc: Scene};
const len = (sc: Scene) => sc.to - sc.from;

// ===========================================================================
// TÍTULO
// ===========================================================================
export const TitleScene: React.FC<SP> = ({sc}) => {
  const t = useT();
  const d = len(sc);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 60% 55% at 50% 55%, #2B2236 0%, #0B0910 75%)'}}>
      <Bokeh n={18} seed="tt" color="255,200,170" opacity={0.25} />
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: 1 - p(t, d - 0.9, d)}}>
        <div style={{fontFamily: FONT.mono, fontSize: 20, letterSpacing: 10, color: 'rgba(240,220,230,0.7)', opacity: p(t, 0.4, 1.6)}}>2026</div>
        <div
          style={{
            fontFamily: FONT.serif,
            fontWeight: 300,
            fontStyle: 'italic',
            fontSize: 120,
            color: '#F7EEE6',
            marginTop: 10,
            opacity: p(t, 0.8, 2.4),
            filter: `blur(${(1 - p(t, 0.8, 2.4)) * 10}px)`,
            letterSpacing: interpolate(t, [0, d], [6, 1], clamp),
          }}
        >
          Um dia de cada vez
        </div>
        <div style={{fontFamily: FONT.sans, fontSize: 24, color: 'rgba(240,225,230,0.7)', marginTop: 18, opacity: p(t, 2.0, 3.2)}}>
          um relato sobre crescer
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ===========================================================================
// 1 · INÍCIO DE 2026 E EXPECTATIVAS
// ===========================================================================
const Skyline: React.FC<{color: string; lights?: boolean; seed?: string; base?: number}> = ({color, lights = true, seed = 'sk', base = 760}) => {
  const frame = useCurrentFrame();
  const b: React.ReactNode[] = [];
  let x = -40;
  let i = 0;
  while (x < 1960) {
    const w = 70 + random(`${seed}w${i}`) * 110;
    const h = 120 + random(`${seed}h${i}`) * 300;
    b.push(<rect key={`b${i}`} x={x} y={base - h} width={w} height={h + 400} fill={color} />);
    if (lights) {
      for (let r = 0; r < Math.floor(h / 34); r++) {
        for (let c = 0; c < Math.floor(w / 26); c++) {
          const on = random(`${seed}l${i}-${r}-${c}`) > 0.62;
          if (!on) continue;
          const tw = 0.6 + 0.4 * Math.sin(frame / 40 + i + r * c);
          b.push(<rect key={`l${i}-${r}-${c}`} x={x + 8 + c * 26} y={base - h + 14 + r * 34} width={12} height={16} fill={`rgba(255,214,150,${0.55 * tw})`} />);
        }
      }
    }
    x += w + 6;
    i++;
  }
  return <g>{b}</g>;
};

const Firework: React.FC<{x: number; y: number; at: number; color: string}> = ({x, y, at, color}) => {
  const t = useT();
  const k = (t - at) / 2.2;
  if (k < 0 || k > 1) return null;
  const r = 20 + easeOut(k) * 140;
  const o = 1 - k;
  return (
    <g opacity={o}>
      {Array.from({length: 18}).map((_, i) => {
        const a = (i / 18) * Math.PI * 2;
        return <circle key={i} cx={x + Math.cos(a) * r} cy={y + Math.sin(a) * r + k * k * 40} r={3.5} fill={color} />;
      })}
      <circle cx={x} cy={y} r={r * 0.9} fill={color} opacity={0.08} />
    </g>
  );
};

export const C1: React.FC<SP> = ({sc}) => {
  const t = useT();
  const at = makeAt(sc);
  const d = len(sc);
  const cut = at('Eu tinha quinze') - 0.4;
  const items = [
    {txt: 'ser mais organizada', ph: 'ser mais organizada'},
    {txt: 'me sentir mais segura', ph: 'me sentir mais segura'},
    {txt: 'dar conta de tudo', ph: 'dar conta de tudo'},
  ];
  return (
    <AbsoluteFill>
      {/* Plano A: virada do ano na janela */}
      <Shot a={0} b={cut}>
        <Cam dur={cut + 1} s0={1.1} s1={1.0}>
          <svg width={1920} height={1080} style={{position: 'absolute'}}>
            <defs>
              <linearGradient id="nightC1" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#141633" />
                <stop offset="0.7" stopColor="#3A2D52" />
                <stop offset="1" stopColor="#6B4766" />
              </linearGradient>
            </defs>
            <rect width={1920} height={1080} fill="url(#nightC1)" />
            <Firework x={700} y={260} at={0.6} color="#FFC98B" />
            <Firework x={1250} y={220} at={1.8} color="#F6A6C1" />
            <Firework x={980} y={330} at={3.2} color="#B9E0FF" />
            <Firework x={560} y={300} at={4.6} color="#FFE3A8" />
            <Firework x={1400} y={300} at={6.0} color="#FFC98B" />
            <Skyline color="#1E1A2E" seed="c1" base={820} />
          </svg>
          {/* quarto: parede com janela (moldura) */}
          <svg width={1920} height={1080} style={{position: 'absolute'}}>
            <path d="M0 0 H1920 V1080 H0 Z M 420 140 H 1500 V 860 H 420 Z" fill="#2C2333" fillRule="evenodd" />
            <rect x={420} y={140} width={1080} height={720} fill="none" stroke="#4A3A48" strokeWidth={26} />
            <line x1={960} y1={140} x2={960} y2={860} stroke="#4A3A48" strokeWidth={14} />
            <rect x={380} y={860} width={1160} height={40} fill="#5A4652" />
            {/* luminária quente do quarto */}
            <circle cx={180} cy={300} r={260} fill="rgba(255,180,120,0.12)" />
            <Girl x={960} y={1110} scale={1.6} pose="back" seed="c1a" />
          </svg>
          <Bokeh n={10} seed="c1b" color="255,190,140" y0={150} y1={700} opacity={0.2} />
        </Cam>
      </Shot>
      {/* Plano B: caderno de metas */}
      <Shot a={cut} b={d}>
        <Cam dur={d - cut} s0={1.0} s1={1.05} y={-10} ox="50% 30%">
          <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 70% at 55% 40%, #E9C9A4 0%, #A9835F 55%, #6B4E3A 100%)'}} />
          <div
            style={{
              position: 'absolute',
              left: 420,
              top: 150,
              width: 1080,
              height: 640,
              background: 'repeating-linear-gradient(180deg, #FBF5EA 0px, #FBF5EA 62px, #D6E0E6 62px, #D6E0E6 64px)',
              borderRadius: 10,
              boxShadow: '0 40px 80px rgba(40,20,10,0.45)',
              transform: 'rotate(-2deg)',
            }}
          >
            <div style={{position: 'absolute', left: 90, top: 0, bottom: 0, width: 2, background: 'rgba(210,110,110,0.5)'}} />
          </div>
          <Hand text="Metas para 2026 ✿" x={560} y={250} at={0.6} size={74} color="#3A2E2A" rotate={-2} />
          <Hand text="15 anos · 1º ano do ensino médio" x={570} y={340} at={at('Eu tinha quinze') - 0.2} size={44} color="#7A5E8C" rotate={-2} />
          {items.map((it, i) => (
            <Hand key={i} text={`☐ ${it.txt}`} x={590} y={470 + i * 110} at={at(it.ph) - 0.25} size={60} color="#3A2E2A" rotate={-2} />
          ))}
          <Hand text="(será que dá?)" x={1180} y={710} at={at('Eu ainda não sabia') - 0.1} size={44} color="#B0626A" rotate={-6} />
          <Rays x={1700} y={60} strength={0.25 * p(t, at('ensinar') - cut - 1 + cut, at('ensinar') + 1)} angle={150} />
          <Dust seed="c1d" n={30} />
        </Cam>
      </Shot>
      <Chapter n={1} title="janeiro de 2026" at={0.6} out={cut - 1.4} />
    </AbsoluteFill>
  );
};

// ===========================================================================
// 2 · ESCOLA E TDAH
// ===========================================================================
const Icon: React.FC<{kind: string; s?: number}> = ({kind, s = 1}) => {
  const c = '#3A2E2A';
  switch (kind) {
    case 'note':
      return (
        <g transform={`scale(${s})`}>
          <path d="M -6 10 L -6 -22 L 16 -28 L 16 4" stroke={c} strokeWidth={4} fill="none" />
          <ellipse cx={-12} cy={10} rx={8} ry={6} fill={c} />
          <ellipse cx={10} cy={4} rx={8} ry={6} fill={c} />
        </g>
      );
    case 'bird':
      return <path transform={`scale(${s})`} d="M -22 0 Q -10 -14 0 0 Q 10 -14 22 0" stroke={c} strokeWidth={4} fill="none" />;
    case 'clock':
      return (
        <g transform={`scale(${s})`}>
          <circle r={20} fill="#FFF8EC" stroke={c} strokeWidth={4} />
          <path d="M 0 0 L 0 -12 M 0 0 L 9 4" stroke={c} strokeWidth={4} strokeLinecap="round" />
        </g>
      );
    case 'phone':
      return (
        <g transform={`scale(${s})`}>
          <rect x={-13} y={-22} width={26} height={44} rx={6} fill="#FFF8EC" stroke={c} strokeWidth={4} />
          <circle cx={0} cy={14} r={2.5} fill={c} />
        </g>
      );
    case 'star':
      return <path transform={`scale(${s})`} d="M 0 -20 L 6 -6 L 20 -6 L 9 4 L 13 18 L 0 10 L -13 18 L -9 4 L -20 -6 L -6 -6 Z" fill="#F2C46D" stroke={c} strokeWidth={3} />;
    case 'swirl':
      return <path transform={`scale(${s})`} d="M 0 0 C 10 -10 20 0 10 10 C 0 20 -20 10 -14 -6 C -8 -22 20 -24 24 -4" stroke={c} strokeWidth={4} fill="none" />;
    default:
      return <circle r={10 * s} fill={c} />;
  }
};

export const C2: React.FC<SP> = ({sc}) => {
  const t = useT();
  const frame = useCurrentFrame();
  const at = makeAt(sc);
  const d = len(sc);
  const calm = p(t, at('Aos poucos') - 0.3, at('Aos poucos') + 2.2);
  const kinds = ['note', 'bird', 'clock', 'phone', 'star', 'swirl', 'bird', 'note'];
  const orbit = p(t, at('minha cabeça') - 0.5, at('minha cabeça') + 0.8);
  const reread = p(t, at('relia') - 0.3, at('relia') + 0.3);
  const late = p(t, at('perdia prazos') - 0.2, at('perdia prazos') + 0.4);
  const notesIn = [0, 1, 2].map((i) => p(t, at('meu jeito') + i * 0.5, at('meu jeito') + 0.6 + i * 0.5, easeOut));
  const patience = p(t, at('paciência') - 0.2, at('paciência') + 1.4);
  const expr = calm > 0.6 ? (patience > 0.5 ? 'closed' : 'smile') : reread > 0.5 || late > 0.5 ? 'worried' : 'focus';
  return (
    <AbsoluteFill>
      <Cam dur={d} s0={1.0} s1={1.1} ox="50% 60%">
        <svg width={1920} height={1080} style={{position: 'absolute'}}>
          <defs>
            <linearGradient id="classWall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#E9DCCB" />
              <stop offset="1" stopColor="#D8C3AA" />
            </linearGradient>
          </defs>
          <rect width={1920} height={1080} fill="url(#classWall)" />
          {/* lousa */}
          <rect x={160} y={170} width={900} height={420} rx={10} fill="#3F5B4F" stroke="#8A6A52" strokeWidth={16} />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={230} y={240 + i * 70} width={[620, 520, 680, 420][i]} height={10} rx={5} fill="rgba(240,240,230,0.35)" />
          ))}
          <text x={230} y={225} fontFamily={FONT.hand} fontSize={42} fill="rgba(240,240,230,0.8)">
            Aula de hoje
          </text>
          {/* janela com luz */}
          <rect x={1260} y={150} width={480} height={520} rx={8} fill="#BFD7DE" stroke="#F3EADF" strokeWidth={18} />
          <line x1={1500} y1={150} x2={1500} y2={670} stroke="#F3EADF" strokeWidth={10} />
          <circle cx={1640} cy={260} r={60} fill="#FFF3D0" opacity={0.7} />
          {/* colegas desfocados ao fundo */}
          <g opacity={0.35} filter="blur(2px)">
            {[260, 520, 1380].map((x, i) => (
              <g key={i}>
                <circle cx={x} cy={640} r={36} fill="#6E5A55" />
                <rect x={x - 46} y={676} width={92} height={110} rx={30} fill="#7C6A84" />
              </g>
            ))}
          </g>
          {/* protagonista na carteira */}
          <Girl x={960} y={1060} scale={1.35} pose="desk" expression={expr} gaze={calm > 0.5 ? 0 : Math.sin(t * 1.3)} seed="c2" />
          <rect x={560} y={830} width={800} height={260} fill="#9C7656" />
          <rect x={560} y={830} width={800} height={18} fill="#B48C69" />
          {/* livro aberto */}
          <g transform="translate(860 800)">
            <path d="M 0 0 L 100 -12 L 100 40 L 0 52 Z" fill="#FBF5EA" />
            <path d="M 0 0 L -100 -12 L -100 40 L 0 52 Z" fill="#F3EADB" />
            {reread > 0 && calm < 0.5 && (
              <g opacity={reread * (1 - calm * 2)} transform={`translate(0 -70) rotate(${frame * 6})`}>
                <path d="M -24 0 A 24 24 0 1 1 0 24" stroke="#B0626A" strokeWidth={6} fill="none" />
                <path d="M 0 24 L -10 14 M 0 24 L -12 30" stroke="#B0626A" strokeWidth={6} strokeLinecap="round" />
              </g>
            )}
          </g>
          {/* pensamentos girando (TDAH) */}
          {kinds.map((k, i) => {
            const a = (i / kinds.length) * Math.PI * 2 + t * (0.9 + (i % 3) * 0.25) * (1 - calm);
            const rr = 210 + Math.sin(t * 2 + i) * 30;
            const cx0 = 960 + Math.cos(a) * rr * 1.4;
            const cy0 = 470 + Math.sin(a) * rr * 0.6;
            // quando acalma, os ícones viram uma fila organizada
            const cx1 = 1290 + (i % 2) * 70;
            const cy1 = 360 + Math.floor(i / 2) * 70;
            const x = cx0 + (cx1 - cx0) * calm;
            const y = cy0 + (cy1 - cy0) * calm;
            return (
              <g key={i} transform={`translate(${x} ${y})`} opacity={orbit * (1 - calm * 0.85)}>
                <circle r={34} fill="rgba(255,250,240,0.85)" />
                <Icon kind={k} s={0.9} />
              </g>
            );
          })}
          {/* prazos perdidos */}
          {late > 0 && (
            <g transform="translate(1500 760) rotate(4)" opacity={late * (1 - calm)}>
              <rect x={-110} y={-80} width={220} height={170} rx={10} fill="#FBF5EA" />
              <rect x={-110} y={-80} width={220} height={38} rx={10} fill="#C97A7A" />
              <text x={0} y={-52} textAnchor="middle" fontFamily={FONT.sans} fontWeight={700} fontSize={22} fill="#FFF">PRAZO</text>
              <text x={0} y={30} textAnchor="middle" fontFamily={FONT.hand} fontWeight={700} fontSize={54} fill="#B0626A">ontem?!</text>
            </g>
          )}
        </svg>
      </Cam>
      {/* post-its: o meu jeito */}
      {[
        {txt: 'uma coisa\npor vez', c: '#F7E08A', x: 260, y: 520, r: -5},
        {txt: 'pausas\ncurtas', c: '#F4B9C4', x: 420, y: 650, r: 4},
        {txt: 'listas ♡', c: '#BFE0C8', x: 1540, y: 520, r: 6},
      ].map((n, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: n.x,
            top: n.y,
            width: 170,
            height: 150,
            background: n.c,
            boxShadow: '0 12px 24px rgba(0,0,0,0.2)',
            transform: `rotate(${n.r}deg) scale(${notesIn[i]})`,
            opacity: notesIn[i],
            fontFamily: FONT.hand,
            fontWeight: 700,
            fontSize: 38,
            color: '#3A2E2A',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            whiteSpace: 'pre-line',
            lineHeight: 1.05,
          }}
        >
          {n.txt}
        </div>
      ))}
      <Rays x={1750} y={120} strength={0.18 + patience * 0.2} angle={155} />
      <Dust seed="c2d" n={25} />
      <Chapter n={2} title="a escola e a minha cabeça" at={0.4} out={at('Eu tenho TDAH') - 0.2} />
    </AbsoluteFill>
  );
};

// ===========================================================================
// 3 · PRIMEIRO EMPREGO
// ===========================================================================
const Street: React.FC<{t: number}> = ({t}) => (
  <svg width={1920} height={1080} style={{position: 'absolute'}}>
    <defs>
      <linearGradient id="morning" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#A9C7D9" />
        <stop offset="0.6" stopColor="#F4D9B8" />
        <stop offset="1" stopColor="#F6C9A0" />
      </linearGradient>
    </defs>
    <rect width={1920} height={1080} fill="url(#morning)" />
    <circle cx={1580} cy={300} r={110} fill="#FFF1D2" opacity={0.85} />
    <g opacity={0.55}>
      <Skyline color="#B8A6B4" lights={false} seed="c3far" base={640} />
    </g>
    {/* prédio do trabalho */}
    <rect x={620} y={250} width={680} height={600} fill="#E6D5C3" />
    <rect x={620} y={250} width={680} height={28} fill="#CDB59D" />
    {Array.from({length: 3}).map((_, r) =>
      Array.from({length: 5}).map((__, c) => <rect key={`${r}${c}`} x={670 + c * 125} y={310 + r * 110} width={80} height={70} rx={4} fill={(r + c) % 2 ? '#AFC5CF' : '#F6DEB1'} />),
    )}
    <rect x={880} y={640} width={160} height={210} rx={8} fill="#7C5A44" />
    <rect x={895} y={655} width={130} height={195} fill={`rgba(255,226,170,${0.5 + 0.3 * Math.sin(t)})`} />
    <rect x={800} y={600} width={320} height={26} rx={6} fill="#C98B6B" />
    {/* árvores e calçada */}
    {[300, 1520, 1760].map((x, i) => (
      <g key={i}>
        <rect x={x - 9} y={640} width={18} height={210} fill="#6B5444" />
        <circle cx={x} cy={600} r={100} fill={i % 2 ? '#93AE88' : '#86A27C'} />
      </g>
    ))}
    <rect y={850} width={1920} height={230} fill="#CDBBA6" />
    <rect y={850} width={1920} height={8} fill="#B9A690" />
  </svg>
);

export const C3: React.FC<SP> = ({sc}) => {
  const t = useT();
  const frame = useCurrentFrame();
  const at = makeAt(sc);
  const d = len(sc);
  const cut = at('Eu lembro') - 0.3;
  const walkX = interpolate(t, [0, cut], [260, 900], clamp);
  return (
    <AbsoluteFill>
      <Shot a={0} b={cut}>
        <Cam dur={cut + 1} s0={1.0} s1={1.12} ox="50% 70%">
          <Street t={t} />
          <svg width={1920} height={1080} style={{position: 'absolute'}}>
            <Girl x={walkX} y={940} scale={0.85} pose="walk" expression="smile" walkSpeed={0.9} seed="c3w" gaze={0.6} />
          </svg>
          <Rays x={1600} y={260} strength={0.3} angle={160} />
          <Bokeh n={10} seed="c3b" color="255,230,190" opacity={0.18} />
        </Cam>
        <div style={{position: 'absolute', left: 0, right: 0, top: 230, textAlign: 'center', opacity: p(t, at('o meu primeiro') - 0.2, at('o meu primeiro') + 0.8)}}>
          <span style={{fontFamily: FONT.serif, fontStyle: 'italic', fontSize: 64, color: '#FFF8EE', textShadow: '0 4px 30px rgba(120,60,20,0.5)'}}>o meu primeiro emprego</span>
        </div>
      </Shot>
      <Shot a={cut} b={d}>
        <Cam dur={d - cut} s0={1.08} s1={1.0}>
          <AbsoluteFill style={{background: 'radial-gradient(ellipse 60% 60% at 50% 45%, #FFE2B8 0%, #F2B78E 45%, #B9708A 100%)'}} />
          <Rays x={960} y={380} strength={0.4} angle={0} />
          <Rays x={960} y={380} strength={0.4} angle={180} />
          <svg width={1920} height={1080} style={{position: 'absolute'}}>
            {/* confete de luz */}
            {Array.from({length: 40}).map((_, i) => {
              const k = ((t - 0.2 + random(`cf${i}`) * 3) % 6) / 6;
              const x = 960 + (random(`cfx${i}`) - 0.5) * 1400;
              const y = 120 + k * 900;
              return (
                <rect
                  key={i}
                  x={x + Math.sin(frame / 10 + i) * 20}
                  y={y}
                  width={10}
                  height={16}
                  rx={2}
                  fill={['#FFF3C9', '#F6B7C8', '#C9B5E8', '#BFE3D0'][i % 4]}
                  opacity={0.8 * (1 - k)}
                  transform={`rotate(${frame * 3 + i * 40} ${x} ${y})`}
                />
              );
            })}
            <Girl x={960} y={1010} scale={1.3} pose={t - cut < (at('você é capaz') - cut) ? 'cheer' : 'stand'} expression="happy" seed="c3c" />
          </svg>
          <Hand text="você é capaz." x={1380} y={430} at={at('você é capaz') - cut + cut} size={78} color="#FFF8EE" rotate={-6} anchor="middle" />
          {/* crachá */}
          <div
            style={{
              position: 'absolute',
              left: 340,
              top: 380,
              width: 300,
              padding: '26px 22px',
              background: '#FFFDF8',
              borderRadius: 18,
              boxShadow: '0 20px 40px rgba(80,30,30,0.3)',
              transform: `rotate(-6deg) translateY(${(1 - p(t, at('construindo'), at('construindo') + 1, easeOut)) * 60}px)`,
              opacity: p(t, at('construindo'), at('construindo') + 1),
              textAlign: 'center',
            }}
          >
            <div style={{width: 60, height: 10, borderRadius: 5, background: '#D9A441', margin: '0 auto 14px'}} />
            <div style={{width: 90, height: 90, borderRadius: 45, background: '#E2B796', margin: '0 auto', border: '8px solid #2A1E1B'}} />
            <div style={{fontFamily: FONT.sans, fontWeight: 800, fontSize: 22, letterSpacing: 3, color: '#5A4A6A', marginTop: 14}}>PRIMEIRO EMPREGO</div>
            <div style={{fontFamily: FONT.hand, fontSize: 34, color: '#B0626A'}}>só meu ♡</div>
          </div>
        </Cam>
      </Shot>
      <Chapter n={3} title="algo só meu" at={0.4} out={cut - 1.2} />
    </AbsoluteFill>
  );
};

// ===========================================================================
// 4 · ANSIEDADE
// ===========================================================================
export const C4: React.FC<SP> = ({sc}) => {
  const t = useT();
  const frame = useCurrentFrame();
  const at = makeAt(sc);
  const d = len(sc);
  const cutDoor = at('Teve dias') - 0.3;
  const back = at('O coração') - 0.3;
  const dark = p(t, at('A ansiedade') - 0.5, at('A ansiedade') + 1.5);
  const relief = p(t, at('Hoje eu sei') - 0.3, at('Hoje eu sei') + 2.5);
  const heart = t > at('O coração') && t < at('Hoje eu sei') ? 1 : 0;
  const beat = heart ? Math.pow(Math.max(0, Math.sin(frame / 3.2)), 8) : 0;
  const big = p(t, at('grande demais') - 0.4, at('grande demais') + 1.2) * (1 - relief);
  const items = ['📚', '🕒', '🏷️'];
  const room = (
    <Cam dur={d} s0={1.0} s1={1.12 - relief * 0.06} ox="50% 55%">
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <defs>
          <linearGradient id="roomDusk" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3B3F5C" />
            <stop offset="1" stopColor="#2A2C40" />
          </linearGradient>
          <linearGradient id="winRain" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#5D6E8C" />
            <stop offset="1" stopColor="#8C8FA8" />
          </linearGradient>
        </defs>
        <rect width={1920} height={1080} fill="url(#roomDusk)" />
        {/* janela com chuva e cidade que "cresce" */}
        <g>
          <rect x={1180} y={160} width={560} height={500} fill="url(#winRain)" />
          <g transform={`translate(1460 660) scale(${1 + big * 0.5}) translate(-1460 -660)`} opacity={0.8}>
            <clipPath id="winClip">
              <rect x={1180} y={160} width={560} height={500} />
            </clipPath>
            <g clipPath="url(#winClip)">
              <Skyline color="#3E4660" seed="c4" base={700} />
            </g>
          </g>
          <rect x={1180} y={160} width={560} height={500} fill="none" stroke="#575A73" strokeWidth={20} />
          <line x1={1460} y1={160} x2={1460} y2={660} stroke="#575A73" strokeWidth={12} />
        </g>
        {/* cama */}
        <rect x={360} y={760} width={1000} height={200} rx={20} fill="#6E6A8C" />
        <rect x={360} y={730} width={1000} height={60} rx={24} fill="#8F8AAE" />
        <rect x={330} y={600} width={60} height={360} rx={12} fill="#4E4A66" />
        <rect x={430} y={680} width={220} height={70} rx={30} fill="#C9C3DA" />
        {/* luminária: luz quente que volta */}
        <circle cx={240} cy={520} r={320} fill={`rgba(255,190,130,${0.06 + relief * 0.25})`} />
        <rect x={210} y={560} width={60} height={200} fill="#4E4A66" />
        <path d="M 180 560 L 300 560 L 270 490 L 210 490 Z" fill={`rgba(255,${200 + relief * 30},150,${0.5 + relief * 0.5})`} />
        <Girl x={860} y={740} scale={1.25} pose="hug" expression={relief > 0.5 ? 'closed' : 'sad'} breathe={heart ? 2.4 : 1} seed="c4" headTilt={relief > 0.5 ? 2 : 8} />
      </svg>
      <Rain n={60} opacity={0.25} />
      {/* escola, trabalho, tudo — girando pesado */}
      {items.map((ic, i) => {
        const k = p(t, at('conciliar') + i * 0.5, at('conciliar') + 0.8 + i * 0.5);
        const a = t * 0.8 + (i * Math.PI * 2) / 3;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 860 + Math.cos(a) * 300 - 40,
              top: 420 + Math.sin(a) * 120 - 40,
              fontSize: 64 + dark * 30,
              opacity: k * (1 - p(t, cutDoor - 0.6, cutDoor)) * 0.9,
              filter: `grayscale(${dark})`,
            }}
          >
            {ic}
          </div>
        );
      })}
    </Cam>
  );
  return (
    <AbsoluteFill style={{background: '#14141F'}}>
      <Shot a={0} b={cutDoor}>{room}</Shot>
      {/* porta fechada, mochila pendurada */}
      <Shot a={cutDoor} b={back}>
        <Cam dur={back - cutDoor + 1} s0={1.12} s1={1.02}>
          <svg width={1920} height={1080} style={{position: 'absolute'}}>
            <rect width={1920} height={1080} fill="#2A2B3E" />
            <rect x={700} y={140} width={520} height={860} rx={8} fill="#4A4760" />
            <rect x={740} y={180} width={440} height={360} rx={6} fill="none" stroke="#3B3950" strokeWidth={6} />
            <rect x={740} y={580} width={440} height={380} rx={6} fill="none" stroke="#3B3950" strokeWidth={6} />
            <circle cx={1170} cy={590} r={16} fill="#C9B37A" />
            {/* luz por baixo da porta */}
            <rect x={700} y={996} width={520} height={8} fill="rgba(255,220,160,0.8)" />
            <rect x={600} y={1000} width={720} height={60} fill="rgba(255,210,150,0.12)" filter="blur(8px)" />
            {/* gancho e mochila */}
            <rect x={540} y={300} width={60} height={12} rx={6} fill="#8A8098" />
            <g transform={`rotate(${Math.sin(t) * 1.5} 570 306)`}>
              <rect x={520} y={300} width={100} height={130} rx={26} fill="#D9A441" />
              <rect x={536} y={360} width={68} height={52} rx={14} fill="#B98632" />
            </g>
          </svg>
          <div style={{position: 'absolute', left: 0, right: 0, top: 220, textAlign: 'center', fontFamily: FONT.serif, fontStyle: 'italic', fontSize: 46, color: 'rgba(230,228,245,0.75)', opacity: p(t, cutDoor + 0.8, cutDoor + 2)}}>
            hoje, não consigo.
          </div>
        </Cam>
      </Shot>
      <Shot a={back} b={d}>{room}</Shot>
      {/* escurecimento das bordas (ansiedade) */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse ${70 - dark * 25 + relief * 30 - beat * 4}% ${65 - dark * 25 + relief * 30 - beat * 4}% at 45% 55%, rgba(0,0,0,0) 40%, rgba(5,5,15,${0.4 + dark * 0.45 - relief * 0.4}) 100%)`,
        }}
      />
      {/* batimento */}
      {heart > 0 && (
        <svg width={1920} height={1080} style={{position: 'absolute', opacity: (1 - relief) * 0.8}}>
          <path
            d={`M 0 940 ${Array.from({length: 24})
              .map((_, i) => {
                const x = i * 90 - ((frame * 6) % 90);
                return `L ${x} 940 L ${x + 20} 940 L ${x + 30} ${900 - (i % 3 === 0 ? 50 : 0)} L ${x + 40} 975 L ${x + 50} 940`;
              })
              .join(' ')}`}
            stroke="rgba(240,150,160,0.7)"
            strokeWidth={4}
            fill="none"
          />
        </svg>
      )}
      <AbsoluteFill style={{background: `rgba(255,170,120,${relief * 0.1})`, mixBlendMode: 'screen'}} />
      <Chapter n={4} title="os dias difíceis" at={0.5} out={at('A ansiedade') - 0.4} />
    </AbsoluteFill>
  );
};

export {Skyline};
