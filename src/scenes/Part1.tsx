import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {C, F} from '../theme';
import {clamp, Drift, easeInOut, easeOut, Person, prog, Tag, useSec, useSpring} from '../components/common';
import {Desk, makeAt, SceneProps, sceneSeconds} from './shared';

const MONTHS = ['JANEIRO', 'FEVEREIRO', 'MARÇO', 'ABRIL', 'MAIO', 'JUNHO', 'JULHO', 'AGOSTO', 'SETEMBRO', 'OUTUBRO', 'NOVEMBRO', 'DEZEMBRO'];

// ===========================================================================
// P1 · Q1 — a manchete (calendário + jornal + plantinha)
// ===========================================================================
export const P1Q1: React.FC<SceneProps> = ({scene}) => {
  const t = useSec();
  const at = makeAt(scene);
  const dur = sceneSeconds(scene);
  const flipStart = 1.8;
  const flipEnd = 9.5;
  const mf = interpolate(t, [flipStart, flipEnd], [0, 11], {...clamp, easing: easeInOut});
  const m = Math.floor(mf);
  const flipP = mf - m;
  const headline = '2026: um ano de mudanças, aprendizados e novas experiências.';
  const h0 = at('2026: um ano');
  const h1 = at('Nem tudo') - 0.3;
  const shown = Math.floor(interpolate(t, [h0, h1], [0, headline.length], clamp));
  const cardS = useSpring(1.6);
  const grow = prog(t, at('crescimento') - 0.8, at('crescimento') + 1.6, easeOut);
  const noteS = useSpring(at('Nem tudo'));
  return (
    <AbsoluteFill>
      <Drift seconds={dur} from={1.02} to={1.08} x={-20}>
        <Desk />
        {/* calendário */}
        <div style={{position: 'absolute', left: 170, top: 250, width: 560, height: 560, perspective: 1600}}>
          <div style={{position: 'absolute', inset: 0, background: '#E9DFCF', borderRadius: 12, boxShadow: '0 30px 60px rgba(0,0,0,0.4)'}} />
          {/* argolas */}
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} style={{position: 'absolute', top: -18, left: 70 + i * 100, width: 18, height: 46, borderRadius: 9, background: '#6E655C', zIndex: 3}} />
          ))}
          {[m + 1, m].map((idx, layer) => {
            const isFront = layer === 1;
            const month = MONTHS[Math.min(11, idx)];
            const rot = isFront && m < 11 ? -flipP * 180 : 0;
            if (idx > 11) return null;
            return (
              <div
                key={`${idx}-${layer}`}
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: C.cream,
                  borderRadius: 12,
                  transformOrigin: 'top center',
                  transform: `rotateX(${rot}deg)`,
                  backfaceVisibility: 'hidden',
                  padding: 36,
                  boxSizing: 'border-box',
                  zIndex: isFront ? 2 : 1,
                }}
              >
                <div style={{fontFamily: F.mono, fontSize: 22, letterSpacing: 6, color: C.terracotta, marginTop: 16}}>2026</div>
                <div style={{fontFamily: F.serif, fontWeight: 700, fontSize: 64, color: C.ink, marginTop: 4}}>{month}</div>
                <div style={{display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 8, marginTop: 22}}>
                  {Array.from({length: 35}).map((_, d) => (
                    <div
                      key={d}
                      style={{
                        height: 44,
                        borderRadius: 6,
                        background: (d * 7 + idx * 3) % 11 === 0 ? 'rgba(200,103,74,0.25)' : 'rgba(42,35,32,0.06)',
                        fontFamily: F.sans,
                        fontSize: 16,
                        color: 'rgba(42,35,32,0.5)',
                        padding: 4,
                        boxSizing: 'border-box',
                      }}
                    >
                      {d < 31 ? d + 1 : ''}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        {/* plantinha (crescimento) */}
        <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
          <g transform="translate(1780 780) scale(0.85)">
            <path d={`M 0 0 C 4 ${-60 * grow}, -6 ${-110 * grow}, 0 ${-170 * grow}`} stroke="#5F7A5E" strokeWidth={8} fill="none" strokeLinecap="round" />
            <ellipse cx={-36 * grow} cy={-90 * grow} rx={38 * grow} ry={16 * grow} fill="#8DA383" transform={`rotate(-30 ${-36 * grow} ${-90 * grow})`} />
            <ellipse cx={38 * grow} cy={-140 * grow} rx={40 * grow} ry={17 * grow} fill="#7E9471" transform={`rotate(25 ${38 * grow} ${-140 * grow})`} />
            <ellipse cx={0} cy={-172 * grow} rx={16 * grow} ry={28 * grow} fill="#9DB58F" />
            <path d="M -70 0 L 70 0 L 55 110 L -55 110 Z" fill="#B4724F" />
            <rect x={-80} y={-12} width={160} height={24} rx={6} fill="#C8835C" />
          </g>
        </svg>
      </Drift>
      {/* cartão da manchete */}
      {cardS > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 830,
            top: 290,
            width: 900,
            background: '#F3EBDD',
            padding: '34px 44px 40px',
            boxShadow: '0 30px 60px rgba(0,0,0,0.4)',
            transform: `translateY(${(1 - cardS) * 80}px) rotate(${1.5 - cardS * 2.5}deg)`,
            opacity: Math.min(1, cardS * 1.5),
          }}
        >
          <div style={{fontFamily: F.mono, fontSize: 18, letterSpacing: 5, color: C.terracotta, borderBottom: '2px solid #1F1A17', paddingBottom: 10}}>
            MANCHETE DO ANO
          </div>
          <div style={{fontFamily: F.serif, fontWeight: 700, fontSize: 56, lineHeight: 1.1, color: '#1F1A17', marginTop: 18, minHeight: 190}}>
            {headline.slice(0, shown)}
            {shown < headline.length ? <span style={{color: C.terracotta}}>▍</span> : null}
          </div>
          {noteS > 0.01 && (
            <div
              style={{
                fontFamily: F.hand,
                fontWeight: 700,
                fontSize: 40,
                color: C.tealDeep,
                marginTop: 10,
                opacity: noteS,
                transform: `translateX(${(1 - noteS) * 30}px)`,
              }}
            >
              (nem tudo saiu como o planejado… mas fez a gente crescer)
            </div>
          )}
        </div>
      )}
    </AbsoluteFill>
  );
};

