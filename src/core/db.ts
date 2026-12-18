import Dexie, { type Table } from 'dexie';
import type { AppSettings, Client, MeasurementSession } from './types';

export class StitchGuideDB extends Dexie {
  clients!: Table<Client, string>;
  sessions!: Table<MeasurementSession, string>;
  settings!: Table<AppSettings, string>;

  constructor() {
    super('StitchGuideDB_v2');
    this.version(1).stores({
      clients: 'id, name, phone, updatedAt',
      sessions: 'id, clientId, status, updatedAt',
      settings: 'id',
    });
  }
}

export const db = new StitchGuideDB();

db.on('versionchange', () => {
  db.close();
});

export async function exportAllDataJson(): Promise<string> {
  const [clients, sessions, settings] = await Promise.all([
    db.clients.toArray(),
    db.sessions.toArray(),
    db.settings.toArray(),
  ]);
  return JSON.stringify(
    {
      version: 1,
      exportedAt: new Date().toISOString(),
      clients,
      sessions,
      settings,
    },
    null,
    2
  );
}

export async function importAllDataJson(jsonText: string): Promise<{ clients: number; sessions: number }> {
  const parsed = JSON.parse(jsonText) as {
    clients?: Client[];
    sessions?: MeasurementSession[];
    settings?: AppSettings[];
  };

  if (!Array.isArray(parsed.clients) || !Array.isArray(parsed.sessions)) {
    throw new Error('Invalid StitchGuide backup file.');
  }

  await db.transaction('rw', db.clients, db.sessions, db.settings, async () => {
    await db.clients.clear();
    await db.sessions.clear();
    await db.clients.bulkAdd(parsed.clients!);
    await db.sessions.bulkAdd(parsed.sessions!);
    if (Array.isArray(parsed.settings) && parsed.settings.length > 0) {
      await db.settings.clear();
      await db.settings.bulkAdd(parsed.settings);
    }
  });

  return {
    clients: parsed.clients.length,
    sessions: parsed.sessions.length,
  };
}
