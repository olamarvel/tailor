import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { AlertTriangle, Pause, Play, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import type {
  BodyForm,
  BodyZone,
  MeasurementDefinition,
  ViewAngle,
} from '../core/types';
import { CroquisSilhouette } from './croquis/CroquisSilhouette';
import { Mannequin3D } from './Mannequin3D';

interface MeasurementVisualizerProps {
  measurement: MeasurementDefinition;
  bodyForm: BodyForm;
  onBodyFormChange: (form: BodyForm) => void;
  onSelectZone?: (zone: BodyZone) => void;
  compact?: boolean;
}

const ZONE_VIEWBOX: Record<BodyZone, string> = {
  neck: '30 15 180 165',
  shoulders: '10 35 220 175',
  chest: '10 55 220 190',
  waist: '10 105 220 190',
  hips: '10 150 220 195',
  arms: '5 60 230 220',
  legs: '25 195 190 235',
};

export const MeasurementVisualizer: React.FC<MeasurementVisualizerProps> = ({
  measurement,
  bodyForm,
  onBodyFormChange,
  onSelectZone,
  compact = false,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [viewAngle, setViewAngle] = useState<ViewAngle>(measurement.primaryView);
  const [isPlaying, setIsPlaying] = useState<boolean>(!prefersReducedMotion);
  const [speed, setSpeed] = useState<0.5 | 1>(1);
  const [progress, setProgress] = useState<number>(prefersReducedMotion ? 1 : 0);
  const [mode, setMode] = useState<'3d' | '2d'>('3d');
  const [autoZoom2D, setAutoZoom2D] = useState<boolean>(true);
  const pathRef = useRef<SVGPathElement | null>(null);

  // Auto-switch to primary view when measurement changes
  useEffect(() => {
    setViewAngle(measurement.primaryView);
    setProgress(prefersReducedMotion ? 1 : 0);
    setIsPlaying(!prefersReducedMotion);
  }, [measurement.id, measurement.primaryView, prefersReducedMotion]);

  // Smooth 30fps animation loop when playing (avoids React 19 rAF nested update limit)
  useEffect(() => {
    if (!isPlaying) return;
    let lastTime = performance.now();
    const intervalId = window.setInterval(() => {
      const now = performance.now();
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      setProgress((prev) => {
        const next = prev + dt * 0.42 * speed;
        return next >= 1 ? 0 : next;
      });
    }, 33);

    return () => window.clearInterval(intervalId);
  }, [isPlaying, speed]);

  // Compute traveling tape-head position & angle without setState in useEffect
  let tipPos: { x: number; y: number; angle: number } | null = null;
  if (pathRef.current && progress > 0.02) {
    try {
      const total = pathRef.current.getTotalLength();
      if (total > 0) {
        const dist = Math.max(0, Math.min(total, total * progress));
        const pt = pathRef.current.getPointAtLength(dist);
        const prevPt = pathRef.current.getPointAtLength(Math.max(0, dist - 2));
        const angle = (Math.atan2(pt.y - prevPt.y, pt.x - prevPt.x) * 180) / Math.PI;
        tipPos = { x: pt.x, y: pt.y, angle };
      }
    } catch {
      tipPos = null;
    }
  }

  const viewConfig = measurement.views[viewAngle];
  const activeStepIndex = progress < 0.33 ? 0 : progress < 0.66 ? 1 : 2;

  return (
    <div className="flex flex-col gap-3">
      {/* Top Controls: Body Form & View Angle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          className="inline-flex rounded-lg border border-[#E7E2DA] bg-[#FAF8F5] p-0.5"
          role="group"
          aria-label="Body form selector"
        >
          {(['female', 'male', 'neutral'] as BodyForm[]).map((form) => (
            <button
              key={form}
              type="button"
              onClick={() => onBodyFormChange(form)}
              className={`min-h-[36px] rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors ${
                bodyForm === form
                  ? 'bg-[#1C1917] text-white'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              {form}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <div className="inline-flex rounded-lg border border-[#E7E2DA] bg-[#FAF8F5] p-0.5">
            {(['3d', '2d'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`min-h-[36px] rounded-md px-2.5 py-1 text-xs font-bold uppercase transition-colors ${
                  mode === m
                    ? 'bg-[#0F766E] text-white'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <div
            className="inline-flex rounded-lg border border-[#E7E2DA] bg-[#FAF8F5] p-0.5"
            role="group"
            aria-label="View angle selector"
          >
          {(['front', 'side', 'back'] as ViewAngle[]).map((angle) => (
            <button
              key={angle}
              type="button"
              onClick={() => setViewAngle(angle)}
              className={`min-h-[36px] rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors ${
                viewAngle === angle
                  ? 'bg-[#C25E3E] text-white'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              {angle}
            </button>
          ))}
          </div>
        </div>
      </div>

      {/* 3D Mannequin or 2D SVG Croquis + Animated Measuring Tape */}
      <div
        className={`relative flex items-center justify-center rounded-xl border border-[#E7E2DA] bg-[#FFFFFF] ${
          compact ? 'h-[240px]' : 'h-[340px] sm:h-[380px]'
        }`}
      >
        {mode === '3d' ? (
          <Mannequin3D
            bodyForm={bodyForm}
            viewAngle={viewAngle}
            measurement={measurement}
            progress={progress}
          />
        ) : (
        <svg
          viewBox={
            autoZoom2D && measurement.id !== 'full_garment_length'
              ? ZONE_VIEWBOX[measurement.zone]
              : '0 0 240 440'
          }
          className="h-full w-auto max-w-full select-none transition-all duration-300"
          aria-label={`${measurement.name} on ${bodyForm} ${viewAngle} view`}
        >
          <defs>
            <filter id="tapeShadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="1.5" stdDeviation="1.5" floodColor="#1C1917" floodOpacity="0.22" />
            </filter>
          </defs>

          <CroquisSilhouette
            bodyForm={bodyForm}
            viewAngle={viewAngle}
            activeZone={measurement.zone}
            onSelectZone={onSelectZone}
          />

          {/* Side-view floor-parallel levelness guide for circumferences */}
          {viewAngle === 'side' && measurement.kind === 'circumference' && viewConfig.landmarks[0] && (
            <line
              x1="40"
              y1={viewConfig.landmarks[0].y}
              x2="200"
              y2={viewConfig.landmarks[0].y}
              stroke="#0F766E"
              strokeWidth="0.9"
              strokeDasharray="3 3"
              strokeOpacity="0.45"
            />
          )}

          {/* Rear wrap (for circumferences) */}
          {viewConfig.backWrapPath && (
            <motion.path
              d={viewConfig.backWrapPath}
              fill="none"
              stroke="#D97706"
              strokeWidth="4.5"
              strokeDasharray="4 4"
              strokeOpacity={0.4}
              strokeLinecap="round"
              initial={false}
              animate={{ pathLength: progress }}
              transition={{ duration: 0 }}
            />
          )}

          {/* Hidden measurement path ref for exact getPointAtLength */}
          <path ref={pathRef} d={viewConfig.frontPath} fill="none" stroke="none" />

          {/* Front / Primary Measuring Tape Ribbon */}
          <g filter="url(#tapeShadow)">
            <motion.path
              d={viewConfig.frontPath}
              fill="none"
              stroke="#FACC15"
              strokeWidth="7.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={false}
              animate={{ pathLength: progress }}
              transition={{ duration: 0 }}
            />
            <motion.path
              d={viewConfig.frontPath}
              fill="none"
              stroke="#D97706"
              strokeWidth="7.5"
              strokeOpacity={0.35}
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={false}
              animate={{ pathLength: progress }}
              transition={{ duration: 0 }}
            />
            {/* Tape hash marks */}
            <motion.path
              d={viewConfig.frontPath}
              fill="none"
              stroke="#1C1917"
              strokeWidth="1.6"
              strokeDasharray="1.5 5.5"
              strokeLinecap="round"
              initial={false}
              animate={{ pathLength: progress }}
              transition={{ duration: 0 }}
            />
          </g>

          {/* Traveling Metal-Tipped Tape Head & Directional Arrow */}
          {tipPos && progress > 0.02 && (
            <g transform={`translate(${tipPos.x}, ${tipPos.y}) rotate(${tipPos.angle})`}>
              <rect
                x="-3"
                y="-4.5"
                width="7"
                height="9"
                rx="1.5"
                fill="#57534E"
                stroke="#1C1917"
                strokeWidth="1"
              />
              <path d="M 5 -3.5 L 10 0 L 5 3.5 Z" fill="#C25E3E" />
            </g>
          )}

          {/* Pulsing Anatomical Landmark Pins */}
          {viewConfig.landmarks.map((pin) => {
            const boxW = Math.max(46, pin.label.length * 5.2 + 10);
            const labelX = pin.x > 110 ? Math.max(12, pin.x - boxW / 2) : pin.x + 8;
            const labelY = pin.x > 110 ? pin.y - 18 : pin.y - 6;
            return (
              <g key={pin.label}>
                <motion.circle
                  cx={pin.x}
                  cy={pin.y}
                  r={7}
                  fill="#0F766E"
                  fillOpacity={0.25}
                  style={{ transformOrigin: `${pin.x}px ${pin.y}px` }}
                  animate={
                    prefersReducedMotion
                      ? undefined
                      : { scale: [1, 1.6, 1], opacity: [0.6, 0.15, 0.6] }
                  }
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                />
                <circle cx={pin.x} cy={pin.y} r={3.5} fill="#0F766E" stroke="#FFFFFF" strokeWidth="1.2" />
                <g transform={`translate(${labelX}, ${labelY})`}>
                  <rect
                    x="0"
                    y="-9"
                    width={boxW}
                    height="15"
                    rx="4"
                    fill="#1C1917"
                    fillOpacity="0.88"
                  />
                  <text
                    x="5"
                    y="1.5"
                    fill="#FFFFFF"
                    fontSize="8.5"
                    fontWeight="500"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                  >
                    {pin.label}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>
        )}

        {/* 2D Auto-Zoom & Ease Badges */}
        {mode === '2d' && (
          <div className="absolute right-2.5 top-2.5 flex items-center gap-1.5">
            {measurement.easeBadge === '2-Finger Ease' && (
              <span className="rounded-full border border-[#0F766E]/30 bg-[#0F766E]/10 px-2.5 py-0.5 text-[10px] font-semibold text-[#0F766E]">
                ✌ 2-Finger Ease
              </span>
            )}
            <button
              type="button"
              onClick={() => setAutoZoom2D((z) => !z)}
              className="flex h-7 items-center gap-1 rounded-full border border-[#E7E2DA] bg-[#FAF8F5]/95 px-2.5 text-[10px] font-semibold text-[#1C1917] hover:border-[#C25E3E]"
              title="Toggle zone auto-zoom"
            >
              {autoZoom2D ? <ZoomOut className="h-3 w-3" /> : <ZoomIn className="h-3 w-3" />}
              {autoZoom2D ? 'Full Body' : 'Zoom Zone'}
            </button>
          </div>
        )}

        {/* Playback & Scrub Overlay Bar */}
        <div className="absolute bottom-2 left-2 right-2 flex items-center gap-2 rounded-lg border border-[#E7E2DA] bg-[#FAF8F5]/95 px-2.5 py-1.5 backdrop-blur-sm">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#1C1917] text-white hover:bg-[#C25E3E] transition-colors"
            aria-label={isPlaying ? 'Pause animation' : 'Play animation'}
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>

          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(progress * 100)}
            onChange={(e) => {
              setIsPlaying(false);
              setProgress(Number(e.target.value) / 100);
            }}
            aria-label="Scrub measurement animation"
            className="h-1.5 w-full cursor-pointer accent-[#C25E3E]"
          />

          <button
            type="button"
            onClick={() => setSpeed((s) => (s === 1 ? 0.5 : 1))}
            className="min-w-[38px] rounded-md border border-[#E7E2DA] bg-white px-1.5 py-1 text-[11px] font-semibold tabular-nums text-[#1C1917]"
            aria-label="Toggle playback speed"
          >
            {speed}x
          </button>

          <button
            type="button"
            onClick={() => {
              setProgress(0);
              setIsPlaying(true);
            }}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#E7E2DA] bg-white text-[#57534E] hover:text-[#1C1917]"
            aria-label="Replay animation"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Visual Ease & Posture Callout Card (with synced step highlight) */}
      {!compact && (
        <div className="rounded-xl border border-[#E7E2DA] bg-white p-3.5">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#57534E]">
              {measurement.category}
            </span>
            <span className="rounded-full bg-[#0F766E]/10 px-2.5 py-0.5 text-xs font-semibold text-[#0F766E]">
              {measurement.easeBadge}
            </span>
          </div>

          <ol className="space-y-1.5 text-xs leading-relaxed text-[#1C1917]">
            {measurement.steps.map((step, idx) => {
              const isStepActive = idx === activeStepIndex;
              const jumpTo = idx === 0 ? 0.15 : idx === 1 ? 0.5 : 0.88;
              return (
                <li
                  key={idx}
                  onClick={() => {
                    setIsPlaying(false);
                    setProgress(jumpTo);
                  }}
                  className={`flex cursor-pointer gap-2 rounded-lg px-2 py-1 transition-colors ${
                    isStepActive ? 'bg-[#C25E3E]/10 font-medium' : 'hover:bg-[#FAF8F5]'
                  }`}
                >
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                      isStepActive
                        ? 'bg-[#C25E3E] text-white'
                        : 'border border-[#E7E2DA] bg-[#FAF8F5] text-[#C25E3E]'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              );
            })}
          </ol>

          <div className="mt-3 flex items-start gap-2 rounded-lg border border-[#D97706]/25 bg-[#D97706]/5 p-2.5 text-xs text-[#1C1917]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
            <div>
              <span className="font-semibold">Common Mistake: </span>
              <span className="text-[#57534E]">{measurement.commonMistake}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