// ===========================================================================
// P1 · Q2 — o que era difícil (caderno com checklist + relógio)
// ===========================================================================
const Check: React.FC<{p: number}> = ({p}) => (
  <svg width={48} height={48} viewBox="0 0 48 48" style={{flexShrink: 0}}>
    <rect x={3} y={3} width={42} height={42} rx={8} fill="none" stroke={C.inkSoft} strokeWidth={3} />
    <path d="M11 25 L21 34 L38 13" fill="none" stroke={C.terracotta} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={50} strokeDashoffset={50 * (1 - p)} />
  </svg>
);

export const P1Q2: React.FC<SceneProps> = ({scene}) => {
  const t = useSec();
  const at = makeAt(scene);
  const dur = sceneSeconds(scene);
  const frame = useCurrentFrame();
  const items = [
    {txt: 'organizar melhor o tempo', phrase: 'organizar melhor'},
    {txt: 'lidar com responsabilidades', phrase: 'lidar com'},
    {txt: 'ter mais iniciativa', phrase: 'iniciativa'},
  ];
  const easier = at('mais fáceis');
  const tries = [
    {txt: 'tentativa 1', ok: false, phrase: 'percebe'},
    {txt: 'tentativa 2', ok: false, phrase: 'pratica'},
    {txt: 'tentativa 3', ok: true, phrase: 'primeira tentativa'},
  ];
  const nb = useSpring(1.5, {damping: 18, mass: 1, stiffness: 90});
  const tick = Math.floor(frame / 30);
  return (
    <AbsoluteFill>
      <Desk />
      <Drift seconds={dur} from={1} to={1.05} y={-10}>
        {/* relógio de mesa */}
        <svg width={1920} height={1080} style={{position: 'absolute'}}>
          <g transform="translate(1710 330)">
            <circle r={110} fill={C.cream} stroke="#3B2F2A" strokeWidth={12} />
            {Array.from({length: 12}).map((_, i) => (
              <line key={i} x1={0} y1={-88} x2={0} y2={-72} stroke="#3B2F2A" strokeWidth={5} transform={`rotate(${i * 30})`} />
            ))}
            <line x1={0} y1={0} x2={0} y2={-55} stroke="#2A2320" strokeWidth={8} strokeLinecap="round" transform={`rotate(${t * 8})`} />
            <line x1={0} y1={0} x2={0} y2={-80} stroke="#2A2320" strokeWidth={5} strokeLinecap="round" transform={`rotate(${tick * 6 * 5})`} />
            <line x1={0} y1={10} x2={0} y2={-86} stroke={C.terracotta} strokeWidth={2.5} transform={`rotate(${tick * 6 * 10})`} />
            <circle r={9} fill={C.terracotta} />
          </g>
        </svg>
        {/* caderno */}
        <div
          style={{
            position: 'absolute',
            left: 200,
            top: 250,
            width: 1380,
            height: 600,
            transform: `translateY(${(1 - nb) * 400}px) rotate(${-2 + (1 - nb) * 6}deg)`,
            display: 'flex',
            boxShadow: '0 40px 80px rgba(0,0,0,0.45)',
          }}
        >
          {[0, 1].map((pg) => (
            <div
              key={pg}
              style={{
                flex: 1,
                background: `repeating-linear-gradient(180deg, ${C.cream} 0px, ${C.cream} 55px, #C9D6DD 55px, #C9D6DD 57px)`,
                position: 'relative',
                borderRadius: pg ? '0 10px 10px 0' : '10px 0 0 10px',
                padding: '40px 50px 30px 80px',
                boxSizing: 'border-box',
                borderLeft: pg ? '2px solid #CDB9A0' : undefined,
              }}
            >
              <div style={{position: 'absolute', left: 56, top: 0, bottom: 0, width: 2, background: 'rgba(200,103,74,0.45)'}} />
              {pg === 0 ? (
                <>
                  <div style={{fontFamily: F.hand, fontWeight: 700, fontSize: 54, color: C.ink, lineHeight: '57px'}}>
                    No começo do ano era difícil:
                  </div>
                  {items.map((it, i) => {
                    const a = at(it.phrase);
                    const app = prog(t, a - 0.6, a - 0.1);
                    const chk = prog(t, a + 0.4, a + 0.9);
                    return (
                      <div key={i} style={{display: 'flex', alignItems: 'center', gap: 18, marginTop: i === 0 ? 40 : 30, opacity: app, transform: `translateX(${(1 - app) * 20}px)`}}>
                        <Check p={chk} />
                        <span style={{fontFamily: F.hand, fontWeight: 500, fontSize: 52, color: C.ink}}>{it.txt}</span>
                      </div>
                    );
                  })}
                  {/* barra difícil → mais fácil */}
                  <div style={{marginTop: 44, opacity: prog(t, easier - 0.8, easier - 0.2)}}>
                    <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: F.hand, fontSize: 36, color: C.inkSoft}}>
                      <span>difícil</span>
                      <span>um pouco mais fácil</span>
                    </div>
                    <div style={{height: 14, background: 'rgba(42,35,32,0.12)', borderRadius: 7, marginTop: 6, position: 'relative'}}>
                      <div
                        style={{
                          position: 'absolute',
                          left: 0,
                          top: 0,
                          bottom: 0,
                          width: `${interpolate(prog(t, easier - 0.2, easier + 1.4, easeInOut), [0, 1], [8, 72])}%`,
                          background: `linear-gradient(90deg, ${C.terracotta}, ${C.amber}, ${C.sage})`,
                          borderRadius: 7,
                        }}
                      />
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div style={{fontFamily: F.hand, fontWeight: 700, fontSize: 54, color: C.ink, lineHeight: '57px'}}>Como melhorou?</div>
                  <div style={{fontFamily: F.hand, fontSize: 46, color: C.tealDeep, marginTop: 30, opacity: prog(t, at('percebe') - 0.6, at('percebe'))}}>
                    praticando + não desistindo
                  </div>
                  {tries.map((tr, i) => {
                    const a = at(tr.phrase);
                    const app = prog(t, a - 0.5, a);
                    const mark = prog(t, a + 0.2, a + 0.6);
                    return (
                      <div key={i} style={{display: 'flex', alignItems: 'center', gap: 20, marginTop: 26, opacity: app}}>
                        <span style={{fontFamily: F.hand, fontSize: 48, color: C.ink, position: 'relative'}}>
                          {tr.txt}
                          {!tr.ok && (
                            <span style={{position: 'absolute', left: -4, right: -4, top: '52%', height: 4, background: C.terracotta, transformOrigin: 'left', transform: `scaleX(${mark})`}} />
                          )}
                        </span>
                        <span style={{fontFamily: F.hand, fontWeight: 700, fontSize: 52, color: tr.ok ? C.sageDeep : C.terracotta, opacity: mark}}>
                          {tr.ok ? '✓ deu!' : '✗'}
                        </span>
                      </div>
                    );
                  })}
                </>
              )}
            </div>
          ))}
        </div>
        {/* lápis */}
        <svg width={1920} height={1080} style={{position: 'absolute'}}>
          <g transform={`translate(${1560 + Math.sin(t * 2) * 6} 870) rotate(-18)`}>
            <rect x={0} y={0} width={300} height={26} rx={4} fill={C.amber} />
            <rect x={280} y={0} width={34} height={26} fill="#E7A2A0" />
            <polygon points="0,0 -40,13 0,26" fill="#E9CFA8" />
            <polygon points="-28,9 -40,13 -28,17" fill="#2A2320" />
          </g>
        </svg>
      </Drift>
    </AbsoluteFill>
  );
};

