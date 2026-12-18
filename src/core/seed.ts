import { db } from './db';
import type { Client, MeasurementSession } from './types';

export async function seedInitialDataIfEmpty(): Promise<void> {
  const existingCount = await db.clients.count();
  if (existingCount > 0) return;
  await resetToDemoData();
}

export async function resetToDemoData(): Promise<void> {
  const now = new Date().toISOString();
  const earlier = new Date(Date.now() - 1000 * 60 * 60 * 24 * 45).toISOString();

  const clients: Client[] = [
    {
      id: 'client-amaka',
      name: 'Amaka Okafor',
      phone: '+234 803 555 0142',
      email: 'amaka.okafor@example.com',
      bodyForm: 'female',
      preferredUnit: 'in',
      postureTags: ['Prominent Bust', 'Prefers High Waist'],
      postureNotes: 'Prefers structured bodice with 1.5" hem allowance for heels.',
      createdAt: earlier,
      updatedAt: now,
    },
    {
      id: 'client-tunde',
      name: 'Tunde Adeyemi',
      phone: '+234 809 555 0198',
      email: 'tunde.adeyemi@example.com',
      bodyForm: 'male',
      preferredUnit: 'in',
      postureTags: ['Square Shoulders'],
      postureNotes: 'Wears wristwatch on left wrist; prefers tailored trouser break.',
      createdAt: earlier,
      updatedAt: now,
    },
  ];

  const sessions: MeasurementSession[] = [
    {
      id: 'session-amaka-1',
      clientId: 'client-amaka',
      title: 'Evening Gown — Dec 2026',
      garmentPreset: 'Dress / Evening Gown',
      targetDate: '2026-12-28',
      status: 'Measured',
      unit: 'in',
      valuesIn: {
        shoulder_width: 15.25,
        across_chest: 13.5,
        across_back: 14.0,
        full_bust_chest: 37.5,
        underbust: 31.0,
        high_waist: 28.5,
        natural_waist: 29.5,
        front_waist_length: 16.5,
        back_waist_length: 15.25,
        bust_point_to_bust_point: 7.5,
        shoulder_to_bust_point: 10.25,
        high_hip: 36.0,
        full_hip_seat: 41.0,
        waist_to_hip_depth: 8.5,
        armhole_scye_depth: 16.5,
        full_sleeve_length: 23.0,
        full_garment_length: 58.0,
      },
      customRows: [
        { id: 'cr-1', name: 'Slit Height (from Waist)', valueIn: 24.0, note: 'Left side slit' },
      ],
      fittingNotes: 'Use silk charmeuse lining. Invisible back zipper. 1.5" hem allowance.',
      photos: [],
      sketches: [],
      voiceMemos: [],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'session-tunde-1',
      clientId: 'client-tunde',
      title: 'Bespoke Suit & Agbada — Dec 2026',
      garmentPreset: 'Bespoke Suit / Agbada / Traditional',
      targetDate: '2026-12-30',
      status: 'In Progress',
      unit: 'in',
      valuesIn: {
        neck_circumference: 16.0,
        shoulder_width: 18.5,
        shoulder_slope: 5.5,
        across_chest: 16.0,
        across_back: 16.75,
        full_bust_chest: 42.0,
        natural_waist: 35.5,
        lower_waist: 36.5,
        back_waist_length: 17.5,
        full_hip_seat: 42.5,
        thigh_circumference: 24.5,
        armhole_scye_depth: 19.0,
        bicep_circumference: 14.5,
        wrist_circumference: 7.25,
        full_sleeve_length: 25.5,
        outseam: 42.0,
        inseam: 31.5,
        full_garment_length: 54.0,
      },
      customRows: [
        { id: 'cr-2', name: 'Agbada Drape Width', valueIn: 48.0, note: 'Traditional full wing' },
      ],
      fittingNotes: 'Half-canvas jacket construction. Gold embroidery on Agbada chest.',
      photos: [],
      sketches: [],
      voiceMemos: [],
      createdAt: now,
      updatedAt: now,
    },
  ];

  await db.transaction('rw', db.clients, db.sessions, db.settings, async () => {
    await db.clients.clear();
    await db.sessions.clear();
    await db.clients.bulkAdd(clients);
    await db.sessions.bulkAdd(sessions);
    await db.settings.put({
      id: 'default',
      defaultUnit: 'in',
      defaultBodyForm: 'female',
    });
  });
}
