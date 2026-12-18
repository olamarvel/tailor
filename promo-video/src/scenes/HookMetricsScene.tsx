import React from 'react';
import { AbsoluteFill, interpolate, spring, useVideoConfig } from 'remotion';
import { Flash, useBeat, useLabel, useLayout, usePulse, useShake, useSongTime } from '../beatframe';
import type { SceneProps } from '../schema';
import { ATELIER, FONT_SERIF } from '../theme';
import { AtelierGrid } from './AtelierChrome';

const METRICS = [
  {
    value: '28',
    label: 'Anatomical Measurements',
    detail: '5 top-to-bottom body zones',
    accent: ATELIER.terracotta,
    startLabel: 'bar:1',
  },
  {
    value: '5',
    label: 'Garment Filter Presets',
    detail: 'Shirt · Trousers · Gown · Suit · Agbada',
    accent: ATELIER.sage,
    startLabel: 'bar:2',
  },
  {
    value: '100%',
    label: 'Offline IndexedDB',
    detail: 'Zero backend · Instant local notebook',
    accent: ATELIER.amber,
    startLabel: 'bar:3',
  },
] as const;

// bar:1 (1.741s) -> hit:1 (7.314s): Heavy beat hook + 3 insight cards popping per bar + bar:4 surge
export const HookMetricsScene: React.FC<SceneProps> = ({ video }) => {
  const L = useLayout();
  const { fps } = useVideoConfig();
  const t = useSongTime();
  const at = useLabel();
  const shake = useShake('kick', 0.45);
  const beat = usePulse('beat', 8);
  const { bar } = useBeat();

  const bar4 = at('bar:4');
  const peakSurge = t >= bar4 - 0.04 ? 1 + 0.04 * beat : 1;

  return (
    <AbsoluteFill style={{ background: video.background }}>
      <AtelierGrid opacity={0.45} />
      <Flash kind="bar" color={ATELIER.terracotta} strength={0.14} decay={10} />

      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: `${L.safe.top}px ${L.safe.left}px`,
          transform: shake,
        }}
      >
        <div
          style={{
            width: L.safe.width,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: L.unit * 4,
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <div
              style={{
                fontSize: L.unit * 2.0,
                fontWeight: 700,
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                color: ATELIER.terracotta,
                marginBottom: L.unit * 1.1,
              }}
            >
              Built for Working Tailors
            </div>
            <h2
              style={{
                margin: 0,
                fontFamily: FONT_SERIF,
                fontSize: L.unit * 6.8,
                fontWeight: 700,
                color: ATELIER.ink,
                transform: `scale(${peakSurge})`,
              }}
            >
              Every Cut Starts with Exact Data
            </h2>
          </div>

          <div
            style={{
              width: '100%',
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: L.unit * 3,
            }}
          >
            {METRICS.map((m, idx) => {
              const trigger = at(m.startLabel) - 2 / fps;
              const s = spring({
                frame: Math.round((t - trigger) * fps),
                fps,
                config: { damping: 12, stiffness: 190 },
              });
              const activePulse = bar === idx + 1 || t >= bar4 ? 1 + 0.03 * beat : 1;

              return (
                <div
                  key={m.label}
                  style={{
                    background: ATELIER.card,
                    border: `2px solid ${t >= bar4 ? m.accent : ATELIER.border}`,
                    borderRadius: L.unit * 2.2,
                    padding: `${L.unit * 4.2}px ${L.unit * 3.2}px`,
                    boxShadow: '0 14px 34px rgba(28, 25, 23, 0.06)',
                    opacity: interpolate(s, [0, 0.4], [0, 1], {
                      extrapolateLeft: 'clamp',
                      extrapolateRight: 'clamp',
                    }),
                    transform: `translateY(${interpolate(s, [0, 1], [L.unit * 5, 0])}px) scale(${
                      (0.9 + 0.1 * s) * activePulse
                    })`,
                  }}
                >
                  <div
                    style={{
                      fontFamily: FONT_SERIF,
                      fontSize: L.unit * 8.4,
                      fontWeight: 700,
                      lineHeight: 1,
                      color: m.accent,
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {m.value}
                  </div>
                  <div
                    style={{
                      marginTop: L.unit * 1.8,
                      fontSize: L.unit * 2.7,
                      fontWeight: 700,
                      color: ATELIER.ink,
                    }}
                  >
                    {m.label}
                  </div>
                  <div
                    style={{
                      marginTop: L.unit * 0.9,
                      fontSize: L.unit * 2.0,
                      color: ATELIER.slate,
                      lineHeight: 1.35,
                    }}
                  >
                    {m.detail}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bar 4 Peak Intensity Tag Bar */}
          <div
            style={{
              display: 'flex',
              gap: L.unit * 1.8,
              alignItems: 'center',
              padding: `${L.unit * 1.4}px ${L.unit * 3}px`,
              borderRadius: 999,
              background: ATELIER.ink,
              color: '#FFFFFF',
              fontSize: L.unit * 2.1,
              fontWeight: 600,
              opacity: interpolate(t, [bar4 - 0.15, bar4 + 0.08], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              }),
              transform: `scale(${1 + 0.03 * beat})`,
            }}
          >
            <span style={{ color: ATELIER.tape }}>●</span>
            <span>Female · Male · Neutral Croquis</span>
            <span style={{ opacity: 0.4 }}>|</span>
            <span style={{ color: '#5EEAD4' }}>Front · Side · Back Views</span>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