// ===========================================================================
// P1 · Q3 — mudanças inesperadas (corredor da escola + notificações)
// ===========================================================================
const Corridor: React.FC<{split: number}> = ({split}) => {
  const vx = 960;
  const vy = 520;
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      <defs>
        <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#B9A58B" />
          <stop offset="1" stopColor="#8E7962" />
        </linearGradient>
        <radialGradient id="endLight">
          <stop offset="0" stopColor="#FFF0CF" />
          <stop offset="1" stopColor="#F2C88E" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={1920} height={1080} fill="#D8C6A9" />
      {/* teto */}
      <polygon points={`0,0 1920,0 ${vx + 160},${vy - 120} ${vx - 160},${vy - 120}`} fill="#E8DCC6" />
      {/* chão */}
      <polygon points={`0,1080 1920,1080 ${vx + 160},${vy + 120} ${vx - 160},${vy + 120}`} fill="url(#floor)" />
      {/* parede esquerda e direita */}
      <polygon points={`0,0 ${vx - 160},${vy - 120} ${vx - 160},${vy + 120} 0,1080`} fill="#C9B391" />
      <polygon points={`1920,0 ${vx + 160},${vy - 120} ${vx + 160},${vy + 120} 1920,1080`} fill="#BFA886" />
      {/* armários */}
      {Array.from({length: 7}).map((_, i) => {
        const k1 = i / 7;
        const k2 = (i + 0.85) / 7;
        const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
        const xL1 = lerp(0, vx - 160, k1);
        const xL2 = lerp(0, vx - 160, k2);
        const top1 = lerp(250, vy - 60, k1);
        const top2 = lerp(250, vy - 60, k2);
        const bot1 = lerp(1000, vy + 110, k1);
        const bot2 = lerp(1000, vy + 110, k2);
        const xR1 = 1920 - xL1;
        const xR2 = 1920 - xL2;
        return (
          <g key={i}>
            <polygon points={`${xL1},${top1} ${xL2},${top2} ${xL2},${bot2} ${xL1},${bot1}`} fill={i % 2 ? '#5F7A5E' : '#6E8A6C'} stroke="#3E523E" strokeWidth={2} />
            <polygon points={`${xR1},${top1} ${xR2},${top2} ${xR2},${bot2} ${xR1},${bot1}`} fill={i % 3 === 1 ? '#C97B3A' : '#4F7C80'} stroke="#2F5559" strokeWidth={2} />
          </g>
        );
      })}
      {/* luz no fim */}
      <rect x={vx - 160} y={vy - 120} width={320} height={240} fill="#F7E3BD" />
      <circle cx={vx} cy={vy} r={260} fill="url(#endLight)" opacity={0.7} />
      {/* luminárias */}
      {[0.15, 0.35, 0.55, 0.72].map((k, i) => {
        const y = 0 + (vy - 120) * k;
        const w = 300 * (1 - k) + 40;
        return <rect key={i} x={vx - w / 2} y={y + 20 * (1 - k)} width={w} height={14 * (1 - k) + 4} rx={4} fill="#FFF6E0" opacity={0.9} />;
      })}
      {/* caminhos se abrindo no chão */}
      <path
        d={`M ${vx} 1080 C ${vx} 900, ${vx - 40} 800, ${vx - 120} ${vy + 120}`}
        stroke={C.amber}
        strokeWidth={10}
        strokeDasharray="30 22"
        fill="none"
        opacity={split}
        strokeDashoffset={-split * 100}
      />
      <path
        d={`M ${vx} 1080 C ${vx} 900, ${vx + 40} 800, ${vx + 120} ${vy + 120}`}
        stroke={C.sky}
        strokeWidth={10}
        strokeDasharray="30 22"
        fill="none"
        opacity={split}
        strokeDashoffset={-split * 100}
      />
    </svg>
  );
};

