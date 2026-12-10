import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame} from 'remotion';
import {Girl} from './Girl';
import {Bokeh, Cam, Chapter, clamp, Dust, easeInOut, easeOut, FONT, Hand, p, Rays, Shot, useT} from './cine';
import {Skyline} from './scenesA';
import {makeAt, Scene} from './timeline';

type SP = {sc: Scene};
const len = (sc: Scene) => sc.to - sc.from;

// ===========================================================================
// 5 · IMPREVISTOS E PLANOS QUE NÃO DERAM CERTO
// ===========================================================================
export const C5: React.FC<SP> = ({sc}) => {
  const t = useT();
  const frame = useCurrentFrame();
  const at = makeAt(sc);
  const d = len(sc);
  const cross = p(t, at('não deram certo') - 0.2, at('não deram certo') + 0.8);
  const scatter = p(t, at('última hora') - 0.3, at('última hora') + 0.9, easeOut);
  const despair = t > at('No começo') - 0.3 && t < at('Depois') ? 1 : 0;
  const keep = p(t, at('não apaga') - 0.3, at('não apaga') + 1.2);
  const reorg = p(t, at('reorganizar') - 0.6, at('reorganizar') + 1.6, easeInOut);
  const again = p(t, at('tentar de novo') - 0.2, at('tentar de novo') + 1);
  const papers = Array.from({length: 7});
  const plans = ['plano A', 'tudo no horário', 'sem imprevistos'];
  return (
    <AbsoluteFill>
      <Cam dur={d} s0={1.04} s1={1.0}>
        <svg width={1920} height={1080} style={{position: 'absolute'}}>
          <defs>
            <linearGradient id="afternoon" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#E7D3C1" />
              <stop offset="1" stopColor="#C9B2A6" />
            </linearGradient>
          </defs>
          <rect width={1920} height={1080} fill="url(#afternoon)" />
          {/* janela */}
          <rect x={120} y={140} width={420} height={460} fill="#B9CBD3" stroke="#F2E8DC" strokeWidth={16} />
          <circle cx={330} cy={300} r={60} fill="#FFF3D6" opacity={0.6 + again * 0.3} />
          {/* parede: os "blocos" do que já construí */}
          <g opacity={keep}>
            {[0, 1, 2, 3, 4].map((i) => (
              <g key={i}>
                <rect x={1390 + (i % 2) * 70} y={560 - i * 70} width={130} height={60} rx={8} fill={['#C9B5E8', '#F4B9C4', '#BFE0C8', '#F7E08A', '#AFC5CF'][i]} />
              </g>
            ))}
            <text x={1460} y={640} textAnchor="middle" fontFamily={FONT.hand} fontSize={40} fill="#5A4A6A">
              o que eu já construí
            </text>
          </g>
          <Girl x={760} y={1080} scale={1.3} pose="desk" expression={despair ? 'worried' : again > 0.4 ? 'smile' : reorg > 0.5 ? 'closed' : 'neutral'} seed="c5" />
          <rect x={300} y={850} width={1400} height={240} fill="#8E6B52" />
          <rect x={300} y={850} width={1400} height={16} fill="#A9846A" />
        </svg>
        {/* agenda */}
        <div style={{position: 'absolute', left: 1020, top: 610, width: 520, height: 260, background: '#FBF5EA', borderRadius: 8, boxShadow: '0 18px 36px rgba(0,0,0,0.25)', transform: 'rotate(-3deg)', padding: '26px 34px', boxSizing: 'border-box'}}>
          <div style={{fontFamily: FONT.hand, fontWeight: 700, fontSize: 40, color: '#3A2E2A'}}>{again > 0.5 ? 'plano novo ✓' : 'meus planos'}</div>
          {plans.map((pl, i) => (
            <div key={i} style={{fontFamily: FONT.hand, fontSize: 36, color: '#3A2E2A', position: 'relative', display: 'inline-block', marginRight: 24, opacity: 1 - reorg * 0.6}}>
              {pl}
              <span style={{position: 'absolute', left: -4, right: -4, top: '55%', height: 4, background: '#C97A7A', transformOrigin: 'left', transform: `scaleX(${p(t, at('não deram certo') + i * 0.3, at('não deram certo') + 0.4 + i * 0.3)})`}} />
            </div>
          ))}
        </div>
        {/* papéis voando e voltando ao lugar */}
        {papers.map((_, i) => {
          const hx = 1640 + (i % 3) * 14;
          const hy = 790 - i * 7;
          const fx = 200 + random(`px${i}`) * 1500;
          const fy = 200 + random(`py${i}`) * 400;
          const ox = 360 + (i % 4) * 100;
          const oy = 700 + Math.floor(i / 4) * 80;
          const k1 = scatter * (1 - reorg);
          const x = reorg > 0 ? fx + (ox - fx) * reorg : hx + (fx - hx) * k1;
          const y = reorg > 0 ? fy + (oy - fy) * reorg : hy + (fy - hy) * k1;
          const r = (1 - reorg) * (scatter * (random(`pr${i}`) * 80 - 40) + Math.sin(frame / 12 + i) * 10 * scatter);
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: x,
                top: y,
                width: 90,
                height: 66,
                background: ['#FFFDF8', '#F7E08A', '#F4B9C4', '#FFFDF8', '#BFE0C8', '#FFFDF8', '#C9B5E8'][i],
                boxShadow: '0 8px 16px rgba(0,0,0,0.2)',
                transform: `rotate(${r}deg)`,
                opacity: p(t, 1.4, 2.2),
              }}
            />
          );
        })}
      </Cam>
      {/* respirar */}
      {t > at('respirar') - 0.4 && t < at('tentar de novo') + 1 && (
        <div
          style={{
            position: 'absolute',
            left: 330,
            top: 280,
            width: 200 + 60 * Math.sin((t - at('respirar')) * 1.6),
            height: 200 + 60 * Math.sin((t - at('respirar')) * 1.6),
            transform: 'translate(-50%, -50%)',
            borderRadius: '50%',
            border: '3px solid rgba(255,255,255,0.7)',
            background: 'radial-gradient(circle, rgba(255,255,255,0.25), rgba(255,255,255,0))',
            opacity: p(t, at('respirar') - 0.4, at('respirar') + 0.2) * (1 - p(t, at('tentar de novo'), at('tentar de novo') + 1)),
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: FONT.serif,
            fontStyle: 'italic',
            fontSize: 34,
            color: '#FFFDF8',
          }}
        >
          respira
        </div>
      )}
      <Rays x={330} y={260} strength={0.15 + again * 0.25} angle={30} />
      <Dust seed="c5d" n={20} />
      <Chapter n={5} title="quando o plano muda" at={0.4} out={at('Alguns planos') - 0.2} />
    </AbsoluteFill>
  );
};

