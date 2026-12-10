import React from 'react';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {ALL_CUES} from '../data/script';
import {F} from '../theme';
import {clamp} from './common';

/** Legendas sincronizadas com a narração (mesmos tempos do arquivo .srt). */
export const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const cue = ALL_CUES.find((c) => t >= c.start - 0.05 && t < c.end + 0.12);
  if (!cue) return null;
  const local = (t - cue.start) * fps;
  const outLocal = (cue.end + 0.12 - t) * fps;
  const o = Math.min(interpolate(local, [-1.5, 5], [0, 1], clamp), interpolate(outLocal, [0, 4], [0, 1], clamp));
  const y = interpolate(local, [-1.5, 6], [10, 0], clamp);
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 70,
        display: 'flex',
        justifyContent: 'center',
        opacity: o,
        transform: `translateY(${y}px)`,
      }}
    >
      <div
        style={{
          maxWidth: 1640,
          padding: '14px 30px 16px',
          borderRadius: 16,
          background: 'rgba(18,14,11,0.62)',
          backdropFilter: 'blur(4px)',
          color: '#FFF8EC',
          fontFamily: F.sans,
          fontWeight: 600,
          fontSize: 42,
          textWrap: 'balance',
          lineHeight: 1.28,
          textAlign: 'center',
          letterSpacing: -0.2,
          textShadow: '0 2px 6px rgba(0,0,0,0.45)',
        }}
      >
        {cue.text}
      </div>
    </div>
  );
};