export const P1Q3: React.FC<SceneProps> = ({scene}) => {
  const t = useSec();
  const at = makeAt(scene);
  const dur = sceneSeconds(scene);
  const split = prog(t, at('caminhos diferentes') - 0.6, at('caminhos diferentes') + 1.2);
  const people = [
    {x: 700, v: 18, y: 860, s: 0.75, c: '#3B2F2A'},
    {x: 1250, v: -14, y: 900, s: 0.85, c: '#2E2622'},
    {x: 880, v: 8, y: 700, s: 0.45, c: '#4E3E35'},
    {x: 1050, v: -6, y: 690, s: 0.42, c: '#43352E'},
  ];
  const cards = [
    {txt: 'Novas responsabilidades', phrase: 'Novas responsabilidades', x: 420, y: 330, r: -4, bg: C.cream},
    {txt: 'Oportunidades', phrase: 'oportunidades', x: 1500, y: 380, r: 3, bg: C.sky},
    {txt: 'Pessoas novas', phrase: 'pessoas', x: 500, y: 560, r: 2, bg: '#D7E3D0'},
    {txt: 'Outro jeito de enxergar as coisas', phrase: 'enxergar', x: 1400, y: 600, r: -2, bg: C.cream},
  ];
  const ping = useSpring(at('sem aviso') - 0.3, {damping: 10, mass: 0.6, stiffness: 150});
  return (
    <AbsoluteFill>
      <Drift seconds={dur} from={1.0} to={1.12}>
        <Corridor split={split} />
        <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
          {people.map((p, i) => (
            <Person key={i} x={p.x + p.v * t * 3} y={p.y} scale={p.s} color={p.c} phase={i} flip={p.v < 0} bag={i % 2 === 0} hair={i === 1 ? 'long' : 'short'} />
          ))}
        </svg>
      </Drift>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(22,18,15,0.55) 0%, rgba(22,18,15,0) 30%)'}} />
      {/* notificação "sem aviso" */}
      {ping > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 290,
            transform: `translate(-50%, ${(1 - ping) * -60}px)`,
            opacity: Math.min(1, ping * 1.5) * (1 - prog(t, at('Novas') + 2.6, at('Novas') + 3.2)),
            background: 'rgba(250,243,230,0.95)',
            borderRadius: 22,
            padding: '16px 28px',
            display: 'flex',
            gap: 16,
            alignItems: 'center',
            boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
            fontFamily: F.sans,
          }}
        >
          <div style={{width: 46, height: 46, borderRadius: 12, background: C.terracotta, color: C.cream, fontWeight: 800, fontSize: 28, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>!</div>
          <div>
            <div style={{fontWeight: 700, fontSize: 26, color: C.ink}}>A vida (sem aviso prévio)</div>
            <div style={{fontSize: 22, color: C.inkSoft}}>Você tem 4 mudanças novas</div>
          </div>
        </div>
      )}
      {cards.map((c, i) => (
        <Tag key={i} x={c.x} y={c.y} at={at(c.phrase) - 0.15} bg={c.bg} rotate={c.r} size={36}>
          {c.txt}
        </Tag>
      ))}
    </AbsoluteFill>
  );
};

