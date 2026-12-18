import React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import { Burst, Flash, mix, useBeat, useLabel, useLayout, usePop, usePulse, useSongTime } from '../beatframe';
import type { SceneProps } from '../schema';
import { ATELIER, FONT_SERIF } from '../theme';

const STEPS = [
  {
    badge: '3D SURFACE',
    title: 'Full Bust / Chest',
    pin: 'Fullest Part of Bust',
    ease: '2-Finger Ease',
    path: 'M 80 138 Q 120 147 160 138',
    backPath: 'M 80 138 Q 120 130 160 138',
    pinPos: { x: 120, y: 143 },
  },
  {
    badge: '2D AUTO-ZOOM',
    title: 'Natural Waist',
    pin: 'Natural Waist Crease',
    ease: '2-Finger Ease',
    path: 'M 86 186 Q 120 193 154 186',
    backPath: 'M 86 186 Q 120 179 154 186',
    pinPos: { x: 120, y: 189 },
  },
  {
    badge: 'FRONT · SIDE · BACK',
    title: 'Full Hip / Seat',
    pin: 'Fullest Seat Projection',
    ease: 'Relaxed Ease',
    path: 'M 73 234 Q 120 242 167 234',
    backPath: 'M 73 234 Q 120 226 167 234',
    pinPos: { x: 120, y: 238 },
  },
] as const;

