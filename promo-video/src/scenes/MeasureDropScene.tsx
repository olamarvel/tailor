import React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import { Confetti, Flash, useBeat, useLabel, useLayout, usePop, usePulse, useShake, useSongTime } from '../beatframe';
import type { SceneProps } from '../schema';
import { ATELIER, FONT_SERIF } from '../theme';
import { AtelierGrid } from './AtelierChrome';

const CHIPS = ['+1/4"', '+1/2"', '+3/4"'] as const;

// hit:2 (13.746s) -> bar:12+1beat (21.014s): Biggest drop! Split-screen Measure Mode + IN->CM toggle
export const MeasureDropScene: React.FC<SceneProps> = ({ video }) => {
  const L = useLayout();
  const t = useSongTime();
  const at = useLabel();
  const pop = usePop(0, 12);
  const kick = usePulse('kick', 11);
  const { beatInBar } = useBeat();
  const shake = useShake('kick', 0.4);

  const hit2 = at('hit:2'); // 13.746s
  const unitFlipAt = at('bar:9+1beat'); // 15.882s
  const endAt = at('bar:12+1beat'); // 21.014s

  const isCm = t >= unitFlipAt;
  const chipIdx = (beatInBar - 1) % CHIPS.length;
  const displayValue = isCm ? '95.3' : chipIdx === 0 ? '37.25' : chipIdx === 1 ? '37.5' : '37.75';
  const progressCount = Math.min(
    12,
    Math.max(8, Math.round(interpolate(t, [hit2, endAt - 0.5], [8, 12], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })))
  );

  return (
    <AbsoluteFill style={{ background: video.background }}>
      <AtelierGrid opacity={0.4} />
      <Confetti
        colors={[ATELIER.terracotta, ATELIER.amber, ATELIER.sage, ATELIER.tape]}
        count={48}
        seed="measure-drop"
        speed={24}
      />
      <Flash kind="hit" color="#FFFFFF" strength={0.65} decay={7} />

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
            gap: L.unit * 3.2,
            transform: `scale(${0.92 + 0.08 * pop})`,
          }}
        >
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <div>
              <div
                style={{
                  fontSize: L.unit * 1.9,
                  fontWeight: 700,
                  letterSpacing: '0.18em',
                  textTransform: 'uppercase',
                  color: ATELIER.terracotta,
                }}
              >
                Guided Split-Screen Measure Mode
              </div>
              <h2
                style={{
                  margin: 0,
                  marginTop: L.unit * 0.6,
                  fontFamily: FONT_SERIF,
                  fontSize: L.unit * 6.0,
                  fontWeight: 700,
                  color: ATELIER.ink,
                }}
              >
                One-Handed Studio Ergonomics
              </h2>
            </div>

            {/* Instant Unit Toggle Pill */}
            <div
              style={{
                display: 'flex',
                gap: L.unit * 0.8,
                padding: L.unit * 0.7,
                borderRadius: L.unit * 1.4,
                background: ATELIER.card,
                border: `2px solid ${ATELIER.border}`,
                transform: `scale(${1 + 0.04 * kick})`,
              }}
            >
              {(['IN', 'CM'] as const).map((u) => {
                const active = (u === 'CM') === isCm;
                return (
                  <div
                    key={u}
                    style={{
                      padding: `${L.unit * 1.0}px ${L.unit * 2.4}px`,
                      borderRadius: L.unit * 1.0,
                      background: active ? ATELIER.ink : 'transparent',
                      color: active ? '#FFFFFF' : ATELIER.slate,
                      fontSize: L.unit * 2.2,
                      fontWeight: 800,
                    }}
                  >
                    {u}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Progress Bar */}
          <div
            style={{
              background: ATELIER.card,
              border: `1.5px solid ${ATELIER.border}`,
              borderRadius: L.unit * 1.6,
              padding: `${L.unit * 1.6}px ${L.unit * 2.4}px`,
              display: 'flex',
              alignItems: 'center',
              gap: L.unit * 2.4,
            }}
          >
            <span
              style={{
                fontSize: L.unit * 2.0,
                fontWeight: 700,
                color: ATELIER.ink,
                fontVariantNumeric: 'tabular-nums',
                whiteSpace: 'nowrap',
              }}
            >
              {progressCount} / 12 measurements recorded
            </span>
            <div
              style={{
                flex: 1,
                height: L.unit * 1.4,
                borderRadius: 999,
                background: ATELIER.border,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${(progressCount / 12) * 100}%`,
                  height: '100%',
                  borderRadius: 999,
                  background: ATELIER.sage,
                }}
              />
            </div>
          </div>

          {/* Active Input Mockup Card */}
          <div
            style={{
              background: ATELIER.card,
              border: `3px solid ${ATELIER.terracotta}66`,
              borderRadius: L.unit * 2.4,
              padding: `${L.unit * 3.8}px ${L.unit * 4.2}px`,
              boxShadow: '0 22px 50px rgba(28, 25, 23, 0.09)',
              display: 'grid',
              gridTemplateColumns: '1.25fr 1fr',
              gap: L.unit * 4,
              alignItems: 'center',
            }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: L.unit * 1.8, fontWeight: 700, color: ATELIER.terracotta, letterSpacing: '0.12em' }}>
                  STEP 6 OF 12 · DRESS / EVENING GOWN
                </span>
                <span
                  style={{
                    padding: `${L.unit * 0.5}px ${L.unit * 1.4}px`,
                    borderRadius: 999,
                    background: `${ATELIER.sage}16`,
                    color: ATELIER.sage,
                    fontSize: L.unit * 1.6,
                    fontWeight: 700,
                  }}
                >
                  2-Finger Ease
                </span>
              </div>

              <div
                style={{
                  marginTop: L.unit * 1.2,
                  fontFamily: FONT_SERIF,
                  fontSize: L.unit * 4.5,
                  fontWeight: 700,
                  color: ATELIER.ink,
                }}
              >
                Full Bust / Chest
              </div>

              <div
                style={{
                  marginTop: L.unit * 2.2,
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: L.unit * 1.5,
                  padding: `${L.unit * 1.8}px ${L.unit * 2.6}px`,
                  borderRadius: L.unit * 1.6,
                  background: ATELIER.linen,
                  border: `2px solid ${ATELIER.border}`,
                }}
              >
                <span
                  style={{
                    fontSize: L.unit * 6.4,
                    fontWeight: 800,
                    fontVariantNumeric: 'tabular-nums',
                    color: ATELIER.ink,
                  }}
                >
                  {displayValue}
                </span>
                <span style={{ fontSize: L.unit * 2.8, fontWeight: 700, color: ATELIER.slate }}>
                  {isCm ? 'cm' : 'in'}
                </span>
              </div>
            </div>

            {/* Quick-Tap Fraction Chips & Flow Buttons */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: L.unit * 2.2 }}>
              <div style={{ fontSize: L.unit * 1.8, fontWeight: 700, color: ATELIER.slate }}>
                Quick-Tap Tailor Fractions (Lossless 1 in = 2.54 cm)
              </div>
              <div style={{ display: 'flex', gap: L.unit * 1.6 }}>
                {CHIPS.map((c, idx) => {
                  const hit = idx === chipIdx;
                  return (
                    <div
                      key={c}
                      style={{
                        flex: 1,
                        textAlign: 'center',
                        padding: `${L.unit * 1.8}px 0`,
                        borderRadius: L.unit * 1.4,
                        background: hit ? ATELIER.terracotta : ATELIER.linen,
                        color: hit ? '#FFFFFF' : ATELIER.ink,
                        border: `2px solid ${hit ? ATELIER.terracotta : ATELIER.border}`,
                        fontSize: L.unit * 2.4,
                        fontWeight: 800,
                        fontVariantNumeric: 'tabular-nums',
                        transform: `scale(${hit ? 1 + 0.06 * kick : 1})`,
                      }}
                    >
                      {c}
                    </div>
                  );
                })}
              </div>
              <div style={{ display: 'flex', gap: L.unit * 1.5 }}>
                <div
                  style={{
                    flex: 1,
                    textAlign: 'center',
                    padding: `${L.unit * 1.5}px`,
                    borderRadius: L.unit * 1.4,
                    border: `2px solid ${ATELIER.border}`,
                    fontSize: L.unit * 2.0,
                    fontWeight: 700,
                    color: ATELIER.ink,
                  }}
                >
                  ‹ Previous
                </div>
                <div
                  style={{
                    flex: 1,
                    textAlign: 'center',
                    padding: `${L.unit * 1.5}px`,
                    borderRadius: L.unit * 1.4,
                    background: ATELIER.terracotta,
                    fontSize: L.unit * 2.0,
                    fontWeight: 700,
                    color: '#FFFFFF',
                  }}
                >
                  Next ›
                </div>
              </div>
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