// ===========================================================================
// P1 · Q4 — quando o plano não sai como planejado (Plano A → Plano B)
// ===========================================================================
export const P1Q4: React.FC<SceneProps> = ({scene}) => {
  const t = useSec();
  const at = makeAt(scene);
  const dur = sceneSeconds(scene);
  const drawA = prog(t, 1.6, 3.2, easeInOut);
  const block = useSpring(at('nem tudo depende') - 0.2, {damping: 10, mass: 0.7, stiffness: 140});
  const drawB = prog(t, at('mudar a estratégia') - 0.2, at('mudar a estratégia') + 1.6, easeInOut);
  const loadStart = at('recomeçar') - 0.3;
  const loadP = interpolate(t, [loadStart, loadStart + 1.2, loadStart + 1.5, loadStart + 3.8], [0, 0.37, 0.05, 1], clamp);
  const pathA = 'M 300 620 C 520 470, 760 470, 960 600 S 1380 720, 1600 560';
  const pathB = 'M 300 620 C 480 820, 760 860, 980 820 S 1420 760, 1600 560';
  return (
    <AbsoluteFill>
      <Desk tone="cool" />
      <AbsoluteFill style={{transform: 'translateY(-34px) scale(0.86)', transformOrigin: '50% 30%'}}>
      <Drift seconds={dur} from={1} to={1.05}>
        {/* folha grande */}
        <div style={{position: 'absolute', left: 160, top: 260, width: 1600, height: 700, background: C.cream, borderRadius: 6, boxShadow: '0 30px 70px rgba(0,0,0,0.45)', transform: 'rotate(-0.8deg)'}} />
        <svg width={1920} height={1080} style={{position: 'absolute'}}>
          <g transform="rotate(-0.8 960 600)">
            {/* grade de papel milimetrado */}
            {Array.from({length: 32}).map((_, i) => (
              <line key={`v${i}`} x1={160 + i * 50} y1={260} x2={160 + i * 50} y2={960} stroke="#D9E3E6" strokeWidth={1.5} />
            ))}
            {Array.from({length: 14}).map((_, i) => (
              <line key={`h${i}`} x1={160} y1={260 + i * 50} x2={1760} y2={260 + i * 50} stroke="#D9E3E6" strokeWidth={1.5} />
            ))}
            {/* início e objetivo */}
            <circle cx={300} cy={620} r={22} fill={C.tealDeep} />
            <text x={300} y={690} textAnchor="middle" fontFamily={F.hand} fontSize={40} fill={C.ink}>eu</text>
            <g transform="translate(1600 560)">
              <path d="M0 0 L0 -90" stroke={C.ink} strokeWidth={6} />
              <path d="M0 -90 L60 -72 L0 -54 Z" fill={C.terracotta} />
              <text x={0} y={60} textAnchor="middle" fontFamily={F.hand} fontWeight={700} fontSize={42} fill={C.ink}>objetivo</text>
            </g>
            {/* plano A */}
            <path d={pathA} stroke={C.ink} strokeWidth={8} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - drawA} />
            <text x={720} y={450} fontFamily={F.hand} fontWeight={700} fontSize={48} fill={C.ink} opacity={drawA}>
              Plano A
            </text>
            {/* bloqueio */}
            {block > 0.01 && (
              <g transform={`translate(960 600) scale(${block})`}>
                <circle r={62} fill={C.terracotta} />
                <path d="M -28 -28 L 28 28 M 28 -28 L -28 28" stroke={C.cream} strokeWidth={14} strokeLinecap="round" />
              </g>
            )}
            {block > 0.5 && (
              <text x={1040} y={520} fontFamily={F.hand} fontSize={38} fill={C.terracotta} opacity={prog(t, at('nem tudo depende') + 0.3, at('nem tudo depende') + 0.8)}>
                (imprevisto que não depende da gente)
              </text>
            )}
            {/* plano B */}
            <path d={pathB} stroke={C.tealDeep} strokeWidth={8} strokeDasharray="22 16" fill="none" strokeLinecap="round" opacity={drawB > 0 ? 1 : 0} />
            <path d={pathB} stroke={C.cream} strokeWidth={12} fill="none" pathLength={1} strokeDasharray="1" strokeDashoffset={-drawB} />
            <text x={850} y={900} fontFamily={F.hand} fontWeight={700} fontSize={48} fill={C.tealDeep} opacity={drawB}>
              Plano B
            </text>
          </g>
        </svg>
      </Drift>
      <Tag x={420} y={420} at={at('paciência') - 0.1} bg="#F6D6A0" rotate={-5} size={34}>
        ⏳ paciência
      </Tag>
      <Tag x={1480} y={880} at={at('mudar a estratégia') - 0.1} bg="#D7E3D0" rotate={4} size={34}>
        ↻ mudar a estratégia
      </Tag>
      </AbsoluteFill>
      {/* barra de recomeço */}
      {loadP > 0 && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 205,
            transform: 'translateX(-50%)',
            width: 640,
            background: 'rgba(22,18,15,0.88)',
            borderRadius: 18,
            padding: '20px 28px',
            fontFamily: F.mono,
            color: C.cream,
            opacity: prog(t, loadStart - 0.2, loadStart + 0.2) * (1 - prog(t, dur - 0.6, dur)),
            boxShadow: '0 20px 40px rgba(0,0,0,0.35)',
          }}
        >
          <div style={{fontSize: 24, display: 'flex', justifyContent: 'space-between'}}>
            <span>{t < loadStart + 1.35 ? 'carregando plano…' : 'recomeçando (faz parte)…'}</span>
            <span>{Math.round(loadP * 100)}%</span>
          </div>
          <div style={{height: 12, borderRadius: 6, background: 'rgba(255,255,255,0.15)', marginTop: 12}}>
            <div style={{height: 12, borderRadius: 6, width: `${loadP * 100}%`, background: loadP >= 1 ? C.sage : C.amber}} />
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
