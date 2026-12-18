import React from 'react';
import type { BodyForm, BodyZone, ViewAngle } from '../../core/types';

interface CroquisSilhouetteProps {
  bodyForm: BodyForm;
  viewAngle: ViewAngle;
  activeZone: BodyZone;
  onSelectZone?: (zone: BodyZone) => void;
}

const HOTSPOTS: Record<
  ViewAngle,
  Array<{ zone: BodyZone; cx: number; cy: number; r: number; label: string }>
> = {
  front: [
    { zone: 'neck', cx: 120, cy: 76, r: 14, label: 'Neck' },
    { zone: 'shoulders', cx: 120, cy: 94, r: 18, label: 'Shoulders' },
    { zone: 'chest', cx: 120, cy: 136, r: 24, label: 'Chest / Bust' },
    { zone: 'waist', cx: 120, cy: 184, r: 22, label: 'Waist' },
    { zone: 'hips', cx: 120, cy: 230, r: 26, label: 'Hips' },
    { zone: 'arms', cx: 58, cy: 154, r: 18, label: 'Arms' },
    { zone: 'legs', cx: 100, cy: 325, r: 24, label: 'Legs' },
  ],
  side: [
    { zone: 'neck', cx: 120, cy: 76, r: 14, label: 'Neck' },
    { zone: 'shoulders', cx: 120, cy: 95, r: 16, label: 'Shoulders' },
    { zone: 'chest', cx: 120, cy: 136, r: 22, label: 'Chest / Bust' },
    { zone: 'waist', cx: 120, cy: 184, r: 20, label: 'Waist' },
    { zone: 'hips', cx: 120, cy: 232, r: 24, label: 'Hips' },
    { zone: 'arms', cx: 124, cy: 158, r: 16, label: 'Arms' },
    { zone: 'legs', cx: 120, cy: 325, r: 22, label: 'Legs' },
  ],
  back: [
    { zone: 'neck', cx: 120, cy: 76, r: 14, label: 'Neck' },
    { zone: 'shoulders', cx: 120, cy: 94, r: 18, label: 'Shoulders' },
    { zone: 'chest', cx: 120, cy: 136, r: 22, label: 'Upper Back' },
    { zone: 'waist', cx: 120, cy: 184, r: 22, label: 'Waist' },
    { zone: 'hips', cx: 120, cy: 232, r: 26, label: 'Seat / Hips' },
    { zone: 'arms', cx: 182, cy: 154, r: 18, label: 'Arms' },
    { zone: 'legs', cx: 140, cy: 325, r: 24, label: 'Legs' },
  ],
};

function getTorsoPath(bodyForm: BodyForm, viewAngle: ViewAngle): string {
  if (viewAngle === 'side') {
    if (bodyForm === 'female') {
      return 'M 113 74 C 108 92, 95 122, 98 140 C 100 154, 103 172, 103 186 C 102 204, 96 222, 98 242 L 106 318 L 109 404 L 127 404 L 131 322 L 146 240 C 149 220, 140 202, 136 184 C 135 166, 141 142, 141 122 C 140 98, 135 84, 132 74 Z';
    }
    if (bodyForm === 'male') {
      return 'M 112 74 C 106 94, 101 118, 102 140 C 103 160, 104 174, 104 188 C 103 206, 100 222, 101 242 L 106 320 L 109 404 L 129 404 L 133 322 L 143 240 C 144 218, 138 200, 136 184 C 136 164, 142 138, 142 118 C 141 96, 135 82, 132 74 Z';
    }
    return 'M 112 74 C 107 93, 100 120, 101 140 C 102 158, 103 174, 103 187 C 102 205, 98 222, 100 242 L 106 320 L 109 404 L 128 404 L 132 322 L 144 240 C 146 219, 139 201, 136 184 C 135 165, 141 140, 141 120 C 140 97, 135 83, 132 74 Z';
  }

  if (bodyForm === 'female') {
    return 'M 103 76 L 74 94 L 46 226 L 56 229 L 76 142 L 82 142 L 85 184 C 82 204, 71 220, 72 240 L 87 398 L 106 398 L 116 254 L 124 254 L 134 398 L 153 398 L 168 240 C 169 220, 158 204, 155 184 L 158 142 L 164 142 L 184 229 L 194 226 L 166 94 L 137 76 Z';
  }
  if (bodyForm === 'male') {
    return 'M 101 76 L 68 94 L 42 226 L 54 229 L 74 140 L 80 140 L 84 186 C 83 206, 78 222, 79 242 L 88 398 L 108 398 L 117 254 L 123 254 L 132 398 L 152 398 L 161 242 C 162 222, 157 206, 156 186 L 160 140 L 166 140 L 186 229 L 198 226 L 172 94 L 139 76 Z';
  }
  return 'M 102 76 L 71 94 L 44 226 L 55 229 L 75 141 L 81 141 L 85 185 C 83 205, 75 221, 76 241 L 88 398 L 107 398 L 117 254 L 123 254 L 133 398 L 152 398 L 164 241 C 165 221, 157 205, 155 185 L 159 141 L 165 141 L 185 229 L 196 226 L 169 94 L 138 76 Z';
}

