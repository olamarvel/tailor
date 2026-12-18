export type BodyForm = 'female' | 'male' | 'neutral';
export type ViewAngle = 'front' | 'side' | 'back';
export type Unit = 'in' | 'cm';
export type EaseLevel = 'Snug' | '2-Finger Ease' | 'Relaxed';
export type EasePreset = 'Body Only' | 'Fitted' | 'Tailored' | 'Relaxed' | 'Oversized';

export type MeasurementCategory =
  | 'Neck & Shoulders'
  | 'Torso & Waist'
  | 'Hips & Lower Body'
  | 'Arms & Sleeves'
  | 'Full Lengths & Trousers';

export type GarmentPreset =
  | 'All Measurements'
  | 'Shirt / Blouse'
  | 'Trousers / Pants'
  | 'Dress / Evening Gown'
  | 'Bespoke Suit / Agbada / Traditional';

export type SessionStatus =
  | 'Draft'
  | 'Measured'
  | 'In Progress'
  | 'Fitting'
  | 'Completed';

export type BodyZone =
  | 'neck'
  | 'shoulders'
  | 'chest'
  | 'waist'
  | 'hips'
  | 'arms'
  | 'legs';

export interface LandmarkPin {
  x: number;
  y: number;
  label: string;
}

export interface ViewPathConfig {
  /** Primary SVG path for the measuring tape (front pass or linear) */
  frontPath: string;
  /** Optional rear wrap path for circumference measurements */
  backWrapPath?: string;
  /** Landmark pins to display on this view */
  landmarks: LandmarkPin[];
}

export interface MeasurementDefinition {
  id: string;
  order: number;
  name: string;
  shortName: string;
  category: MeasurementCategory;
  zone: BodyZone;
  kind: 'circumference' | 'linear';
  primaryView: ViewAngle;
  easeBadge: EaseLevel;
  presets: GarmentPreset[];
  steps: [string, string, string];
  commonMistake: string;
  views: Record<ViewAngle, ViewPathConfig>;
  /** Optional ease category key for finished garment preview */
  easeKey?: 'chest' | 'waist' | 'hip' | 'bicep' | 'thigh';
}

export interface CustomMeasurementRow {
  id: string;
  name: string;
  valueIn: number | null;
  note: string;
}

export interface FabricPhoto {
  id: string;
  dataUrl: string;
  caption: string;
  createdAt: string;
}

export interface SketchItem {
  id: string;
  dataUrl: string;
  template: 'Blank' | 'Front Bodice' | 'Full Figure' | 'Trouser Flat';
  title: string;
  createdAt: string;
}

export interface VoiceMemo {
  id: string;
  dataUrl: string;
  durationSec: number;
  createdAt: string;
  label: string;
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  email?: string;
  bodyForm: BodyForm;
  preferredUnit: Unit;
  postureTags: string[];
  postureNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface MeasurementSession {
  id: string;
  clientId: string;
  title: string;
  garmentPreset: GarmentPreset;
  targetDate?: string;
  status: SessionStatus;
  unit: Unit;
  /** Stored canonically in inches for lossless conversion */
  valuesIn: Record<string, number>;
  customRows: CustomMeasurementRow[];
  fittingNotes: string;
  photos: FabricPhoto[];
  sketches: SketchItem[];
  voiceMemos: VoiceMemo[];
  createdAt: string;
  updatedAt: string;
}

export interface AppSettings {
  id: 'default';
  defaultUnit: Unit;
  defaultBodyForm: BodyForm;
}
