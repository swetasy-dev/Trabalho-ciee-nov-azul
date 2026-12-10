import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {C, F} from '../theme';
import {clamp, Drift, easeInOut, easeOut, Person, prog, Tag, useSec, useSpring} from '../components/common';
import {makeAt, SceneProps, sceneSeconds} from './shared';

// ===========================================================================
// P2 · Q1 — o plano deu errado: respirar + GPS recalculando
// ===========================================================================
export const P2Q1: React.FC<SceneProps> = ({scene}) => {
  const t = useSec();
  const at = makeAt(scene);
  const dur = sceneSeconds(scene);
  const breathEnd = at('Um plano dar errado') - 0.2;
  const breathOut = prog(t, breathEnd - 0.4, breathEnd + 0.4, easeInOut);
  const cycle = Math.sin(((t - 1.6) / 3.2) * Math.PI * 2 - Math.PI / 2) * 0.5 + 0.5;
  const breathR = 140 + cycle * 110;
  const mapIn = prog(t, breathEnd - 0.2, breathEnd + 0.8);
  const drawMain = prog(t, breathEnd, breathEnd + 1.4, easeInOut);
  const block = useSpring(at('dar errado') + 0.3, {damping: 9, mass: 0.6, stiffness: 160});
  const recalc = at('analisar');
  const alts = prog(t, at('procurar alternativas') - 0.2, at('procurar alternativas') + 1.0);
  const newRoute = prog(t, at('tentar de outra') - 0.3, at('tentar de outra') + 1.6, easeInOut);
  const goalPulse = 1 + Math.sin(t * 4) * 0.06;
  const mainPath = 'M 380 860 L 380 640 L 960 640 L 960 380 L 1540 380';
  const altPath1 = 'M 380 640 L 380 300 L 1540 300 L 1540 380';
  const altPath2 = 'M 380 860 L 1240 860 L 1240 520 L 1540 520 L 1540 380';
  const finalPath = 'M 380 860 L 1240 860 L 1240 520 L 1540 520 L 1540 380';
  const frame = useCurrentFrame();
  const dots = '.'.repeat(1 + (Math.floor(frame / 10) % 3));
  return (
    <AbsoluteFill style={{background: '#E6DCCB'}}>
      {/* mapa */}
      <AbsoluteFill style={{opacity: mapIn}}>
        <Drift seconds={dur} from={1.04} to={1.0}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <rect width={1920} height={1080} fill="#EDE3D2" />
            {/* quarteirões */}
            {Array.from({length: 6}).map((_, r) =>
              Array.from({length: 10}).map((__, c) => (
                <rect key={`${r}-${c}`} x={70 + c * 190} y={150 + r * 160} width={150} height={120} rx={14} fill={(r * 3 + c) % 7 === 0 ? '#C7D3BC' : '#DCCFB9'} />
              )),
            )}
            {/* rio */}
            <path d="M 0 990 C 400 940, 700 1060, 1100 990 S 1700 950, 1920 1000" stroke="#A9C3C4" strokeWidth={60} fill="none" />
            {/* rotas alternativas */}
            <path d={altPath1} stroke={C.teal} strokeWidth={10} strokeDasharray="18 14" fill="none" opacity={alts * 0.7} />
            <path d={altPath2} stroke={C.teal} strokeWidth={10} strokeDasharray="18 14" fill="none" opacity={alts * 0.7} />
            {/* rota principal */}
            <path d={mainPath} stroke={C.amberDeep} strokeWidth={16} fill="none" strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - drawMain} opacity={1 - newRoute * 0.6} />
            {/* nova rota */}
            <path d={finalPath} stroke={C.tealDeep} strokeWidth={18} fill="none" strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - newRoute} />
            {/* bloqueio */}
            {block > 0.01 && (
              <g transform={`translate(960 510) scale(${block})`}>
                <rect x={-80} y={-34} width={160} height={68} rx={12} fill={C.terracotta} />
                {[-50, -10, 30].map((x) => (
                  <rect key={x} x={x} y={-34} width={22} height={68} fill={C.cream} transform="skewX(-20)" />
                ))}
              </g>
            )}
            {/* início */}
            <circle cx={380} cy={860} r={26} fill={C.ink} />
            <circle cx={380} cy={860} r={12} fill={C.cream} />
            {/* objetivo */}
            <g transform={`translate(1540 380) scale(${goalPulse})`}>
              <path d="M 0 0 C -50 -60, -50 -120, 0 -120 C 50 -120, 50 -60, 0 0 Z" fill={C.terracotta} />
              <circle cx={0} cy={-80} r={18} fill={C.cream} />
            </g>
            <text x={1540} y={440} textAnchor="middle" fontFamily={F.sans} fontWeight={800} fontSize={30} letterSpacing={3} fill={C.ink}>
              OBJETIVO
            </text>
          </svg>
        </Drift>
      </AbsoluteFill>
      {/* aviso do GPS */}
      {t > recalc - 0.3 && (
        <div
          style={{
            position: 'absolute',
            right: 110,
            bottom: 190,
            background: 'rgba(22,18,15,0.9)',
            color: C.cream,
            borderRadius: 20,
            padding: '18px 26px',
            fontFamily: F.sans,
            opacity: prog(t, recalc - 0.3, recalc + 0.2),
            boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
          }}
        >
          <div style={{fontSize: 18, fontFamily: F.mono, color: C.amber, letterSpacing: 3}}>GPS DA VIDA</div>
          <div style={{fontSize: 32, fontWeight: 700, marginTop: 4}}>
            {newRoute > 0.95 ? 'Nova rota encontrada ✓' : alts > 0.5 ? 'Procurando alternativas' + dots : 'Recalculando rota' + dots}
          </div>
          <div style={{fontSize: 22, opacity: 0.75, marginTop: 2}}>O objetivo continua o mesmo.</div>
        </div>
      )}
      {/* respiração */}
      {breathOut < 1 && (
        <AbsoluteFill style={{background: `rgba(30,42,44,${1 - breathOut})`, justifyContent: 'center', alignItems: 'center', opacity: 1 - breathOut}}>
          <div
            style={{
              width: breathR * 2,
              height: breathR * 2,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(141,163,131,0.55), rgba(79,124,128,0.25) 60%, rgba(79,124,128,0) 72%)',
              border: '2px solid rgba(250,243,230,0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: prog(t, 1.3, 2.0),
            }}
          >
            <span style={{fontFamily: F.serif, fontStyle: 'italic', fontSize: 52, color: C.cream}}>{cycle > 0.5 ? 'inspira…' : 'expira…'}</span>
          </div>
          <div style={{position: 'absolute', bottom: 230, fontFamily: F.sans, fontSize: 28, color: C.paperDark, opacity: prog(t, at('parar de achar'), at('parar de achar') + 0.6)}}>
            não, não acabou tudo.
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ===========================================================================
// P2 · Q2 — sair da zona de conforto: um passo de cada vez
// ===========================================================================
export const P2Q2: React.FC<SceneProps> = ({scene}) => {
  const t = useSec();
  const at = makeAt(scene);
  const dur = sceneSeconds(scene);
  const frame = useCurrentFrame();
  const shake = t > at('inseguro') - 0.2 && t < at('Mas, se') ? Math.sin(frame * 1.7) * 2 : 0;
  const prepStart = at('completamente preparado') - 0.4;
  const prepP = interpolate(t, [prepStart, prepStart + 1.5, at('talvez nunca') + 1.2], [0, 0.97, 0.99], clamp);
  const stepStart = at('um passo de cada vez') - 0.2;
  const steps = 5;
  const stepDur = 0.75;
  const stepFloat = interpolate(t, [stepStart, stepStart + steps * stepDur], [0, steps], clamp);
  const curStep = Math.floor(stepFloat);
  const stepFrac = stepFloat - curStep;
  // posições da escada
  const sx0 = 760;
  const sy0 = 860;
  const sw = 130;
  const sh = 70;
  const lift = Math.sin(stepFrac * Math.PI) * 26;
  const px = interpolate(t, [1.6, stepStart], [520, 640], clamp) + stepFloat * sw + (stepFloat > 0 ? 60 : 0);
  const py = sy0 - Math.min(steps, stepFloat) * sh - (stepFloat > 0 && stepFloat < steps ? lift : 0);
  const walking = stepFloat > 0 && stepFloat < steps;
  const helpS = useSpring(at('pedir ajuda') - 0.2);
  const learnS = useSpring(at('aprender durante'));
  const zone = useSpring(1.4);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #F3D9B4 0%, #EBC9A0 55%, #D9B48A 100%)'}}>
      <Drift seconds={dur} from={1.04} to={1.0} x={-30}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <g transform="translate(40 -110)">
          {/* sol */}
          <circle cx={1600} cy={260} r={120} fill="#FFE7B8" opacity={0.85} />
          {/* chão */}
          <rect x={0} y={860} width={1920} height={220} fill="#B98F68" />
          {/* zona de conforto */}
          <g transform={`translate(560 860) scale(${zone})`}>
            <ellipse cx={0} cy={0} rx={250} ry={60} fill="rgba(79,124,128,0.25)" stroke={C.tealDeep} strokeWidth={4} strokeDasharray="16 12" />
            {/* sofazinho */}
            <g transform="translate(-130 -10)">
              <rect x={-70} y={-70} width={140} height={60} rx={20} fill="#7C9A9C" />
              <rect x={-80} y={-40} width={160} height={42} rx={14} fill="#8FB0B2" />
              <rect x={-90} y={-60} width={26} height={60} rx={12} fill="#7C9A9C" />
              <rect x={64} y={-60} width={26} height={60} rx={12} fill="#7C9A9C" />
            </g>
            <text x={0} y={52} textAnchor="middle" fontFamily={F.hand} fontWeight={700} fontSize={40} fill={C.tealDeep}>
              zona de conforto
            </text>
          </g>
          {/* escada */}
          {Array.from({length: steps}).map((_, i) => {
            const vis = prog(t, stepStart - 1.2 + i * 0.12, stepStart - 0.6 + i * 0.12);
            return (
              <g key={i} opacity={vis} transform={`translate(0 ${(1 - vis) * 30})`}>
                <rect x={sx0 + i * sw} y={sy0 - (i + 1) * sh} width={sw * (steps - i) + 40} height={sh} fill={i % 2 ? '#E8A35A' : '#D99550'} />
                <rect x={sx0 + i * sw} y={sy0 - (i + 1) * sh} width={sw * (steps - i) + 40} height={8} fill="#F6C88E" />
              </g>
            );
          })}
          {/* platô: o novo */}
          <rect x={sx0 + (steps - 1) * sw} y={sy0 - steps * sh} width={1200} height={steps * sh + 400} fill="#D99550" opacity={prog(t, stepStart - 0.8, stepStart - 0.2)} />
          <rect x={sx0 + (steps - 1) * sw} y={sy0 - steps * sh} width={1200} height={8} fill="#F6C88E" opacity={prog(t, stepStart - 0.8, stepStart - 0.2)} />
          {/* topo: o novo */}
          <g opacity={prog(t, stepStart - 0.6, stepStart)}>
            <rect x={sx0 + steps * sw + 220} y={sy0 - steps * sh - 120} width={8} height={120} fill={C.ink} />
            <path d={`M ${sx0 + steps * sw + 228} ${sy0 - steps * sh - 120} l 90 24 l -90 24 Z`} fill={C.terracotta} />
            <text x={sx0 + steps * sw + 160} y={sy0 - steps * sh + 70} fontFamily={F.hand} fontWeight={700} fontSize={48} fill={C.ink}>
              o novo
            </text>
          </g>
          {/* amigo ajudando */}
          {helpS > 0.01 && (
            <g opacity={Math.min(1, helpS * 1.4)}>
              <Person x={sx0 + steps * sw + 90} y={sy0 - steps * sh} scale={0.95} color="#4F7C80" walking={false} hair="long" flip />
              <rect x={sx0 + steps * sw + 90 - 70 * helpS} y={sy0 - steps * sh - 140} width={70 * helpS} height={14} rx={7} fill="#4F7C80" />
            </g>
          )}
          {/* protagonista */}
          <g transform={`translate(${shake} 0)`}>
            <Person x={px} y={py} scale={0.95} color={C.ink} walking={walking || (t > 1.6 && t < stepStart)} bag speed={0.9} />
          </g>
          </g>
        </svg>
      </Drift>
      {/* medidor "preparado" */}
      {t > prepStart - 0.3 && (
        <div
          style={{
            position: 'absolute',
            right: 120,
            top: 280,
            width: 520,
            background: 'rgba(22,18,15,0.86)',
            borderRadius: 18,
            padding: '18px 26px',
            fontFamily: F.mono,
            color: C.cream,
            opacity: prog(t, prepStart - 0.3, prepStart + 0.2) * (1 - prog(t, stepStart, stepStart + 0.6)),
          }}
        >
          <div style={{fontSize: 22, display: 'flex', justifyContent: 'space-between'}}>
            <span>100% preparado?</span>
            <span>{Math.floor(prepP * 100)}%</span>
          </div>
          <div style={{height: 12, borderRadius: 6, background: 'rgba(255,255,255,0.15)', marginTop: 12}}>
            <div style={{height: 12, borderRadius: 6, width: `${prepP * 100}%`, background: C.amber}} />
          </div>
          <div style={{fontFamily: F.sans, fontSize: 20, opacity: 0.7, marginTop: 10}}>(spoiler: esse 1% nunca chega)</div>
        </div>
      )}
      <Tag x={400} y={330} at={at('normal ficar inseguro') - 0.2} bg={C.cream} rotate={-3} size={32}>
        insegurança é normal
      </Tag>
      {learnS > 0.01 && (
        <div style={{position: 'absolute', left: 130, top: 470, fontFamily: F.hand, fontWeight: 700, fontSize: 46, color: C.tealDeep, opacity: learnS, transform: `rotate(-3deg) translateY(${(1 - learnS) * 20}px)`}}>
          aprendendo no caminho →
        </div>
      )}
      <Tag x={1600} y={560} at={at('pedir ajuda')} bg="#D7E3D0" rotate={3} size={32}>
        🤝 pedir ajuda também vale
      </Tag>
    </AbsoluteFill>
  );
};

