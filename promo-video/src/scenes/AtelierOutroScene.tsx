import React from 'react';
import { AbsoluteFill, interpolate, spring, useVideoConfig } from 'remotion';
import { Flash, Rings, useLabel, useLayout, useSongTime } from '../beatframe';
import type { SceneProps } from '../schema';
import { ATELIER, FONT_SERIF } from '../theme';
import { AtelierGrid, StitchLogoMark } from './AtelierChrome';

// hit:3 (27.446s) -> end (30.459s): Final accent flash + clean wind-down hold with CTA
export const AtelierOutroScene: React.FC<SceneProps> = ({ video }) => {
  const L = useLayout();
  const { fps } = useVideoConfig();
  const t = useSongTime();
  const at = useLabel();

  const hit3 = at('hit:3'); // 27.446s
  const end = at('end'); // 30.459s

  const cardPop = spring({
    frame: Math.round((t - (hit3 - 2 / fps)) * fps),
    fps,
    config: { damping: 14, stiffness: 150 },
  });

  // Gentle settle opacity during very last 0.4s
  const outroFade = interpolate(t, [end - 0.35, end], [1, 0.92], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ background: video.background, opacity: outroFade }}>
      <AtelierGrid opacity={0.5} />
      <Rings kind="hit" color={ATELIER.terracotta} count={3} speed={42} width={0.55} />
      <Flash kind="hit" color="#FFFFFF" strength={0.5} decay={7} />

      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: `${L.safe.top}px ${L.safe.left}px`,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: L.unit * 2.5,
            background: ATELIER.card,
            border: `2px solid ${ATELIER.border}`,
            borderRadius: L.unit * 3.0,
            padding: `${L.unit * 5.2}px ${L.unit * 7.5}px`,
            boxShadow: '0 26px 64px rgba(28, 25, 23, 0.09)',
            transform: `scale(${0.9 + 0.1 * cardPop})`,
          }}
        >
          <StitchLogoMark size={L.unit * 12} />

          <h2
            style={{
              margin: 0,
              fontFamily: FONT_SERIF,
              fontSize: L.unit * 8.6,
              fontWeight: 700,
              lineHeight: 1,
              color: ATELIER.ink,
            }}
          >
            {video.title}
          </h2>

          <div
            style={{
              fontSize: L.unit * 2.6,
              fontWeight: 500,
              color: ATELIER.slate,
            }}
          >
            Measure with precision. Craft offline.
          </div>

          <div
            style={{
              marginTop: L.unit * 1.4,
              padding: `${L.unit * 1.8}px ${L.unit * 4.2}px`,
              borderRadius: 999,
              background: ATELIER.terracotta,
              color: '#FFFFFF',
              fontSize: L.unit * 3.1,
              fontWeight: 800,
              letterSpacing: '0.02em',
              boxShadow: '0 10px 26px rgba(194, 94, 62, 0.35)',
            }}
          >
            {video.cta}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
