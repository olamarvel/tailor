import React from 'react';
import { Printer } from 'lucide-react';
import { MEASUREMENT_CATALOG } from '../core/measurementCatalog';
import { applyEaseIn } from '../core/easeCalculator';
import type { Client, EasePreset, MeasurementSession } from '../core/types';
import { formatMeasurement } from '../core/units';

interface PrintCuttingCardProps {
  client: Client;
  session: MeasurementSession;
  easePreset: EasePreset;
}

export const PrintCuttingCard: React.FC<PrintCuttingCardProps> = ({
  client,
  session,
  easePreset,
}) => {
  const recorded = MEASUREMENT_CATALOG.filter(
    (m) => session.valuesIn[m.id] !== undefined
  );

  return (
    <div className="rounded-xl border border-[#E7E2DA] bg-white p-5">
      <div className="no-print mb-4 flex items-center justify-between border-b border-[#E7E2DA] pb-3">
        <div>
          <h4 className="font-serif-editorial text-lg font-bold text-[#1C1917]">
            Workshop Cutting Card
          </h4>
          <p className="text-xs text-[#57534E]">
            Print-ready sheet with body & finished ({easePreset}) dimensions.
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1C1917] px-4 text-xs font-semibold text-white hover:bg-[#C25E3E]"
        >
          <Printer className="h-4 w-4" />
          Print / Save PDF
        </button>
      </div>

      {/* Printable Header */}
      <div className="mb-4 grid grid-cols-2 gap-3 border-b border-[#E7E2DA] pb-3 text-xs">
        <div>
          <div className="font-serif-editorial text-base font-bold">{client.name}</div>
          <div className="text-[#57534E]">{client.phone}</div>
          {client.postureTags.length > 0 && (
            <div className="mt-1 font-medium text-[#0F766E]">
              Posture: {client.postureTags.join(', ')}
            </div>
          )}
        </div>
        <div className="text-right">
          <div className="font-semibold">{session.title}</div>
          <div className="text-[#57534E]">{session.garmentPreset}</div>
          {session.targetDate && (
            <div className="text-[#57534E]">Target: {session.targetDate}</div>
          )}
        </div>
      </div>

      {/* Measurements Table */}
      <table className="w-full border-collapse text-xs">
        <thead>
          <tr className="border-b border-[#E7E2DA] text-left text-[#57534E]">
            <th className="py-1.5">Measurement</th>
            <th className="py-1.5 text-right">Body</th>
            {easePreset !== 'Body Only' && (
              <th className="py-1.5 text-right">Finished ({easePreset})</th>
            )}
          </tr>
        </thead>
        <tbody>
          {recorded.map((m) => {
            const bodyIn = session.valuesIn[m.id];
            const finishedIn = applyEaseIn(bodyIn, easePreset, m.easeKey);
            return (
              <tr key={m.id} className="border-b border-[#E7E2DA]/60">
                <td className="py-1.5 font-medium">{m.name}</td>
                <td className="py-1.5 text-right font-semibold tabular-nums">
                  {formatMeasurement(bodyIn, session.unit)}
                </td>
                {easePreset !== 'Body Only' && (
                  <td className="py-1.5 text-right font-bold tabular-nums text-[#C25E3E]">
                    {formatMeasurement(finishedIn, session.unit)}
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>

      {session.fittingNotes && (
        <div className="mt-4 rounded-lg border border-[#E7E2DA] bg-[#FAF8F5] p-3 text-xs">
          <span className="font-semibold">Fitting Notes: </span>
          {session.fittingNotes}
        </div>
      )}

      {(session.photos.length > 0 || session.sketches.length > 0) && (
        <div className="mt-4 grid grid-cols-3 gap-2 print-break-inside-avoid">
          {session.photos.slice(0, 3).map((p) => (
            <img
              key={p.id}
              src={p.dataUrl}
              alt={p.caption}
              className="h-20 w-full rounded border border-[#E7E2DA] object-cover"
            />
          ))}
          {session.sketches.slice(0, 2).map((s) => (
            <img
              key={s.id}
              src={s.dataUrl}
              alt={s.title}
              className="h-20 w-full rounded border border-[#E7E2DA] bg-white object-contain"
            />
          ))}
        </div>
      )}
    </div>
  );
};