// ===========================================================================
// P2 · Q3 — decidir sem todas as informações (estrada com neblina)
// ===========================================================================
const RoadSign: React.FC<{t: number; at: number; side: 1 | -1; label: string; color: string; depth?: number}> = ({t, at, side, label, color, depth = 1}) => {
  // a placa vem do horizonte e fica parada ao lado da estrada
  const k = prog(t, at - 0.6, at + 1.0, easeOut) * depth;
  if (t < at - 0.6) return null;
  const x = 960 + side * (60 + k * 560);
  const y = 560 + k * 140;
  const s = 0.15 + k * 0.85;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -100%) scale(${s})`,
        transformOrigin: 'bottom center',
        opacity: Math.min(1, k * 2),
        filter: `blur(${(depth - k) * 4}px)`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      <div
        style={{
          background: color,
          color: C.night,
          fontFamily: F.sans,
          fontWeight: 800,
          fontSize: 34,
          padding: '18px 28px',
          borderRadius: 12,
          border: `5px solid ${C.cream}`,
          whiteSpace: 'nowrap',
          boxShadow: '0 0 40px rgba(255,220,150,0.25)',
        }}
      >
        {label}
      </div>
      <div style={{width: 12, height: 160, background: '#BDB2A2'}} />
    </div>
  );
};

export const P2Q3: React.FC<SceneProps> = ({scene}) => {
  const t = useSec();
  const at = makeAt(scene);
  const dur = sceneSeconds(scene);
  const frame = useCurrentFrame();
  const fogClear = prog(t, at('analisar') - 0.5, dur - 2, (x) => x);
  const impulse = useSpring(at('impulso') - 0.2, {damping: 9, mass: 0.6, stiffness: 160});
  const adjust = prog(t, at('ajustar a decisão') - 0.3, at('ajustar a decisão') + 1.3, easeInOut);
  const roadOffset = (frame * 6) % 120;
  return (
    <AbsoluteFill style={{background: '#1E2A30'}}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute'}}>
        <defs>
          <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1C2630" />
            <stop offset="1" stopColor="#4A5A60" />
          </linearGradient>
          <radialGradient id="headlights" cx="0.5" cy="1" r="0.8">
            <stop offset="0" stopColor="#FFE7B0" stopOpacity="0.55" />
            <stop offset="1" stopColor="#FFE7B0" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width={1920} height={560} fill="url(#nightSky)" />
        {/* estrelas */}
        {Array.from({length: 40}).map((_, i) => (
          <circle key={i} cx={(i * 397) % 1920} cy={(i * 173) % 420} r={1.5 + (i % 3) * 0.6} fill="#FFF3D8" opacity={0.3 + 0.4 * Math.abs(Math.sin(frame / 20 + i))} />
        ))}
        {/* morros */}
        <path d="M0 560 Q 300 470 640 540 T 1300 520 T 1920 540 L1920 600 L0 600 Z" fill="#2D3B40" />
        <rect y={560} width={1920} height={520} fill="#25323A" />
        {/* estrada em perspectiva */}
        <polygon points="930,560 990,560 1700,1080 220,1080" fill="#3A4247" />
        {Array.from({length: 10}).map((_, i) => {
          const yy = 560 + ((i * 120 + roadOffset) % 1200) / 1200 * 520;
          const k = (yy - 560) / 520;
          return <rect key={i} x={960 - 3 - k * 9} y={yy} width={6 + k * 18} height={10 + k * 50} fill="#F2D68F" opacity={0.85} />;
        })}
        <polygon points="930,560 990,560 1700,1080 220,1080" fill="url(#headlights)" />
      </svg>
      {/* neblina */}
      <AbsoluteFill style={{pointerEvents: 'none'}}>
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: -400 + ((frame * (0.6 + i * 0.3) + i * 500) % 800) - 200,
              top: 380 + i * 90,
              width: 2800,
              height: 340,
              background: 'radial-gradient(ellipse at center, rgba(220,226,228,0.55), rgba(220,226,228,0) 70%)',
              opacity: (0.85 - fogClear * 0.6) * (1 - i * 0.15),
              filter: 'blur(20px)',
            }}
          />
        ))}
        <AbsoluteFill style={{background: `rgba(200,208,210,${0.35 * (1 - fogClear)})`}} />
      </AbsoluteFill>
      {/* placas */}
      <RoadSign t={t} at={at('analisar o que sabemos')} side={-1} label="O QUE A GENTE SABE" color="#F6C88E" />
      <RoadSign t={t} at={at('possíveis consequências')} side={1} label="POSSÍVEIS CONSEQUÊNCIAS" color="#D7E3D0" />
      <RoadSign t={t} at={at('escolher com responsabilidade') + 0.2} side={-1} label="ESCOLHA RESPONSÁVEL" color={C.cream} depth={0.45} />
      {/* nem sempre temos todas as respostas */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: 330,
          transform: 'translateX(-50%)',
          fontFamily: F.serif,
          fontStyle: 'italic',
          fontSize: 54,
          color: C.cream,
          opacity: prog(t, 2.0, 2.8) * (1 - prog(t, at('analisar') - 0.4, at('analisar'))),
          textShadow: '0 4px 30px rgba(0,0,0,0.5)',
          whiteSpace: 'nowrap',
        }}
      >
        ? &nbsp; ? &nbsp; ?
      </div>
      {/* impulso */}
      {impulse > 0.01 && (
        <div
          style={{
            position: 'absolute',
            right: 170,
            top: 300,
            transform: `scale(${impulse}) rotate(${(1 - impulse) * 20}deg)`,
            opacity: 1 - prog(t, at('ajustar a decisão') - 0.4, at('ajustar a decisão') + 0.2),
            background: C.cream,
            borderRadius: 18,
            padding: '16px 26px',
            fontFamily: F.sans,
            fontWeight: 800,
            fontSize: 34,
            color: C.terracotta,
            border: `5px solid ${C.terracotta}`,
          }}
        >
          <span style={{textDecoration: 'line-through'}}>decidir só no impulso</span>
        </div>
      )}
      {/* ajuste de rota */}
      {adjust > 0 && (
        <div style={{position: 'absolute', right: 160, top: 280, display: 'flex', alignItems: 'center', gap: 22, opacity: adjust}}>
          <svg width={130} height={130} viewBox="-65 -65 130 130">
            <circle r={58} fill="none" stroke={C.cream} strokeWidth={6} />
            <circle r={10} fill={C.cream} />
            <line x1={0} y1={0} x2={0} y2={-46} stroke={C.amber} strokeWidth={8} strokeLinecap="round" transform={`rotate(${-50 + adjust * 80})`} />
          </svg>
          <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 34, color: C.cream}}>
            pode ajustar
            <br />
            depois
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ===========================================================================
// P2 · Q4 — insistir ou mudar de direção (encruzilhada + bússola)
// ===========================================================================
export const P2Q4: React.FC<SceneProps> = ({scene}) => {
  const t = useSec();
  const at = makeAt(scene);
  const dur = sceneSeconds(scene);
  const frame = useCurrentFrame();
  const neqS = useSpring(at('persistência') - 0.2);
  const changeAt = at('objetivos podem mudar');
  const stamp = useSpring(at('não significa fracasso') - 0.1, {damping: 9, mass: 0.6, stiffness: 160});
  const goLeft = prog(t, at('hora de continuar') - 0.2, at('hora de continuar') + 0.5);
  const goRight = prog(t, at('outro caminho') - 0.2, at('outro caminho') + 0.5);
  const needleBase = t < changeAt ? Math.sin(t * 1.2) * 8 : interpolate(t, [changeAt, changeAt + 1.5], [0, 140], {...clamp, easing: easeOut});
  const needle = needleBase + Math.sin(frame / 6) * 4 * (1 - goRight);
  const leftGlow = goLeft * (1 - goRight * 0.6);
  return (
    <AbsoluteFill>
      <Drift seconds={dur} from={1.02} to={1.08} y={-10}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#F4C58A" />
              <stop offset="0.6" stopColor="#F6D9A8" />
              <stop offset="1" stopColor="#EDC896" />
            </linearGradient>
          </defs>
          <rect width={1920} height={1080} fill="url(#gold)" />
          <circle cx={1500} cy={420} r={110} fill="#FFF0CC" opacity={0.85} />
          <path d="M0 600 Q 400 540 900 590 T 1920 570 L1920 1080 L0 1080 Z" fill="#B7B07A" />
          <path d="M0 680 Q 600 620 1100 670 T 1920 660 L1920 1080 L0 1080 Z" fill="#9AA06B" />
          {/* estrada que se divide */}
          <path d="M 860 1080 L 1060 1080 L 1000 800 L 920 800 Z" fill="#8A6E58" />
          <path d="M 920 800 L 1000 800 L 640 610 L 600 615 Z" fill="#9C7E66" opacity={1} />
          <path d="M 920 800 L 1000 800 L 1350 600 L 1310 598 Z" fill="#9C7E66" />
          <path d="M 920 800 L 1000 800 L 640 610 L 600 615 Z" fill={C.amber} opacity={leftGlow * 0.6} />
          <path d="M 920 800 L 1000 800 L 1350 600 L 1310 598 Z" fill={C.teal} opacity={goRight * 0.6} />
          {/* placa */}
          <g transform="translate(1120 760)">
            <rect x={-8} y={-260} width={16} height={260} fill="#5C4A3A" />
            <g transform={`rotate(${-4 + leftGlow * -3})`}>
              <path d="M -10 -250 L -250 -250 L -290 -215 L -250 -180 L -10 -180 Z" fill={leftGlow > 0.3 ? C.amber : C.cream} stroke="#5C4A3A" strokeWidth={4} />
              <text x={-150} y={-203} textAnchor="middle" fontFamily={F.sans} fontWeight={800} fontSize={28} fill={C.ink}>
                CONTINUAR
              </text>
            </g>
            <g transform={`rotate(${4 + goRight * 3})`}>
              <path d="M 10 -160 L 300 -160 L 340 -125 L 300 -90 L 10 -90 Z" fill={goRight > 0.3 ? '#9FC7C4' : C.cream} stroke="#5C4A3A" strokeWidth={4} />
              <text x={160} y={-113} textAnchor="middle" fontFamily={F.sans} fontWeight={800} fontSize={28} fill={C.ink}>
                OUTRO CAMINHO
              </text>
            </g>
          </g>
          {/* pessoa na bifurcação */}
          <Person x={940} y={930} scale={1.05} color={C.ink} walking={false} bag hair="short" />
        </svg>
      </Drift>
      {/* bússola */}
      <div style={{position: 'absolute', left: 150, top: 300, opacity: prog(t, 1.7, 2.4)}}>
        <svg width={260} height={260} viewBox="-130 -130 260 260">
          <circle r={122} fill="#3B2F2A" />
          <circle r={108} fill={C.cream} />
          {['N', 'L', 'S', 'O'].map((d, i) => (
            <text key={d} x={Math.sin((i * Math.PI) / 2) * 82} y={-Math.cos((i * Math.PI) / 2) * 82 + 11} textAnchor="middle" fontFamily={F.sans} fontWeight={800} fontSize={30} fill={C.ink}>
              {d}
            </text>
          ))}
          <g transform={`rotate(${needle})`}>
            <polygon points="0,-74 13,0 -13,0" fill={C.terracotta} />
            <polygon points="0,74 13,0 -13,0" fill="#6E655C" />
          </g>
          <circle r={10} fill={C.ink} />
        </svg>
        <div style={{fontFamily: F.hand, fontWeight: 700, fontSize: 38, color: C.ink, textAlign: 'center', marginTop: 6, opacity: prog(t, changeAt, changeAt + 0.6)}}>
          objetivos mudam
        </div>
      </div>
      {/* persistência ≠ insistir */}
      {neqS > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 290,
            transform: `translate(-50%, ${(1 - neqS) * 30}px)`,
            opacity: Math.min(1, neqS * 1.4) * (1 - prog(t, changeAt - 0.3, changeAt + 0.3)),
            background: 'rgba(22,18,15,0.88)',
            color: C.cream,
            borderRadius: 20,
            padding: '20px 36px',
            fontFamily: F.serif,
            fontSize: 46,
            whiteSpace: 'nowrap',
          }}
        >
          persistir <span style={{color: C.amber, fontFamily: F.sans, fontWeight: 800}}>≠</span> insistir no que não faz sentido
        </div>
      )}
      {/* carimbo */}
      {stamp > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 1340,
            top: 330,
            transform: `rotate(-10deg) scale(${2.2 - stamp * 1.2})`,
            opacity: Math.min(1, stamp * 1.5) * (1 - prog(t, at('Precisamos reconhecer') - 0.2, at('Precisamos reconhecer') + 0.3)),
            border: `6px solid ${C.tealDeep}`,
            color: C.tealDeep,
            fontFamily: F.sans,
            fontWeight: 800,
            fontSize: 40,
            letterSpacing: 3,
            padding: '10px 22px',
            borderRadius: 10,
            background: 'rgba(250,243,230,0.6)',
          }}
        >
          MUDAR ≠ FRACASSAR
        </div>
      )}
    </AbsoluteFill>
  );
};
