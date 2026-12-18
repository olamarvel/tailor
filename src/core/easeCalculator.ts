import type { EasePreset } from './types';

export type EaseKey = 'chest' | 'waist' | 'hip' | 'bicep' | 'thigh';

/**
 * Standard tailoring ease allowances in inches.
 */
const EASE_TABLE_INCHES: Record<EasePreset, Record<EaseKey, number>> = {
  'Body Only': { chest: 0, waist: 0, hip: 0, bicep: 0, thigh: 0 },
  Fitted: { chest: 2.0, waist: 1.0, hip: 1.5, bicep: 1.0, thigh: 1.25 },
  Tailored: { chest: 3.5, waist: 1.75, hip: 2.5, bicep: 1.5, thigh: 2.0 },
  Relaxed: { chest: 5.5, waist: 3.0, hip: 4.0, bicep: 2.25, thigh: 3.0 },
  Oversized: { chest: 8.0, waist: 5.0, hip: 6.0, bicep: 3.25, thigh: 4.25 },
};

export const EASE_PRESETS: EasePreset[] = [
  'Body Only',
  'Fitted',
  'Tailored',
  'Relaxed',
  'Oversized',
];

export function getEaseAllowanceIn(preset: EasePreset, key?: EaseKey): number {
  if (!key) return 0;
  return EASE_TABLE_INCHES[preset][key] ?? 0;
}

export function applyEaseIn(bodyInches: number, preset: EasePreset, key?: EaseKey): number {
  return Math.round((bodyInches + getEaseAllowanceIn(preset, key)) * 100) / 100;
}
