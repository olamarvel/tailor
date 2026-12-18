import React from 'react';
import { AbsoluteFill, interpolate, spring, useVideoConfig } from 'remotion';
import { Rings, useLabel, useLayout, usePulse, useSongTime } from '../beatframe';
import type { SceneProps } from '../schema';
import { ATELIER, FONT_SERIF } from '../theme';
import { AtelierGrid, MeasuringTapeBar, StitchLogoMark } from './AtelierChrome';

// 0.00s - 1.74s: Quiet intro ruler unfurl -> beat:1 pickup logo -> bar:1 headline snap
export const AtelierIntroScene: React.FC<SceneProps> = ({ video }) => {
  const L = useLayout();
  const { fps } = useVideoConfig();
  const t = useSongTime();
  const at = useLabel();

  const beat1 = at('beat:1'); // 1.324s pickup
  const bar1 = at('bar:1'); // 1.741s heavy downbeat
  const beatPulse = usePulse('beat', 7);

  // Quiet intro measuring tape unfurls smoothly from 0.15s -> 1.32s
  const tapeProgress = interpolate(t, [0.12, beat1], [0.02, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Emblem springs 2 frames early before beat:1 so it lands cleanly on the drum roll
  const logoSpring = spring({
    frame: Math.round((t - (beat1 - 2 / fps)) * fps),
    fps,
    config: { damping: 12, stiffness: 180 },
  });

  // Title snaps 2 frames before bar:1
  const titleOpacity = interpolate(t, [beat1 - 0.05, beat1 + 0.15], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const titleY = interpolate(logoSpring, [0, 1], [L.unit * 3, 0]);

  return (
    <AbsoluteFill style={{ background: video.background }}>
      <AtelierGrid opacity={0.55} />
      <Rings kind="beat" color={video.accent} count={3} speed={45} width={0.45} />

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
            gap: L.unit * 2.6,
          }}
        >
          <div
            style={{
              transform: `scale(${0.75 + 0.25 * logoSpring + 0.03 * beatPulse})`,
              opacity: interpolate(t, [0.2, 0.8], [0.35, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              }),
            }}
          >
            <StitchLogoMark size={L.unit * 14} />
          </div>

          <div
            style={{
              padding: `${L.unit * 0.9}px ${L.unit * 2.2}px`,
              borderRadius: 999,
              border: `1.5px solid ${ATELIER.sage}44`,
              background: `${ATELIER.sage}14`,
              color: ATELIER.sage,
              fontSize: L.unit * 1.9,
              fontWeight: 700,
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              opacity: titleOpacity,
            }}
          >
            Bespoke Atelier · Offline PWA
          </div>

          <h1
            style={{
              margin: 0,
              fontFamily: FONT_SERIF,
              fontSize: L.unit * 11.5,
              fontWeight: 700,
              lineHeight: 0.98,
              letterSpacing: '-0.02em',
              color: video.foreground,
              opacity: titleOpacity,
              transform: `translateY(${titleY}px) scale(${1 + 0.025 * beatPulse})`,
            }}
          >
            {video.title}
          </h1>

          <div style={{ marginTop: L.unit * 1.2 }}>
            <MeasuringTapeBar
              width={L.unit * 64}
              height={L.unit * 2.4}
              progress={tapeProgress}
            />
          </div>

          <div
            style={{
              fontSize: L.unit * 2.3,
              fontWeight: 500,
              color: ATELIER.slate,
              opacity: interpolate(t, [bar1 - 0.1, bar1 + 0.1], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              }),
            }}
          >
            {video.subtitle}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