// ===========================================================================
// 6 · CORAGEM — SAIR DA ZONA DE CONFORTO (pedras sobre o rio)
// ===========================================================================
export const C6: React.FC<SP> = ({sc}) => {
  const t = useT();
  const frame = useCurrentFrame();
  const at = makeAt(sc);
  const d = len(sc);
  const go = at('Mas eu fui') - 0.1;
  const stones = [
    {x: 560, y: 850},
    {x: 760, y: 800},
    {x: 960, y: 830},
    {x: 1160, y: 790},
    {x: 1360, y: 820},
  ];
  const nSteps = stones.length;
  const stepT0 = go + 0.2;
  const stepT1 = at('seguir em frente') + 0.6;
  const sf = interpolate(t, [stepT0, stepT1], [0, nSteps + 1], clamp);
  const idx = Math.min(nSteps + 1, Math.floor(sf));
  const fr = sf - idx;
  const pts = [{x: 340, y: 840}, ...stones, {x: 1620, y: 830}];
  const a = pts[Math.min(idx, pts.length - 1)];
  const b = pts[Math.min(idx + 1, pts.length - 1)];
  const ease = easeInOut(Math.min(1, fr * 1.6));
  const gx = a.x + (b.x - a.x) * ease;
  const gy = a.y + (b.y - a.y) * ease - Math.sin(Math.min(1, fr * 1.6) * Math.PI) * 30;
  const moving = t > stepT0 && idx < pts.length - 1;
  const fear = p(t, at('imagina') - 0.4, at('imagina') + 0.8) * (1 - p(t, at('Um passo'), at('Um passo') + 1.5));
  const arrived = p(t, at('seguir em frente'), at('seguir em frente') + 1.5);
  return (
    <AbsoluteFill>
      <Cam dur={d} s0={1.08} s1={1.0} x={-40}>
        <svg width={1920} height={1080} style={{position: 'absolute'}}>
          <defs>
            <linearGradient id="duskC6" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#4D4B7A" />
              <stop offset="0.55" stopColor="#C88AA0" />
              <stop offset="1" stopColor="#F2B88E" />
            </linearGradient>
            <linearGradient id="river" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#7C89B0" />
              <stop offset="1" stopColor="#3E4A72" />
            </linearGradient>
          </defs>
          <rect width={1920} height={1080} fill="url(#duskC6)" />
          <circle cx={1500} cy={560} r={90} fill="#FFE3B8" opacity={0.85} />
          <g opacity={0.55}>
            <Skyline color="#6A5577" seed="c6" base={640} />
          </g>
          {/* rio */}
          <rect x={0} y={700} width={1920} height={380} fill="url(#river)" />
          {Array.from({length: 18}).map((_, i) => {
            const x = ((i * 137 + frame * 1.4) % 2100) - 100;
            const y = 730 + (i % 6) * 55;
            return <rect key={i} x={x} y={y} width={60 + (i % 3) * 40} height={3} rx={2} fill="rgba(255,230,210,0.35)" />;
          })}
          {/* margem de cá: a zona de conforto (luz quente da casa) */}
          <path d="M 0 700 L 430 700 Q 470 800 420 1080 L 0 1080 Z" fill="#5E5470" />
          <circle cx={250} cy={800} r={200} fill="rgba(255,200,140,0.18)" />
          <text x={210} y={960} textAnchor="middle" fontFamily={FONT.hand} fontSize={40} fill="rgba(255,240,220,0.8)">
            zona de conforto
          </text>
          {/* margem de lá: o novo */}
          <path d="M 1920 690 L 1560 690 Q 1520 800 1580 1080 L 1920 1080 Z" fill="#6E6280" />
          <circle cx={1720} cy={760} r={220 * (0.6 + arrived * 0.6)} fill={`rgba(255,226,170,${0.15 + arrived * 0.25})`} />
          {/* pedras que acendem */}
          {stones.map((s, i) => {
            const lit = sf >= i + 1;
            return (
              <g key={i}>
                <ellipse cx={s.x} cy={s.y + 12} rx={80} ry={20} fill="rgba(20,20,40,0.35)" />
                <ellipse cx={s.x} cy={s.y} rx={76} ry={24} fill={lit ? '#E9C9A0' : '#8D88A0'} />
                {lit && <ellipse cx={s.x} cy={s.y} rx={110} ry={40} fill="rgba(255,220,160,0.25)" />}
              </g>
            );
          })}
          <Girl x={gx} y={gy} scale={0.75} pose={moving ? 'walk' : 'stand'} expression={fear > 0.3 ? 'worried' : arrived > 0.5 ? 'smile' : 'focus'} gaze={0.7} seed="c6" walkSpeed={1.1} />
        </svg>
        {/* pensamentos de "e se...?" */}
        {['e se der errado?', 'e se eu não souber?', 'e se...?'].map((s, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 220 + i * 230,
              top: 330 + (i % 2) * 90 - fear * 20,
              fontFamily: FONT.hand,
              fontWeight: 700,
              fontSize: 42,
              color: 'rgba(255,245,235,0.9)',
              opacity: fear * p(t, at('imagina') + i * 0.35, at('imagina') + 0.5 + i * 0.35),
              filter: `blur(${(1 - fear) * 6}px)`,
            }}
          >
            {s}
          </div>
        ))}
      </Cam>
      <div style={{position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', opacity: p(t, at('coragem não é') - 0.2, at('coragem não é') + 1) * (1 - p(t, d - 1.6, d - 0.6))}}>
        <span style={{fontFamily: FONT.serif, fontStyle: 'italic', fontSize: 56, color: '#FFF8EE', textShadow: '0 4px 30px rgba(60,30,60,0.6)'}}>coragem é seguir, mesmo com medo</span>
      </div>
      <Bokeh n={12} seed="c6b" color="255,210,170" y0={500} y1={900} opacity={0.2} />
      <Rays x={1500} y={560} strength={0.18 + arrived * 0.25} angle={200} />
      <Chapter n={6} title="coragem" at={0.4} out={at('Sair da zona') - 0.3} />
    </AbsoluteFill>
  );
};