export const CroquisSilhouette: React.FC<CroquisSilhouetteProps> = ({
  bodyForm,
  viewAngle,
  activeZone,
  onSelectZone,
}) => {
  const torsoPath = getTorsoPath(bodyForm, viewAngle);

  return (
    <g>
      <defs>
        <linearGradient id="croquisBodyGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#EAE3D5" />
          <stop offset="35%" stopColor="#F9F6F0" />
          <stop offset="65%" stopColor="#F9F6F0" />
          <stop offset="100%" stopColor="#E4DDD0" />
        </linearGradient>
        <radialGradient id="floorShadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#1C1917" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#1C1917" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Atelier Plumb Line */}
      <line
        x1="120"
        y1="12"
        x2="120"
        y2="424"
        stroke="#E7E2DA"
        strokeWidth="1"
        strokeDasharray="4 4"
      />

      {/* Soft Studio Floor Shadow */}
      <ellipse cx="120" cy="406" rx="52" ry="9" fill="url(#floorShadow)" />

      {/* Head */}
      <ellipse
        cx="120"
        cy="42"
        rx={viewAngle === 'side' ? 16 : 18}
        ry="22"
        fill="url(#croquisBodyGrad)"
        stroke="#57534E"
        strokeWidth="1.5"
      />

      {/* Neck */}
      <rect
        x={viewAngle === 'side' ? 111 : 107}
        y="62"
        width={viewAngle === 'side' ? 18 : 26}
        height="16"
        fill="url(#croquisBodyGrad)"
        stroke="#57534E"
        strokeWidth="1.2"
      />

      {/* Body Silhouette */}
      <path
        d={torsoPath}
        fill="url(#croquisBodyGrad)"
        stroke="#1C1917"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />

      {/* Anatomical Tailor Guide Seams & Contours */}
      {viewAngle === 'front' && (
        <g stroke="#C8BFB0" strokeWidth="0.95" fill="none">
          {/* Collarbone */}
          <path d="M 100 88 Q 120 93 140 88" />
          {/* Bust / Chest Contour */}
          {bodyForm === 'female' ? (
            <path d="M 88 136 Q 103 146 116 138 M 124 138 Q 137 146 152 136" />
          ) : (
            <path d="M 86 134 Q 103 140 117 134 M 123 134 Q 137 140 154 134" />
          )}
          {/* Princess / Center Seams */}
          <line x1="120" y1="81" x2="120" y2="252" strokeDasharray="3 3" />
          <path d="M 85 184 Q 120 189 155 184" strokeDasharray="3 3" />
          <path d="M 76 232 Q 120 237 164 232" strokeDasharray="3 3" />
          {/* Knees */}
          <path d="M 92 322 Q 100 325 108 322 M 132 322 Q 140 325 148 322" />
        </g>
      )}
      {viewAngle === 'back' && (
        <g stroke="#C8BFB0" strokeWidth="0.95" strokeDasharray="3 3" fill="none">
          <line x1="120" y1="78" x2="120" y2="252" />
          <path d="M 94 114 Q 106 122 114 112 M 126 112 Q 134 122 146 114" />
          <path d="M 85 184 Q 120 189 155 184" />
          <path d="M 76 232 Q 120 237 164 232" />
        </g>
      )}
      {viewAngle === 'side' && (
        <g stroke="#C8BFB0" strokeWidth="0.9" strokeDasharray="3 3" fill="none">
          <path d="M 103 184 L 136 184" />
          <path d="M 98 232 L 145 232" />
        </g>
      )}

      {/* Interactive Body Hotspots */}
      {onSelectZone &&
        HOTSPOTS[viewAngle].map((spot) => {
          const isActive = spot.zone === activeZone;
          return (
            <g
              key={spot.zone}
              className="group cursor-pointer"
              onClick={() => onSelectZone(spot.zone)}
              role="button"
              tabIndex={0}
              aria-label={`Jump to ${spot.label} measurement`}
            >
              <circle
                cx={spot.cx}
                cy={spot.cy}
                r={spot.r}
                fill={isActive ? 'rgba(194, 94, 62, 0.14)' : 'rgba(194, 94, 62, 0)'}
                stroke={isActive ? '#C25E3E' : 'transparent'}
                strokeWidth="1.2"
                strokeDasharray="2 2"
              />
              <title>{spot.label}</title>
            </g>
          );
        })}
    </g>
  );
};
