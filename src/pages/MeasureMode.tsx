import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Plus,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { db } from '../core/db';
import {
  GARMENT_PRESETS,
  filterMeasurementsByPreset,
} from '../core/measurementCatalog';
import type {
  BodyForm,
  BodyZone,
  Client,
  CustomMeasurementRow,
  GarmentPreset,
  MeasurementSession,
  Unit,
} from '../core/types';
import { convertFromInches, convertToInches } from '../core/units';
import { MeasurementVisualizer } from '../components/MeasurementVisualizer';

interface MeasureModeProps {
  activeSessionId: string | null;
  onSelectSession: (id: string) => void;
  bodyForm: BodyForm;
  onBodyFormChange: (form: BodyForm) => void;
}

export const MeasureMode: React.FC<MeasureModeProps> = ({
  activeSessionId,
  onSelectSession,
  bodyForm,
  onBodyFormChange,
}) => {
  const clients = useLiveQuery(() => db.clients.orderBy('name').toArray(), []) ?? [];
  const sessions = useLiveQuery(() => db.sessions.orderBy('updatedAt').reverse().toArray(), []) ?? [];

  const currentSession: MeasurementSession | undefined =
    sessions.find((s) => s.id === activeSessionId) ?? sessions[0];

  const [preset, setPreset] = useState<GarmentPreset>(
    currentSession?.garmentPreset ?? 'All Measurements'
  );
  const [unit, setUnit] = useState<Unit>(currentSession?.unit ?? 'in');
  const [activeIndex, setActiveIndex] = useState(0);
  const [mobileGuideOpen, setMobileGuideOpen] = useState(true);
  const [newCustomName, setNewCustomName] = useState('');
  const [showQuickClient, setShowQuickClient] = useState(false);
  const [quickName, setQuickName] = useState('');
  const [quickPhone, setQuickPhone] = useState('');
  const [quickBodyForm, setQuickBodyForm] = useState<BodyForm>('female');

  const handleQuickCreateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickName.trim()) return;
    const now = new Date().toISOString();
    const clientId = `client-${Date.now()}`;
    const sessionId = `session-${Date.now()}`;
    const client: Client = {
      id: clientId,
      name: quickName.trim(),
      phone: quickPhone.trim(),
      bodyForm: quickBodyForm,
      preferredUnit: unit,
      postureTags: [],
      postureNotes: '',
      createdAt: now,
      updatedAt: now,
    };
    const session: MeasurementSession = {
      id: sessionId,
      clientId,
      title: `${preset === 'All Measurements' ? 'Full Measurement' : preset} — ${new Date().toLocaleDateString()}`,
      garmentPreset: preset,
      status: 'Draft',
      unit,
      valuesIn: {},
      customRows: [],
      fittingNotes: '',
      photos: [],
      sketches: [],
      voiceMemos: [],
      createdAt: now,
      updatedAt: now,
    };
    try {
      await db.transaction('rw', db.clients, db.sessions, async () => {
        await db.clients.add(client);
        await db.sessions.add(session);
      });
      setQuickName('');
      setQuickPhone('');
      setShowQuickClient(false);
      onSelectSession(sessionId);
    } catch (err) {
      console.error('Failed to create client:', err);
      alert(`Could not save client: ${err instanceof Error ? err.message : 'IndexedDB error'}`);
    }
  };

  const checklist = useMemo(() => filterMeasurementsByPreset(preset), [preset]);
  const safeIndex = Math.min(activeIndex, Math.max(0, checklist.length - 1));
  const activeMeasurement = checklist[safeIndex] ?? checklist[0];

  const recordedCount = useMemo(() => {
    if (!currentSession) return 0;
    return checklist.filter((m) => currentSession.valuesIn[m.id] !== undefined).length;
  }, [checklist, currentSession]);

  const updateSessionValue = async (measurementId: string, rawDisplayVal: string) => {
    if (!currentSession) return;
    const nextValues = { ...currentSession.valuesIn };
    if (rawDisplayVal.trim() === '') {
      delete nextValues[measurementId];
    } else {
      const parsed = Number(rawDisplayVal);
      if (!Number.isNaN(parsed) && parsed >= 0) {
        nextValues[measurementId] = convertToInches(parsed, unit);
      }
    }
    await db.sessions.update(currentSession.id, {
      valuesIn: nextValues,
      unit,
      garmentPreset: preset,
      updatedAt: new Date().toISOString(),
    });
  };

  const addFraction = async (measurementId: string, fractionIn: number) => {
    if (!currentSession) return;
    const currentIn = currentSession.valuesIn[measurementId] ?? 0;
    const nextIn = Math.round((currentIn + fractionIn) * 100) / 100;
    await db.sessions.update(currentSession.id, {
      valuesIn: { ...currentSession.valuesIn, [measurementId]: nextIn },
      updatedAt: new Date().toISOString(),
    });
  };

  const handleAddCustomRow = async () => {
    if (!currentSession || !newCustomName.trim()) return;
    const row: CustomMeasurementRow = {
      id: `custom-${Date.now()}`,
      name: newCustomName.trim(),
      valueIn: null,
      note: '',
    };
    await db.sessions.update(currentSession.id, {
      customRows: [...currentSession.customRows, row],
      updatedAt: new Date().toISOString(),
    });
    setNewCustomName('');
  };

  const handleUpdateCustomRow = async (
    rowId: string,
    patch: Partial<CustomMeasurementRow>
  ) => {
    if (!currentSession) return;
    const updated = currentSession.customRows.map((r) =>
      r.id === rowId ? { ...r, ...patch } : r
    );
    await db.sessions.update(currentSession.id, {
      customRows: updated,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleDeleteCustomRow = async (rowId: string) => {
    if (!currentSession) return;
    await db.sessions.update(currentSession.id, {
      customRows: currentSession.customRows.filter((r) => r.id !== rowId),
      updatedAt: new Date().toISOString(),
    });
  };

  const handleZoneJump = (zone: BodyZone) => {
    const idx = checklist.findIndex((m) => m.zone === zone);
    if (idx >= 0) setActiveIndex(idx);
  };

  if (!currentSession) {
    return (
      <div className="mx-auto max-w-2xl p-6">
        <div className="rounded-2xl border border-[#E7E2DA] bg-white p-6 text-center">
          <h2 className="font-serif-editorial text-2xl font-bold text-[#1C1917]">
            Start a Measurement Session
          </h2>
          <p className="mt-2 text-sm text-[#57534E]">
            Create a new client below to begin recording measurements.
          </p>
          <form onSubmit={handleQuickCreateClient} className="mt-5 space-y-3 text-left">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                value={quickName}
                onChange={(e) => setQuickName(e.target.value)}
                placeholder="Client Full Name *"
                className="min-h-[44px] rounded-xl border border-[#E7E2DA] bg-[#FAF8F5] px-3 text-sm"
              />
              <input
                type="tel"
                value={quickPhone}
                onChange={(e) => setQuickPhone(e.target.value)}
                placeholder="Phone / WhatsApp"
                className="min-h-[44px] rounded-xl border border-[#E7E2DA] bg-[#FAF8F5] px-3 text-sm"
              />
            </div>
            <button
              type="submit"
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#C25E3E] px-4 text-sm font-semibold text-white"
            >
              <UserPlus className="h-4 w-4" />
              Create Client & Start Measuring
            </button>
          </form>
        </div>
      </div>
    );
  }

  const currentClient = clients.find((c) => c.id === currentSession.clientId);
  const currentValIn = currentSession.valuesIn[activeMeasurement.id];
  const displayVal =
    currentValIn !== undefined ? String(convertFromInches(currentValIn, unit)) : '';

  return (
    <div className="mx-auto max-w-7xl p-4 md:p-6">
      {/* Top Bar: Session Selector, Preset, Unit Toggle */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E7E2DA] bg-white p-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={currentSession.id}
            onChange={(e) => onSelectSession(e.target.value)}
            aria-label="Select measurement session"
            className="min-h-[44px] rounded-lg border border-[#E7E2DA] bg-[#FAF8F5] px-3 text-sm font-semibold text-[#1C1917]"
          >
            {sessions.map((s) => {
              const c = clients.find((cl) => cl.id === s.clientId);
              return (
                <option key={s.id} value={s.id}>
                  {c ? `${c.name} — ` : ''}
                  {s.title}
                </option>
              );
            })}
          </select>

          <select
            value={preset}
            onChange={(e) => {
              setPreset(e.target.value as GarmentPreset);
              setActiveIndex(0);
            }}
            aria-label="Garment preset filter"
            className="min-h-[44px] rounded-lg border border-[#E7E2DA] bg-white px-3 text-sm text-[#57534E]"
          >
            {GARMENT_PRESETS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowQuickClient((v) => !v)}
            className="flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#C25E3E] px-3 text-xs font-semibold text-white"
          >
            <UserPlus className="h-4 w-4" />
            New Client
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-xs font-medium text-[#57534E] tabular-nums">
            {recordedCount} / {checklist.length} recorded
          </div>
          <div className="inline-flex rounded-lg border border-[#E7E2DA] bg-[#FAF8F5] p-0.5">
            {(['in', 'cm'] as Unit[]).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setUnit(u)}
                className={`min-h-[38px] rounded-md px-3 text-xs font-bold uppercase transition-colors ${
                  unit === u
                    ? 'bg-[#1C1917] text-white'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {u}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Quick-Create Client Form */}
      {showQuickClient && (
        <form
          onSubmit={handleQuickCreateClient}
          className="mb-4 rounded-xl border border-[#E7E2DA] bg-white p-3.5 shadow-sm"
        >
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-4">
            <input
              type="text"
              required
              value={quickName}
              onChange={(e) => setQuickName(e.target.value)}
              placeholder="Client Full Name *"
              className="min-h-[44px] rounded-lg border border-[#E7E2DA] bg-[#FAF8F5] px-3 text-sm"
            />
            <input
              type="tel"
              value={quickPhone}
              onChange={(e) => setQuickPhone(e.target.value)}
              placeholder="Phone / WhatsApp"
              className="min-h-[44px] rounded-lg border border-[#E7E2DA] bg-[#FAF8F5] px-3 text-sm"
            />
            <select
              value={quickBodyForm}
              onChange={(e) => setQuickBodyForm(e.target.value as BodyForm)}
              className="min-h-[44px] rounded-lg border border-[#E7E2DA] bg-[#FAF8F5] px-3 text-sm"
            >
              <option value="female">Female Croquis</option>
              <option value="male">Male Croquis</option>
              <option value="neutral">Neutral Croquis</option>
            </select>
            <button
              type="submit"
              className="min-h-[44px] rounded-lg bg-[#1C1917] px-4 text-xs font-semibold text-white"
            >
              Create & Measure
            </button>
          </div>
        </form>
      )}

      {/* Progress Bar */}
      <div className="mb-4 h-2 w-full overflow-hidden rounded-full bg-[#E7E2DA]">
        <div
          className="h-full rounded-full bg-[#0F766E] transition-all duration-300"
          style={{
            width: `${checklist.length ? Math.round((recordedCount / checklist.length) * 100) : 0}%`,
          }}
        />
      </div>

      {/* Split Screen */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Animated Guide (Collapsible on Mobile) */}
        <div className="lg:col-span-6 lg:sticky lg:top-4 lg:self-start">
          <button
            type="button"
            onClick={() => setMobileGuideOpen((o) => !o)}
            className="mb-2 flex w-full items-center justify-between rounded-xl border border-[#E7E2DA] bg-white px-4 py-2.5 text-sm font-semibold lg:hidden"
          >
            <span>Animated Guide: {activeMeasurement.shortName}</span>
            {mobileGuideOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>

          <div className={mobileGuideOpen ? 'block' : 'hidden lg:block'}>
            <MeasurementVisualizer
              measurement={activeMeasurement}
              bodyForm={currentClient?.bodyForm ?? bodyForm}
              onBodyFormChange={onBodyFormChange}
              onSelectZone={handleZoneJump}
            />
          </div>
        </div>

        {/* Right: Focused Input Card + Checklist */}
        <div className="flex flex-col gap-4 lg:col-span-6">
          {/* Focused Active Input Card */}
          <div className="rounded-2xl border-2 border-[#C25E3E]/30 bg-white p-4 shadow-sm">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#C25E3E]">
                Step {safeIndex + 1} of {checklist.length}
              </span>
              <span className="rounded-full bg-[#0F766E]/10 px-2.5 py-0.5 text-xs font-semibold text-[#0F766E]">
                {activeMeasurement.easeBadge}
              </span>
            </div>

            <h3 className="font-serif-editorial text-xl font-bold text-[#1C1917]">
              {activeMeasurement.name}
            </h3>

            <div className="mt-3 flex items-center gap-2">
              <input
                type="number"
                step="any"
                inputMode="decimal"
                value={displayVal}
                onChange={(e) => updateSessionValue(activeMeasurement.id, e.target.value)}
                placeholder={`Enter ${unit}`}
                className="min-h-[52px] w-full rounded-xl border border-[#E7E2DA] bg-[#FAF8F5] px-4 text-xl font-bold tabular-nums text-[#1C1917] focus:border-[#C25E3E] focus:bg-white focus:outline-none"
              />
              <span className="text-sm font-bold uppercase text-[#57534E]">{unit}</span>
            </div>

            {/* Quick-tap Fraction Chips in Inches Mode */}
            {unit === 'in' && (
              <div className="mt-2.5 flex flex-wrap gap-2">
                {[
                  { label: '+1/4"', val: 0.25 },
                  { label: '+1/2"', val: 0.5 },
                  { label: '+3/4"', val: 0.75 },
                ].map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() => addFraction(activeMeasurement.id, chip.val)}
                    className="min-h-[44px] rounded-lg border border-[#E7E2DA] bg-[#FAF8F5] px-3.5 text-xs font-bold tabular-nums text-[#1C1917] hover:border-[#C25E3E] hover:text-[#C25E3E]"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            )}

            {/* Previous / Next */}
            <div className="mt-4 flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={safeIndex === 0}
                onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
                className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#E7E2DA] bg-white px-4 text-sm font-semibold text-[#1C1917] disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </button>
              <button
                type="button"
                disabled={safeIndex >= checklist.length - 1}
                onClick={() => setActiveIndex((i) => Math.min(checklist.length - 1, i + 1))}
                className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#C25E3E] px-4 text-sm font-semibold text-white disabled:opacity-40"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Checklist */}
          <div className="rounded-xl border border-[#E7E2DA] bg-white p-3">
            <h4 className="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-[#57534E]">
              Checklist ({preset})
            </h4>
            <div className="max-h-[300px] space-y-1.5 overflow-y-auto pr-1">
              {checklist.map((m, idx) => {
                const valIn = currentSession.valuesIn[m.id];
                const isFocused = idx === safeIndex;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`flex min-h-[44px] w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                      isFocused
                        ? 'bg-[#C25E3E]/10 font-semibold text-[#C25E3E]'
                        : 'hover:bg-[#FAF8F5]'
                    }`}
                  >
                    <span className="truncate pr-2">{m.name}</span>
                    <span className="shrink-0 font-bold tabular-nums text-[#1C1917]">
                      {valIn !== undefined
                        ? `${convertFromInches(valIn, unit)} ${unit}`
                        : '—'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Ad-hoc Custom Measurements */}
          <div className="rounded-xl border border-[#E7E2DA] bg-white p-3">
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#57534E]">
              Custom Measurements
            </h4>
            <div className="space-y-2">
              {currentSession.customRows.map((row) => (
                <div key={row.id} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={row.name}
                    onChange={(e) => handleUpdateCustomRow(row.id, { name: e.target.value })}
                    className="min-h-[40px] flex-1 rounded-lg border border-[#E7E2DA] px-2.5 text-xs font-medium"
                  />
                  <input
                    type="number"
                    step="any"
                    value={
                      row.valueIn !== null
                        ? convertFromInches(row.valueIn, unit)
                        : ''
                    }
                    onChange={(e) => {
                      const v = e.target.value.trim();
                      handleUpdateCustomRow(row.id, {
                        valueIn: v === '' ? null : convertToInches(Number(v), unit),
                      });
                    }}
                    placeholder={unit}
                    className="min-h-[40px] w-20 rounded-lg border border-[#E7E2DA] px-2 text-xs font-bold tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={() => handleDeleteCustomRow(row.id)}
                    className="flex h-10 w-10 items-center justify-center rounded-lg text-[#57534E] hover:text-red-600"
                    aria-label="Delete custom row"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
            <div className="mt-2 flex gap-2">
              <input
                type="text"
                value={newCustomName}
                onChange={(e) => setNewCustomName(e.target.value)}
                placeholder="Add custom field (e.g. Slit Height)"
                className="min-h-[44px] flex-1 rounded-lg border border-[#E7E2DA] bg-[#FAF8F5] px-3 text-xs"
              />
              <button
                type="button"
                onClick={handleAddCustomRow}
                className="flex min-h-[44px] items-center gap-1 rounded-lg bg-[#1C1917] px-3 text-xs font-semibold text-white"
              >
                <Plus className="h-4 w-4" />
                Add
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
