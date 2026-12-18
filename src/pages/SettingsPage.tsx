import React, { useState } from 'react';
import { Download, RotateCcw, Upload } from 'lucide-react';
import { exportAllDataJson, importAllDataJson } from '../core/db';
import { resetToDemoData } from '../core/seed';
import type { BodyForm } from '../core/types';

interface SettingsPageProps {
  bodyForm: BodyForm;
  onBodyFormChange: (form: BodyForm) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  bodyForm,
  onBodyFormChange,
}) => {
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const handleExport = async () => {
    const json = await exportAllDataJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `stitchguide-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Backup exported successfully.');
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const res = await importAllDataJson(text);
      setStatusMsg(`Imported ${res.clients} clients and ${res.sessions} sessions.`);
    } catch {
      setStatusMsg('Failed to import backup. Please select a valid StitchGuide JSON file.');
    }
    e.target.value = '';
  };

  const handleResetDemo = async () => {
    await resetToDemoData();
    setStatusMsg('Demo data restored.');
  };

  return (
    <div className="mx-auto max-w-2xl p-4 md:p-6">
      <h2 className="font-serif-editorial text-2xl font-bold text-[#1C1917]">
        Atelier Settings
      </h2>
      <p className="mb-6 text-sm text-[#57534E]">
        Manage default croquis preferences and offline IndexedDB backups.
      </p>

      {statusMsg && (
        <div className="mb-4 rounded-xl border border-[#0F766E]/30 bg-[#0F766E]/10 p-3 text-xs font-semibold text-[#0F766E]">
          {statusMsg}
        </div>
      )}

      <div className="space-y-4">
        <div className="rounded-2xl border border-[#E7E2DA] bg-white p-4">
          <h3 className="mb-2 text-sm font-semibold text-[#1C1917]">Default Body Form</h3>
          <div className="flex gap-2">
            {(['female', 'male', 'neutral'] as BodyForm[]).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => onBodyFormChange(f)}
                className={`min-h-[44px] flex-1 rounded-xl border text-xs font-semibold capitalize ${
                  bodyForm === f
                    ? 'border-[#1C1917] bg-[#1C1917] text-white'
                    : 'border-[#E7E2DA] bg-[#FAF8F5] text-[#57534E]'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E7E2DA] bg-white p-4 space-y-3">
          <h3 className="text-sm font-semibold text-[#1C1917]">
            Offline Backup & Portability
          </h3>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleExport}
              className="flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1C1917] px-4 text-xs font-semibold text-white hover:bg-[#C25E3E]"
            >
              <Download className="h-4 w-4" />
              Export All Data (JSON)
            </button>

            <label className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-[#E7E2DA] bg-[#FAF8F5] px-4 text-xs font-semibold text-[#1C1917]">
              <Upload className="h-4 w-4" />
              Import Backup (JSON)
              <input
                type="file"
                accept="application/json"
                onChange={handleImport}
                className="hidden"
              />
            </label>

            <button
              type="button"
              onClick={handleResetDemo}
              className="flex min-h-[44px] items-center gap-2 rounded-xl border border-[#E7E2DA] bg-white px-4 text-xs font-semibold text-[#57534E] hover:text-[#1C1917]"
            >
              <RotateCcw className="h-4 w-4" />
              Reset / Clear Demo Data
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E7E2DA] bg-white p-4 space-y-2">
          <h3 className="text-sm font-semibold text-[#1C1917]">
            3D Model Credits &amp; Attributions
          </h3>
          <ul className="space-y-1.5 text-xs text-[#57534E]">
            <li>
              &ldquo;Mannequin&rdquo; (
              <a
                href="https://skfb.ly/oPsVD"
                target="_blank"
                rel="noreferrer"
                className="underline hover:text-[#C25E3E]"
              >
                https://skfb.ly/oPsVD
              </a>
              ) by <strong>Bui Hi</strong> is licensed under{' '}
              <a
                href="http://creativecommons.org/licenses/by/4.0/"
                target="_blank"
                rel="noreferrer"
                className="underline hover:text-[#C25E3E]"
              >
                Creative Commons Attribution 4.0
              </a>
              .
            </li>
            <li>
              &ldquo;UE5 Mannequin Scale Reference&rdquo; by <strong>ESSTX</strong> is licensed under{' '}
              <a
                href="http://creativecommons.org/licenses/by/4.0/"
                target="_blank"
                rel="noreferrer"
                className="underline hover:text-[#C25E3E]"
              >
                Creative Commons Attribution 4.0
              </a>{' '}
              (Female &amp; Male).
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
