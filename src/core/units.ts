import type { Unit } from './types';

export const CM_PER_INCH = 2.54;

export function inchesToCm(inches: number): number {
  return Math.round(inches * CM_PER_INCH * 10) / 10;
}

export function cmToInches(cm: number): number {
  return Math.round((cm / CM_PER_INCH) * 100) / 100;
}

export function convertFromInches(inches: number, unit: Unit): number {
  return unit === 'in' ? Math.round(inches * 100) / 100 : inchesToCm(inches);
}

export function convertToInches(value: number, unit: Unit): number {
  return unit === 'in' ? Math.round(value * 100) / 100 : cmToInches(value);
}

export function formatMeasurement(inches: number | null | undefined, unit: Unit): string {
  if (inches === null || inches === undefined || Number.isNaN(inches)) {
    return '—';
  }
  const val = convertFromInches(inches, unit);
  if (unit === 'cm') {
    return `${val.toFixed(1)} cm`;
  }
  return `${Number(val.toFixed(2))}"`;
}

export function formatDelta(deltaIn: number, unit: Unit): string {
  const val = unit === 'in' ? Math.round(deltaIn * 100) / 100 : Math.round(deltaIn * CM_PER_INCH * 10) / 10;
  const sign = val > 0 ? '+' : '';
  return unit === 'in' ? `${sign}${val}"` : `${sign}${val.toFixed(1)} cm`;
}