// hit:1 (7.314s) -> hit:2 (13.746s): Programmatic 3D & 2D Croquis + animated tape wrap + landmarks
export const VisualizerDropScene: React.FC<SceneProps> = ({ video }) => {
  const L = useLayout();
  const t = useSongTime();
  const at = useLabel();
  const pop = usePop(0, 12);
  const kick = usePulse('kick', 11);
  const beat = usePulse('beat', 7);
  const { barPhase } = useBeat();

  const hit1 = at('hit:1');
  const bar6 = at('bar:6');
  const bar7 = at('bar:7');

  const activeIdx = t < bar6 ? 0 : t < bar7 ? 1 : 2;
  const active = STEPS[activeIdx];
  const tapeProgress = Math.min(1, Math.max(0.1, ((t - hit1) % 1.711) / 1.25));

  return (
    <AbsoluteFill style={{ background: video.background }}>
      <Burst
        colors={[ATELIER.linen, mix(ATELIER.linen, ATELIER.border, 0.45)]}
        rays={18}
        spin={0.018}
      />
      <Flash kind="hit" color="#FFFFFF" strength={0.6} decay={8} />

      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: `${L.safe.top}px ${L.safe.left}px`,
        }}
      >
        <div
          style={{
            width: L.safe.width,
            display: 'grid',
            gridTemplateColumns: '1fr 1.15fr',
            gap: L.unit * 4.5,
            alignItems: 'center',
          }}
        >
          {/* Left: Vector Atelier Croquis Card */}
          <div
            style={{
              background: ATELIER.card,
              border: `2px solid ${ATELIER.border}`,
              borderRadius: L.unit * 2.5,
              padding: L.unit * 3,
              boxShadow: '0 20px 45px rgba(28, 25, 23, 0.08)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              transform: `scale(${(0.92 + 0.08 * pop) * (1 + 0.015 * beat)})`,
            }}
          >
            <div
              style={{
                width: '100%',
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: L.unit * 1.5,
              }}
            >
              <span
                style={{
                  padding: `${L.unit * 0.5}px ${L.unit * 1.4}px`,
                  borderRadius: 999,
                  background: ATELIER.ink,
                  color: '#FFFFFF',
                  fontSize: L.unit * 1.5,
                  fontWeight: 700,
                }}
              >
                {active.badge}
              </span>
              <span
                style={{
                  padding: `${L.unit * 0.5}px ${L.unit * 1.4}px`,
                  borderRadius: 999,
                  background: `${ATELIER.sage}18`,
                  color: ATELIER.sage,
                  fontSize: L.unit * 1.5,
                  fontWeight: 700,
                }}
              >
                {active.ease}
              </span>
            </div>

            <svg
              width={L.unit * 34}
              height={L.unit * 56}
              viewBox="0 0 240 420"
            >
              <defs>
                <linearGradient id="promoCroquis" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#EAE3D5" />
                  <stop offset="50%" stopColor="#F9F6F0" />
                  <stop offset="100%" stopColor="#E4DDD0" />
                </linearGradient>
              </defs>
              <line x1="120" y1="16" x2="120" y2="404" stroke="#E7E2DA" strokeDasharray="4 4" />
              <ellipse cx="120" cy="42" rx="18" ry="22" fill="url(#promoCroquis)" stroke="#57534E" strokeWidth="1.6" />
              <rect x="107" y="62" width="26" height="16" fill="url(#promoCroquis)" stroke="#57534E" strokeWidth="1.3" />
              <path
                d="M 103 76 L 74 94 L 46 226 L 56 229 L 76 142 L 82 142 L 85 184 C 82 204, 71 220, 72 240 L 87 398 L 106 398 L 116 254 L 124 254 L 134 398 L 153 398 L 168 240 C 169 220, 158 204, 155 184 L 158 142 L 164 142 L 184 229 L 194 226 L 166 94 L 137 76 Z"
                fill="url(#promoCroquis)"
                stroke="#1C1917"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              {/* Back wrap */}
              <path
                d={active.backPath}
                fill="none"
                stroke={ATELIER.amber}
                strokeWidth="4.5"
                strokeDasharray="4 4"
                strokeOpacity={0.45}
              />
              {/* Animated tape ribbon */}
              <path
                d={active.path}
                fill="none"
                stroke={ATELIER.tape}
                strokeWidth="8"
                strokeLinecap="round"
                pathLength={100}
                strokeDasharray={`${tapeProgress * 100} 100`}
              />
              <path
                d={active.path}
                fill="none"
                stroke={ATELIER.ink}
                strokeWidth="1.6"
                strokeDasharray="2 5"
              />
              {/* Pulsing Sage Chalk landmark pin */}
              <circle
                cx={active.pinPos.x}
                cy={active.pinPos.y}
                r={7 + 6 * kick}
                fill={ATELIER.sage}
                fillOpacity={0.28}
              />
              <circle
                cx={active.pinPos.x}
                cy={active.pinPos.y}
                r={4.5}
                fill={ATELIER.sage}
                stroke="#FFFFFF"
                strokeWidth="1.5"
              />
            </svg>
          </div>

          {/* Right: Editorial Copy & Anatomical Stepper */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: L.unit * 2.5 }}>
            <div
              style={{
                fontSize: L.unit * 2.0,
                fontWeight: 700,
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                color: ATELIER.sage,
              }}
            >
              Interactive 3D &amp; 2D Engine
            </div>
            <h2
              style={{
                margin: 0,
                fontFamily: FONT_SERIF,
                fontSize: L.unit * 6.4,
                fontWeight: 700,
                lineHeight: 1.05,
                color: ATELIER.ink,
              }}
            >
              Surface-Hugging 3D &amp; Auto-Zoom Guides
            </h2>
            <p
              style={{
                margin: 0,
                fontSize: L.unit * 2.3,
                color: ATELIER.slate,
                lineHeight: 1.45,
              }}
            >
              Rotate Female &amp; Male 3D models 360° or scrub step-by-step across Front, Side, and Back views with landmark pins and mistake warnings.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: L.unit * 1.4, marginTop: L.unit }}>
              {STEPS.map((st, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <div
                    key={st.title}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: `${L.unit * 1.6}px ${L.unit * 2.4}px`,
                      borderRadius: L.unit * 1.5,
                      background: isActive ? ATELIER.card : 'rgba(255,255,255,0.55)',
                      border: `2px solid ${isActive ? ATELIER.terracotta : ATELIER.border}`,
                      transform: `scale(${isActive ? 1 + 0.02 * kick : 1})`,
                    }}
                  >
                    <div>
                      <div style={{ fontSize: L.unit * 2.3, fontWeight: 700, color: ATELIER.ink }}>
                        {st.title}
                      </div>
                      <div style={{ fontSize: L.unit * 1.7, color: ATELIER.sage, fontWeight: 600 }}>
                        Pin: {st.pin}
                      </div>
                    </div>
                    <span
                      style={{
                        fontSize: L.unit * 1.6,
                        fontWeight: 700,
                        color: isActive ? ATELIER.terracotta : ATELIER.slate,
                      }}
                    >
                      {Math.round(interpolate(barPhase, [0, 1], [65, 100]))}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
