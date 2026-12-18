import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import {
  GARMENT_PRESETS,
  MEASUREMENT_CATEGORIES,
  filterMeasurementsByPreset,
} from '../core/measurementCatalog';
import type { BodyForm, BodyZone, GarmentPreset, MeasurementCategory } from '../core/types';
import { MeasurementVisualizer } from '../components/MeasurementVisualizer';

interface GuidePageProps {
  bodyForm: BodyForm;
  onBodyFormChange: (form: BodyForm) => void;
}

export const GuidePage: React.FC<GuidePageProps> = ({
  bodyForm,
  onBodyFormChange,
}) => {
  const [preset, setPreset] = useState<GarmentPreset>('All Measurements');
  const [category, setCategory] = useState<MeasurementCategory | 'All'>('All');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string>('full_bust_chest');

  const filtered = useMemo(() => {
    return filterMeasurementsByPreset(preset).filter((m) => {
      if (category !== 'All' && m.category !== category) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          m.name.toLowerCase().includes(q) ||
          m.shortName.toLowerCase().includes(q) ||
          m.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [preset, category, search]);

  const activeMeasurement =
    filtered.find((m) => m.id === selectedId) ?? filtered[0] ?? filterMeasurementsByPreset('All Measurements')[0];

  const handleSelectZone = (zone: BodyZone) => {
    const match = filtered.find((m) => m.zone === zone) ?? filterMeasurementsByPreset('All Measurements').find((m) => m.zone === zone);
    if (match) {
      setSelectedId(match.id);
    }
  };

  return (
    <div className="mx-auto max-w-6xl p-4 md:p-6">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-serif-editorial text-2xl font-bold text-[#1C1917]">
            Measurement Guide
          </h2>
          <p className="text-sm text-[#57534E]">
            Interactive anatomical reference. Tap any body zone or select a measurement.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#57534E]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search measurements..."
            className="min-h-[44px] w-full rounded-xl border border-[#E7E2DA] bg-white pl-9 pr-3 text-sm text-[#1C1917] placeholder:text-[#57534E]/60 focus:border-[#C25E3E] focus:outline-none"
          />
        </div>
      </div>

      {/* Garment Presets */}
      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {GARMENT_PRESETS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPreset(p)}
            className={`min-h-[38px] shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              preset === p
                ? 'border-[#C25E3E] bg-[#C25E3E] text-white'
                : 'border-[#E7E2DA] bg-white text-[#57534E] hover:text-[#1C1917]'
            }`}
          >
            {p}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Visualizer */}
        <div className="lg:col-span-6 lg:sticky lg:top-4 lg:self-start">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="font-serif-editorial text-lg font-semibold text-[#1C1917]">
              {activeMeasurement.name}
            </h3>
            <span className="text-xs font-medium text-[#57534E] tabular-nums">
              #{activeMeasurement.order}
            </span>
          </div>
          <MeasurementVisualizer
            measurement={activeMeasurement}
            bodyForm={bodyForm}
            onBodyFormChange={onBodyFormChange}
            onSelectZone={handleSelectZone}
          />
        </div>

        {/* Right: Category Filter + Measurement List */}
        <div className="lg:col-span-6">
          <div className="mb-3 flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setCategory('All')}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                category === 'All'
                  ? 'bg-[#1C1917] text-white'
                  : 'border border-[#E7E2DA] bg-white text-[#57534E]'
              }`}
            >
              All ({filterMeasurementsByPreset(preset).length})
            </button>
            {MEASUREMENT_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                  category === cat
                    ? 'bg-[#1C1917] text-white'
                    : 'border border-[#E7E2DA] bg-white text-[#57534E]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
            {filtered.map((m) => {
              const isSelected = m.id === activeMeasurement.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedId(m.id)}
                  className={`flex min-h-[52px] items-center justify-between rounded-xl border p-3 text-left transition-colors ${
                    isSelected
                      ? 'border-[#C25E3E] bg-[#C25E3E]/5'
                      : 'border-[#E7E2DA] bg-white hover:border-[#C25E3E]/50'
                  }`}
                >
                  <div>
                    <div className="text-sm font-semibold text-[#1C1917]">{m.name}</div>
                    <div className="text-xs text-[#57534E]">{m.category}</div>
                  </div>
                  <span className="rounded-full bg-[#FAF8F5] px-2 py-0.5 text-[11px] font-medium text-[#0F766E] border border-[#E7E2DA]">
                    {m.easeBadge}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
