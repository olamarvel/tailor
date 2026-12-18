import React from 'react';
import { AbsoluteFill } from 'remotion';
import { useLayout } from '../beatframe';
import { ATELIER } from '../theme';

export const AtelierGrid: React.FC<{ opacity?: number }> = ({ opacity = 0.45 }) => {
  const L = useLayout();
  const step = L.unit * 6;
  const cols = Math.ceil(L.width / step);
  const rows = Math.ceil(L.height / step);

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', opacity }}>
      <svg width={L.width} height={L.height}>
        {Array.from({ length: cols + 1 }, (_, i) => (
          <line
            key={`v-${i}`}
            x1={i * step}
            y1={0}
            x2={i * step}
            y2={L.height}
            stroke={ATELIER.border}
            strokeWidth={1}
          />
        ))}
        {Array.from({ length: rows + 1 }, (_, i) => (
          <line
            key={`h-${i}`}
            x1={0}
            y1={i * step}
            x2={L.width}
            y2={i * step}
            stroke={ATELIER.border}
            strokeWidth={1}
          />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

export const StitchLogoMark: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 128 128" fill="none">
    <rect width="128" height="128" rx="28" fill="#FAF8F5" />
    <rect x="6" y="6" width="116" height="116" rx="22" stroke="#E7E2DA" strokeWidth="3.5" />
    <path
      d="M64 24C52 24 44 33 44 44C44 52 49 58 54 62L46 102H82L74 62C79 58 84 52 84 44C84 33 76 24 64 24Z"
      stroke="#1C1917"
      strokeWidth="4.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M32 66C44 73 84 73 96 66"
      stroke="#D97706"
      strokeWidth="7.5"
      strokeLinecap="round"
    />
    <path
      d="M32 66C44 73 84 73 96 66"
      stroke="#1C1917"
      strokeWidth="1.8"
      strokeDasharray="2 6"
      strokeLinecap="round"
    />
    <circle cx="64" cy="44" r="4.5" fill="#C25E3E" />
  </svg>
);

export const MeasuringTapeBar: React.FC<{
  width: number;
  height: number;
  progress: number;
}> = ({ width, height, progress }) => {
  const clamped = Math.max(0, Math.min(1, progress));
  const fillW = width * clamped;
  const tickCount = Math.floor(fillW / 18);

  return (
    <svg width={width} height={height} style={{ overflow: 'visible' }}>
      <rect
        x={0}
        y={0}
        width={fillW}
        height={height}
        rx={height / 2}
        fill={ATELIER.tape}
        stroke={ATELIER.amber}
        strokeWidth={2}
      />
      {Array.from({ length: tickCount }, (_, i) => {
        const x = 14 + i * 18;
        const tall = i % 4 === 0 ? height * 0.55 : height * 0.3;
        return (
          <line
            key={i}
            x1={x}
            y1={0}
            x2={x}
            y2={tall}
            stroke={ATELIER.ink}
            strokeWidth={i % 4 === 0 ? 2.5 : 1.5}
          />
        );
      })}
    </svg>
  );
};
