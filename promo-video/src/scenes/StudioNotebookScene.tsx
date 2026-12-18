import React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import { useBeat, useEnergy, useLayout, usePop, usePulse, useSceneTime } from '../beatframe';
import type { SceneProps } from '../schema';
import { ATELIER, FONT_SERIF } from '../theme';
import { AtelierGrid } from './AtelierChrome';

const EASE_LEVELS = ['Body Only', 'Fitted', 'Tailored', 'Relaxed'] as const;

// bar:12+1beat (21.014s) -> hit:3 (27.446s): Client Notebook, Ease Calculator, Canvas Sketch & Voice Memos
export const StudioNotebookScene: React.FC<SceneProps> = ({ video }) => {
  const L = useLayout();
  const st = useSceneTime();
  const pop = usePop(0, 12);
  const beat = usePulse('beat', 7);
  const energy = useEnergy();
  const { beatInBar } = useBeat();

  const easeIdx = (beatInBar - 1) % EASE_LEVELS.length;
  const sketchDraw = interpolate(st, [0.3, 4.5], [0.1, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ background: video.background }}>
      <AtelierGrid opacity={0.45} />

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
            display: 'flex',
            flexDirection: 'column',
            gap: L.unit * 2.8,
            transform: `scale(${0.94 + 0.06 * pop})`,
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <div
              style={{
                fontSize: L.unit * 1.9,
                fontWeight: 700,
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                color: ATELIER.sage,
              }}
            >
              Complete Digital Tailor&apos;s Notebook
            </div>
            <h2
              style={{
                margin: 0,
                marginTop: L.unit * 0.5,
                fontFamily: FONT_SERIF,
                fontSize: L.unit * 5.8,
                fontWeight: 700,
                color: ATELIER.ink,
              }}
            >
              Clients, Ease Formulas, Sketches &amp; Print Cards
            </h2>
          </div>

          {/* 2x2 Bento Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: L.unit * 2.6,
            }}
          >
            {/* Card 1: Client Sessions & Deltas */}
            <div
              style={{
                background: ATELIER.card,
                border: `2px solid ${ATELIER.border}`,
                borderRadius: L.unit * 2.0,
                padding: L.unit * 2.8,
              }}
            >
              <div style={{ fontSize: L.unit * 1.7, fontWeight: 700, color: ATELIER.slate, textTransform: 'uppercase' }}>
                Versioned Client Sessions
              </div>
              <div style={{ marginTop: L.unit * 1.6, display: 'flex', flexDirection: 'column', gap: L.unit * 1.2 }}>
                {[
                  { name: 'Amaka Okafor', job: 'Evening Gown · Dec 2026', delta: '+0.5"', color: ATELIER.amber },
                  { name: 'Tunde Adeyemi', job: 'Bespoke Suit & Agbada', delta: 'Measured', color: ATELIER.sage },
                ].map((c) => (
                  <div
                    key={c.name}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: `${L.unit * 1.3}px ${L.unit * 1.8}px`,
                      borderRadius: L.unit * 1.2,
                      background: ATELIER.linen,
                      border: `1.5px solid ${ATELIER.border}`,
                    }}
                  >
                    <div>
                      <div style={{ fontFamily: FONT_SERIF, fontSize: L.unit * 2.4, fontWeight: 700 }}>{c.name}</div>
                      <div style={{ fontSize: L.unit * 1.6, color: ATELIER.slate }}>{c.job}</div>
                    </div>
                    <span
                      style={{
                        padding: `${L.unit * 0.4}px ${L.unit * 1.2}px`,
                        borderRadius: 999,
                        background: `${c.color}20`,
                        color: c.color,
                        fontSize: L.unit * 1.6,
                        fontWeight: 700,
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {c.delta}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Card 2: Ease Allowance Calculator */}
            <div
              style={{
                background: ATELIER.card,
                border: `2px solid ${ATELIER.border}`,
                borderRadius: L.unit * 2.0,
                padding: L.unit * 2.8,
              }}
            >
              <div style={{ fontSize: L.unit * 1.7, fontWeight: 700, color: ATELIER.slate, textTransform: 'uppercase' }}>
                Ease Allowance Preview
              </div>
              <div style={{ display: 'flex', gap: L.unit * 1.0, marginTop: L.unit * 1.6 }}>
                {EASE_LEVELS.map((lvl, idx) => (
                  <span
                    key={lvl}
                    style={{
                      padding: `${L.unit * 0.7}px ${L.unit * 1.5}px`,
                      borderRadius: 999,
                      background: idx === easeIdx ? ATELIER.terracotta : ATELIER.linen,
                      color: idx === easeIdx ? '#FFFFFF' : ATELIER.slate,
                      border: `1.5px solid ${idx === easeIdx ? ATELIER.terracotta : ATELIER.border}`,
                      fontSize: L.unit * 1.6,
                      fontWeight: 700,
                    }}
                  >
                    {lvl}
                  </span>
                ))}
              </div>
              <div
                style={{
                  marginTop: L.unit * 2.0,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                  padding: `${L.unit * 1.5}px ${L.unit * 2.0}px`,
                  borderRadius: L.unit * 1.2,
                  background: ATELIER.linen,
                }}
              >
                <span style={{ fontSize: L.unit * 2.0, fontWeight: 600 }}>Full Bust / Chest</span>
                <span style={{ fontSize: L.unit * 2.4, fontWeight: 800, fontVariantNumeric: 'tabular-nums' }}>
                  37.5&quot; <span style={{ color: ATELIER.terracotta }}>→ {(37.5 + easeIdx * 1.75).toFixed(2)}&quot;</span>
                </span>
              </div>
            </div>

            {/* Card 3: Canvas Sketch Pad */}
            <div
              style={{
                background: ATELIER.card,
                border: `2px solid ${ATELIER.border}`,
                borderRadius: L.unit * 2.0,
                padding: L.unit * 2.8,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: L.unit * 2,
              }}
            >
              <div>
                <div style={{ fontSize: L.unit * 1.7, fontWeight: 700, color: ATELIER.slate, textTransform: 'uppercase' }}>
                  Canvas Sketch Pad &amp; Swatches
                </div>
                <div style={{ marginTop: L.unit * 0.8, fontSize: L.unit * 2.1, fontWeight: 700 }}>
                  Front Bodice · Full Figure · Trouser Flat
                </div>
                <div style={{ marginTop: L.unit * 0.6, fontSize: L.unit * 1.7, color: ATELIER.slate }}>
                  Pen, chalk highlighter &amp; compressed fabric photos
                </div>
              </div>
              <svg width={L.unit * 15} height={L.unit * 12} viewBox="0 0 160 130">
                <rect width="160" height="130" rx="12" fill={ATELIER.linen} stroke={ATELIER.border} strokeWidth="2" />
                <path
                  d="M 52 24 L 35 36 L 44 76 L 48 110 L 112 110 L 116 76 L 125 36 L 108 24 Q 80 42 52 24 Z"
                  fill="none"
                  stroke={ATELIER.terracotta}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  pathLength={100}
                  strokeDasharray={`${sketchDraw * 100} 100`}
                />
              </svg>
            </div>

            {/* Card 4: Voice Memos & Print Cutting Card */}
            <div
              style={{
                background: ATELIER.card,
                border: `2px solid ${ATELIER.border}`,
                borderRadius: L.unit * 2.0,
                padding: L.unit * 2.8,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: L.unit * 1.7, fontWeight: 700, color: ATELIER.slate, textTransform: 'uppercase' }}>
                  Voice Memos &amp; Print / PDF Card
                </span>
                <span
                  style={{
                    padding: `${L.unit * 0.4}px ${L.unit * 1.2}px`,
                    borderRadius: 999,
                    background: ATELIER.ink,
                    color: '#FFFFFF',
                    fontSize: L.unit * 1.4,
                    fontWeight: 700,
                    transform: `scale(${1 + 0.04 * beat})`,
                  }}
                >
                  JSON Backup Ready
                </span>
              </div>

              {/* Song-energy reactive waveform bars */}
              <div style={{ display: 'flex', alignItems: 'center', gap: L.unit * 0.8, height: L.unit * 6, marginTop: L.unit * 1.5 }}>
                {Array.from({ length: 20 }, (_, i) => {
                  const h = (0.28 + 0.72 * Math.abs(Math.sin(st * 5 + i * 0.6)) * (0.5 + energy)) * 100;
                  return (
                    <div
                      key={i}
                      style={{
                        flex: 1,
                        height: `${Math.min(100, h)}%`,
                        borderRadius: 999,
                        background: i % 3 === 0 ? ATELIER.terracotta : ATELIER.sage,
                      }}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