// ===========================================================================
// 7 · DECISÕES, MUDANÇA DE PLANOS E AMADURECIMENTO
// ===========================================================================
export const C7: React.FC<SP> = ({sc}) => {
  const t = useT();
  const at = makeAt(sc);
  const d = len(sc);
  const cut = at('Aprendi a me ouvir') - 0.3;
  const turn = p(t, at('mudar de planos') - 0.2, at('mudar de planos') + 0.6);
  const grow = p(t, at('desistindo') - 0.5, at('crescendo') + 1.5, (v) => v);
  return (
    <AbsoluteFill>
      <Shot a={0} b={cut}>
        <Cam dur={cut + 1} s0={1.0} s1={1.1} ox="45% 70%">
          <svg width={1920} height={1080} style={{position: 'absolute'}}>
            <defs>
              <linearGradient id="golden" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#F2C79A" />
                <stop offset="0.6" stopColor="#F7DDB6" />
                <stop offset="1" stopColor="#E9C99B" />
              </linearGradient>
            </defs>
            <rect width={1920} height={1080} fill="url(#golden)" />
            <circle cx={1450} cy={430} r={120} fill="#FFF0CC" opacity={0.9} />
            <path d="M0 640 Q 480 560 960 620 T 1920 600 L1920 1080 L0 1080 Z" fill="#B9B07C" />
            <path d="M0 720 Q 600 660 1200 700 T 1920 690 L1920 1080 L0 1080 Z" fill="#9FA36F" />
            {/* trilha que se divide */}
            <path d="M 760 1080 L 1020 1080 L 940 820 L 880 820 Z" fill="#D9BE96" />
            <path d="M 880 820 L 940 820 L 620 700 L 590 702 Z" fill="#D9BE96" opacity={1 - turn * 0.4} />
            <path d="M 880 820 L 940 820 L 1330 690 L 1300 688 Z" fill="#E6CDA5" />
            {/* placa */}
            <g transform="translate(1260 800)">
              <rect x={-6} y={-220} width={12} height={220} fill="#6B5444" />
              <path d="M -6 -210 L -210 -210 L -240 -185 L -210 -160 L -6 -160 Z" fill="#FBF3E6" opacity={1 - turn * 0.5} />
              <text x={-120} y={-178} textAnchor="middle" fontFamily={FONT.hand} fontWeight={700} fontSize={32} fill="#3A2E2A">o plano</text>
              <path d="M 6 -140 L 220 -140 L 250 -115 L 220 -90 L 6 -90 Z" fill={turn > 0.5 ? '#F7E08A' : '#FBF3E6'} />
              <text x={128} y={-106} textAnchor="middle" fontFamily={FONT.hand} fontWeight={700} fontSize={32} fill="#3A2E2A">um novo jeito</text>
            </g>
            {/* plantinha que cresce = crescer */}
            <g transform="translate(620 900)">
              <path d={`M 0 0 C 6 ${-80 * grow}, -8 ${-150 * grow}, 0 ${-230 * grow}`} stroke="#5F7A5E" strokeWidth={10} fill="none" strokeLinecap="round" />
              {[0.35, 0.6, 0.85].map((k, i) => (
                <ellipse key={i} cx={(i % 2 ? 36 : -36) * grow} cy={-230 * k * grow} rx={44 * grow} ry={18 * grow} fill={i % 2 ? '#8DA383' : '#7E9471'} transform={`rotate(${i % 2 ? 25 : -25} ${(i % 2 ? 36 : -36) * grow} ${-230 * k * grow})`} />
              ))}
              <circle cx={0} cy={-236 * grow} r={14 * p(t, at('crescendo'), at('crescendo') + 1)} fill="#F4B9C4" />
            </g>
            <Girl x={910} y={960} scale={0.95} pose="stand" expression={grow > 0.5 ? 'smile' : 'focus'} gaze={turn > 0.5 ? 0.8 : -0.6} seed="c7" wind={0.3} />
          </svg>
          <Rays x={1450} y={430} strength={0.35} angle={190} />
          <Dust seed="c7d" n={35} />
        </Cam>
      </Shot>
      {/* banco: pedir ajuda, respeitar o meu tempo */}
      <Shot a={cut} b={d}>
        <Cam dur={d - cut + 1} s0={1.06} s1={1.0}>
          <svg width={1920} height={1080} style={{position: 'absolute'}}>
            <defs>
              <linearGradient id="parkEve" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#E9A98A" />
                <stop offset="0.6" stopColor="#F5D2A8" />
                <stop offset="1" stopColor="#B9B07C" />
              </linearGradient>
            </defs>
            <rect width={1920} height={1080} fill="url(#parkEve)" />
            <circle cx={960} cy={520} r={150} fill="#FFE9C2" opacity={0.85} />
            <path d="M0 700 Q 480 640 960 680 T 1920 670 L1920 1080 L0 1080 Z" fill="#9FA36F" />
            <rect x={140} y={420} width={30} height={420} fill="#6B5444" />
            <circle cx={155} cy={380} r={190} fill="#8DA383" />
            {/* banco */}
            <rect x={620} y={790} width={700} height={26} rx={8} fill="#7C5A44" />
            <rect x={620} y={720} width={700} height={22} rx={8} fill="#8E6B52" />
            <rect x={660} y={816} width={18} height={110} fill="#5A4234" />
            <rect x={1262} y={816} width={18} height={110} fill="#5A4234" />
            {/* alguém ao lado (apoio) — silhueta */}
            <g opacity={p(t, at('pedir ajuda') - cut + cut - 0.4, at('pedir ajuda') + 0.4)}>
              <circle cx={1110} cy={560} r={46} fill="#6E5A6E" />
              <rect x={1050} y={606} width={120} height={190} rx={44} fill="#7C6A84" />
              <rect x={1000} y={680} width={90} height={22} rx={11} fill="#7C6A84" transform="rotate(-18 1050 690)" />
            </g>
            <Girl x={860} y={1010} scale={0.95} pose="desk" expression={t > at('respeitar') ? 'closed' : 'smile'} gaze={0.8} seed="c7b" />
          </svg>
          <Hand text="no meu tempo." x={960} y={300} at={at('respeitar') + 0.6} size={70} color="#FFF8EE" anchor="middle" rotate={-3} />
          <Bokeh n={14} seed="c7b" color="255,220,170" opacity={0.22} />
        </Cam>
      </Shot>
      <Chapter n={7} title="crescer" at={0.4} out={at('mudar de planos') - 0.4} />
    </AbsoluteFill>
  );
};

