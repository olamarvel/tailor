import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  Plus,
  Ruler,
  Trash2,
  UserPlus,
  ChevronRight,
} from 'lucide-react';
import { db } from '../core/db';
import { EASE_PRESETS, applyEaseIn } from '../core/easeCalculator';
import { GARMENT_PRESETS, MEASUREMENT_CATALOG } from '../core/measurementCatalog';
import type {
  BodyForm,
  Client,
  EasePreset,
  GarmentPreset,
  MeasurementSession,
  SessionStatus,
  Unit,
} from '../core/types';
import { formatDelta, formatMeasurement } from '../core/units';
import { StudioNotesTab } from '../components/studio/StudioNotesTab';
import { PrintCuttingCard } from '../components/PrintCuttingCard';

interface ClientsPageProps {
  onOpenMeasureSession: (sessionId: string) => void;
}

const POSTURE_CHIPS = [
  'Sloping Shoulders',
  'Square Shoulders',
  'Prominent Bust',
  'Sway Back',
  'Prefers High Waist',
];

const STATUS_OPTIONS: SessionStatus[] = [
  'Draft',
  'Measured',
  'In Progress',
  'Fitting',
  'Completed',
];

export const ClientsPage: React.FC<ClientsPageProps> = ({
  onOpenMeasureSession,
}) => {
  const clients = useLiveQuery(() => db.clients.orderBy('name').toArray(), []) ?? [];
  const allSessions =
    useLiveQuery(() => db.sessions.orderBy('updatedAt').reverse().toArray(), []) ?? [];

  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [sessionTab, setSessionTab] = useState<'measurements' | 'studio' | 'print'>('measurements');
  const [easePreset, setEasePreset] = useState<EasePreset>('Body Only');
  const [showNewClientForm, setShowNewClientForm] = useState(false);

  // New Client Form State
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newBodyForm, setNewBodyForm] = useState<BodyForm>('female');
  const [newUnit, setNewUnit] = useState<Unit>('in');
  const [newPostureTags, setNewPostureTags] = useState<string[]>([]);

  const activeClient =
    clients.find((c) => c.id === selectedClientId) ?? clients[0] ?? null;

  const clientSessions = useMemo(() => {
    if (!activeClient) return [];
    return allSessions.filter((s) => s.clientId === activeClient.id);
  }, [allSessions, activeClient]);

  const activeSession =
    clientSessions.find((s) => s.id === selectedSessionId) ?? clientSessions[0] ?? null;

  // Previous session for delta comparison
  const previousSession = useMemo(() => {
    if (!activeSession || clientSessions.length < 2) return null;
    const idx = clientSessions.findIndex((s) => s.id === activeSession.id);
    return idx >= 0 && idx + 1 < clientSessions.length ? clientSessions[idx + 1] : null;
  }, [activeSession, clientSessions]);

  const handleCreateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const now = new Date().toISOString();
    const clientId = `client-${Date.now()}`;
    const client: Client = {
      id: clientId,
      name: newName.trim(),
      phone: newPhone.trim(),
      bodyForm: newBodyForm,
      preferredUnit: newUnit,
      postureTags: newPostureTags,
      postureNotes: '',
      createdAt: now,
      updatedAt: now,
    };
    const sessionId = `session-${Date.now()}`;
    const firstSession: MeasurementSession = {
      id: sessionId,
      clientId,
      title: 'Initial Measurement',
      garmentPreset: 'All Measurements',
      status: 'Draft',
      unit: newUnit,
      valuesIn: {},
      customRows: [],
      fittingNotes: '',
      photos: [],
      sketches: [],
      voiceMemos: [],
      createdAt: now,
      updatedAt: now,
    };

    await db.transaction('rw', db.clients, db.sessions, async () => {
      await db.clients.add(client);
      await db.sessions.add(firstSession);
    });

    setNewName('');
    setNewPhone('');
    setNewPostureTags([]);
    setShowNewClientForm(false);
    setSelectedClientId(clientId);
    setSelectedSessionId(sessionId);
  };

  const handleCreateSession = async () => {
    if (!activeClient) return;
    const now = new Date().toISOString();
    const sessionId = `session-${Date.now()}`;
    const session: MeasurementSession = {
      id: sessionId,
      clientId: activeClient.id,
      title: `Fitting Session — ${new Date().toLocaleDateString()}`,
      garmentPreset: 'All Measurements',
      status: 'Draft',
      unit: activeClient.preferredUnit,
      valuesIn: {},
      customRows: [],
      fittingNotes: '',
      photos: [],
      sketches: [],
      voiceMemos: [],
      createdAt: now,
      updatedAt: now,
    };
    await db.sessions.add(session);
    setSelectedSessionId(sessionId);
  };

  const handleDeleteClient = async (clientId: string) => {
    await db.transaction('rw', db.clients, db.sessions, async () => {
      await db.sessions.where('clientId').equals(clientId).delete();
      await db.clients.delete(clientId);
    });
    if (selectedClientId === clientId) {
      setSelectedClientId(null);
      setSelectedSessionId(null);
    }
  };

  const updateActiveSession = async (patch: Partial<MeasurementSession>) => {
    if (!activeSession) return;
    await db.sessions.update(activeSession.id, {
      ...patch,
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <div className="mx-auto max-w-7xl p-4 md:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif-editorial text-2xl font-bold text-[#1C1917]">
            Client Notebook
          </h2>
          <p className="text-sm text-[#57534E]">
            Versioned measurement sessions, ease previews, and studio notes.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowNewClientForm((v) => !v)}
          className="flex min-h-[44px] items-center gap-2 rounded-xl bg-[#C25E3E] px-4 text-sm font-semibold text-white"
        >
          <UserPlus className="h-4 w-4" />
          New Client
        </button>
      </div>

      {/* New Client Modal / Drawer */}
      {showNewClientForm && (
        <form
          onSubmit={handleCreateClient}
          className="mb-6 rounded-2xl border border-[#E7E2DA] bg-white p-4 shadow-sm"
        >
          <h3 className="mb-3 font-serif-editorial text-lg font-bold">Add New Client</h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Client Full Name *"
              className="min-h-[44px] rounded-xl border border-[#E7E2DA] bg-[#FAF8F5] px-3 text-sm"
            />
            <input
              type="tel"
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value)}
              placeholder="Phone / WhatsApp"
              className="min-h-[44px] rounded-xl border border-[#E7E2DA] bg-[#FAF8F5] px-3 text-sm"
            />
            <select
              value={newBodyForm}
              onChange={(e) => setNewBodyForm(e.target.value as BodyForm)}
              className="min-h-[44px] rounded-xl border border-[#E7E2DA] bg-[#FAF8F5] px-3 text-sm capitalize"
            >
              <option value="female">Female Croquis</option>
              <option value="male">Male Croquis</option>
              <option value="neutral">Neutral Croquis</option>
            </select>
            <select
              value={newUnit}
              onChange={(e) => setNewUnit(e.target.value as Unit)}
              className="min-h-[44px] rounded-xl border border-[#E7E2DA] bg-[#FAF8F5] px-3 text-sm"
            >
              <option value="in">Inches (in)</option>
              <option value="cm">Centimeters (cm)</option>
            </select>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {POSTURE_CHIPS.map((tag) => {
              const active = newPostureTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() =>
                    setNewPostureTags((prev) =>
                      active ? prev.filter((t) => t !== tag) : [...prev, tag]
                    )
                  }
                  className={`rounded-full border px-3 py-1 text-xs font-medium ${
                    active
                      ? 'border-[#0F766E] bg-[#0F766E] text-white'
                      : 'border-[#E7E2DA] bg-[#FAF8F5] text-[#57534E]'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNewClientForm(false)}
              className="min-h-[44px] rounded-xl border border-[#E7E2DA] px-4 text-sm font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] rounded-xl bg-[#1C1917] px-5 text-sm font-semibold text-white"
            >
              Save Client
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Client Directory */}
        <div className="space-y-2 lg:col-span-4">
          {clients.map((c) => {
            const isSelected = activeClient?.id === c.id;
            const count = allSessions.filter((s) => s.clientId === c.id).length;
            return (
              <div
                key={c.id}
                onClick={() => {
                  setSelectedClientId(c.id);
                  setSelectedSessionId(null);
                }}
                className={`flex cursor-pointer items-center justify-between rounded-xl border p-3.5 transition-colors ${
                  isSelected
                    ? 'border-[#C25E3E] bg-white shadow-sm'
                    : 'border-[#E7E2DA] bg-white/70 hover:bg-white'
                }`}
              >
                <div className="min-w-0">
                  <div className="truncate font-serif-editorial text-base font-bold text-[#1C1917]">
                    {c.name}
                  </div>
                  <div className="text-xs text-[#57534E]">
                    {c.phone || 'No phone'} · {count} session{count === 1 ? '' : 's'}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteClient(c.id);
                    }}
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-[#57534E] hover:text-red-600"
                    aria-label={`Delete ${c.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                  <ChevronRight className="h-4 w-4 text-[#57534E]" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Active Client & Session Detail */}
        <div className="lg:col-span-8">
          {activeClient && activeSession ? (
            <div className="space-y-4">
              {/* Session Header */}
              <div className="rounded-2xl border border-[#E7E2DA] bg-white p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-serif-editorial text-xl font-bold text-[#1C1917]">
                      {activeClient.name}
                    </h3>
                    {activeClient.postureTags.length > 0 && (
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        {activeClient.postureTags.map((t) => (
                          <span
                            key={t}
                            className="rounded-full bg-[#0F766E]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#0F766E]"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleCreateSession}
                      className="flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#E7E2DA] bg-[#FAF8F5] px-3 text-xs font-semibold text-[#1C1917]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      New Session
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenMeasureSession(activeSession.id)}
                      className="flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#C25E3E] px-4 text-xs font-semibold text-white"
                    >
                      <Ruler className="h-3.5 w-3.5" />
                      Measure Now
                    </button>
                  </div>
                </div>

                {/* Session Switcher & Metadata */}
                <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <select
                    value={activeSession.id}
                    onChange={(e) => setSelectedSessionId(e.target.value)}
                    className="min-h-[40px] rounded-lg border border-[#E7E2DA] bg-[#FAF8F5] px-2.5 text-xs font-semibold"
                  >
                    {clientSessions.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title}
                      </option>
                    ))}
                  </select>

                  <select
                    value={activeSession.garmentPreset}
                    onChange={(e) =>
                      updateActiveSession({ garmentPreset: e.target.value as GarmentPreset })
                    }
                    className="min-h-[40px] rounded-lg border border-[#E7E2DA] bg-[#FAF8F5] px-2.5 text-xs"
                  >
                    {GARMENT_PRESETS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>

                  <select
                    value={activeSession.status}
                    onChange={(e) =>
                      updateActiveSession({ status: e.target.value as SessionStatus })
                    }
                    className="min-h-[40px] rounded-lg border border-[#E7E2DA] bg-[#FAF8F5] px-2.5 text-xs font-semibold"
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        Status: {st}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Sub-tabs */}
                <div className="mt-4 flex gap-2 border-t border-[#E7E2DA] pt-3">
                  {(
                    [
                      { id: 'measurements', label: 'Measurements & Ease' },
                      { id: 'studio', label: 'Studio Notes & Sketch' },
                      { id: 'print', label: 'Print Cutting Card' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setSessionTab(tab.id)}
                      className={`min-h-[38px] rounded-lg px-3 text-xs font-semibold transition-colors ${
                        sessionTab === tab.id
                          ? 'bg-[#1C1917] text-white'
                          : 'bg-[#FAF8F5] text-[#57534E] hover:text-[#1C1917]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tab Content */}
              {sessionTab === 'measurements' && (
                <div className="rounded-2xl border border-[#E7E2DA] bg-white p-4">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#57534E]">
                      Ease Allowance Preview
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {EASE_PRESETS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setEasePreset(preset)}
                          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                            easePreset === preset
                              ? 'bg-[#C25E3E] text-white'
                              : 'border border-[#E7E2DA] bg-[#FAF8F5] text-[#57534E]'
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="divide-y divide-[#E7E2DA]/60">
                    {MEASUREMENT_CATALOG.filter(
                      (m) => activeSession.valuesIn[m.id] !== undefined
                    ).map((m) => {
                      const valIn = activeSession.valuesIn[m.id];
                      const prevIn = previousSession?.valuesIn[m.id];
                      const deltaIn = prevIn !== undefined ? valIn - prevIn : null;
                      const finishedIn = applyEaseIn(valIn, easePreset, m.easeKey);

                      return (
                        <div
                          key={m.id}
                          className="flex items-center justify-between py-2.5 text-sm"
                        >
                          <span className="font-medium text-[#1C1917]">{m.name}</span>
                          <div className="flex items-center gap-3 tabular-nums">
                            {deltaIn !== null && deltaIn !== 0 && (
                              <span
                                className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                  deltaIn > 0
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-teal-100 text-teal-800'
                                }`}
                              >
                                {formatDelta(deltaIn, activeSession.unit)}
                              </span>
                            )}
                            <span className="font-bold text-[#1C1917]">
                              {formatMeasurement(valIn, activeSession.unit)}
                            </span>
                            {easePreset !== 'Body Only' && m.easeKey && (
                              <span className="text-xs font-semibold text-[#C25E3E]">
                                → {formatMeasurement(finishedIn, activeSession.unit)}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {sessionTab === 'studio' && (
                <StudioNotesTab
                  session={activeSession}
                  onUpdate={updateActiveSession}
                />
              )}

              {sessionTab === 'print' && (
                <PrintCuttingCard
                  client={activeClient}
                  session={activeSession}
                  easePreset={easePreset}
                />
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-[#E7E2DA] bg-white p-8 text-center text-sm text-[#57534E]">
              Select or create a client to view their measurement notebook.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