// ===========================================================================
// 8 · FINAL — ELA CONTINUA CONSTRUINDO O FUTURO
// ===========================================================================
export const C8: React.FC<SP> = ({sc}) => {
  const t = useT();
  const frame = useCurrentFrame();
  const at = makeAt(sc);
  const d = len(sc);
  const stop = at('Porque') - 0.3;
  const titleAt = sc.narration!.end - sc.from + 0.6;
  const walkY = interpolate(t, [0, stop], [1010, 900], clamp);
  const walkS = interpolate(t, [0, stop], [1.05, 0.8], clamp);
  const clouds = p(t, at('Eu ainda tenho') - 0.3, at('E tudo bem')) * (1 - p(t, at('E tudo bem'), at('E tudo bem') + 2));
  const sunUp = interpolate(t, [0, d], [700, 520], {...clamp, easing: easeInOut});
  const dim = p(t, titleAt - 0.6, titleAt + 1.4);
  const fadeOut = p(t, d - 1.6, d);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Cam dur={d} s0={1.0} s1={1.12} y={30} ox="50% 60%">
        <svg width={1920} height={1080} style={{position: 'absolute'}}>
          <defs>
            <linearGradient id="dawn" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#5E6FA3" />
              <stop offset="0.45" stopColor="#E7A6A0" />
              <stop offset="0.75" stopColor="#FFD6A0" />
            </linearGradient>
            <radialGradient id="sunGlowC8">
              <stop offset="0" stopColor="#FFF6DA" />
              <stop offset="0.3" stopColor="#FFDCA0" stopOpacity="0.8" />
              <stop offset="1" stopColor="#FFB070" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width={1920} height={1080} fill="url(#dawn)" />
          <circle cx={960} cy={sunUp} r={460} fill="url(#sunGlowC8)" />
          <circle cx={960} cy={sunUp} r={95} fill="#FFF1CF" />
          {/* nuvens passageiras (dias difíceis) */}
          {[0, 1, 2].map((i) => (
            <ellipse key={i} cx={700 + i * 260 + frame * 0.6} cy={sunUp - 40 + i * 30} rx={180} ry={34} fill="#A78BA6" opacity={clouds * 0.75} />
          ))}
          <g opacity={0.6}>
            <Skyline color="#8C6E8E" lights={false} seed="c8" base={700} />
          </g>
          <path d="M0 760 Q 480 680 960 730 T 1920 720 L1920 1080 L0 1080 Z" fill="#7A6688" />
          <path d="M0 850 Q 520 790 960 820 T 1920 810 L1920 1080 L0 1080 Z" fill="#4E4466" />
          {/* estrada até o horizonte */}
          <path d="M 930 735 L 990 735 L 1300 1080 L 620 1080 Z" fill="#C7A48E" opacity={0.9} />
          {/* pássaros */}
          {[0, 1, 2, 3].map((i) => {
            const bx = 500 + i * 60 + t * 35;
            const by = 300 + Math.sin(i * 2 + t) * 12 + i * 16;
            const w = Math.sin(frame / 4 + i) * 7;
            return <path key={i} d={`M ${bx - 14} ${by - w} Q ${bx - 7} ${by - 5} ${bx} ${by} Q ${bx + 7} ${by - 5} ${bx + 14} ${by - w}`} stroke="#4E3E5E" strokeWidth={3} fill="none" />;
          })}
          {t < stop + 0.3 ? (
            <Girl x={960} y={walkY} scale={walkS} pose="backWalk" walkSpeed={0.75} wind={0.6} seed="c8" />
          ) : (
            <Girl x={960} y={900} scale={0.8} pose="stand" expression="smile" wind={0.8} seed="c8b" gaze={0} />
          )}
        </svg>
        <Rays x={960} y={sunUp} strength={0.3} angle={180} />
        <Rays x={960} y={sunUp} strength={0.3} angle={0} />
        <Dust seed="c8d" n={45} color="255,235,200" />
      </Cam>
      <AbsoluteFill style={{background: `rgba(20,12,24,${dim * 0.5})`}} />
      {t > titleAt - 0.5 && (
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', paddingBottom: 120}}>
          <div style={{fontFamily: FONT.serif, fontStyle: 'italic', fontWeight: 300, fontSize: 110, color: '#FFF8EE', opacity: p(t, titleAt, titleAt + 1.6), filter: `blur(${(1 - p(t, titleAt, titleAt + 1.6)) * 10}px)`, textShadow: '0 6px 40px rgba(60,20,40,0.5)'}}>
            Um dia de cada vez.
          </div>
          <div style={{fontFamily: FONT.mono, fontSize: 22, letterSpacing: 10, color: 'rgba(255,240,230,0.8)', marginTop: 16, opacity: p(t, titleAt + 1.4, titleAt + 2.6)}}>2026</div>
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{background: `rgba(0,0,0,${fadeOut})`}} />
      <Chapter n={8} title="e eu continuo" at={0.4} out={at('Mas foi') - 0.2} />
    </AbsoluteFill>
  );
};
