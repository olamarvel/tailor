import React, { useState } from 'react';
import { Camera, Trash2, X } from 'lucide-react';
import type { FabricPhoto, MeasurementSession, SketchItem, VoiceMemo } from '../../core/types';
import { SketchPad } from './SketchPad';
import { VoiceMemos } from './VoiceMemos';

interface StudioNotesTabProps {
  session: MeasurementSession;
  onUpdate: (patch: Partial<MeasurementSession>) => Promise<void>;
}

const QUICK_TAGS = ['Zipper Type: ', 'Lining: ', 'Neckline: ', 'Hem Allowance: '];

async function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 900;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.onerror = reject;
      img.src = reader.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export const StudioNotesTab: React.FC<StudioNotesTabProps> = ({ session, onUpdate }) => {
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await compressImageFile(file);
    const photo: FabricPhoto = {
      id: `photo-${Date.now()}`,
      dataUrl,
      caption: file.name.replace(/\.[^.]+$/, ''),
      createdAt: new Date().toISOString(),
    };
    await onUpdate({ photos: [...session.photos, photo] });
    e.target.value = '';
  };

  const handleSaveSketch = async (sketch: SketchItem) => {
    await onUpdate({ sketches: [...session.sketches, sketch] });
  };

  const handleAddMemo = async (memo: VoiceMemo) => {
    await onUpdate({ voiceMemos: [...session.voiceMemos, memo] });
  };

  return (
    <div className="space-y-5">
      {/* Fitting & Style Notes */}
      <div className="rounded-xl border border-[#E7E2DA] bg-white p-3.5">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-[#57534E]">
            Fitting & Style Notes
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() =>
                  onUpdate({
                    fittingNotes: session.fittingNotes
                      ? `${session.fittingNotes}\n${tag}`
                      : tag,
                  })
                }
                className="rounded-md border border-[#E7E2DA] bg-[#FAF8F5] px-2 py-1 text-[11px] font-medium text-[#57534E] hover:text-[#1C1917]"
              >
                + {tag.replace(': ', '')}
              </button>
            ))}
          </div>
        </div>
        <textarea
          rows={4}
          value={session.fittingNotes}
          onChange={(e) => onUpdate({ fittingNotes: e.target.value })}
          placeholder="Record fabric drape, lining, zipper, or fitting adjustments..."
          className="w-full rounded-xl border border-[#E7E2DA] bg-[#FAF8F5] p-3 text-sm text-[#1C1917] focus:border-[#C25E3E] focus:bg-white focus:outline-none"
        />
      </div>

      {/* Fabric Swatch & Style Photos */}
      <div className="rounded-xl border border-[#E7E2DA] bg-white p-3.5">
        <div className="mb-3 flex items-center justify-between">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-[#57534E]">
            Fabric Swatches & Style Photos
          </h4>
          <label className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-[#1C1917] px-4 text-xs font-semibold text-white hover:bg-[#C25E3E]">
            <Camera className="h-4 w-4" />
            Add Photo
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handlePhotoUpload}
              className="hidden"
            />
          </label>
        </div>

        {session.photos.length === 0 ? (
          <p className="text-xs text-[#57534E]">No fabric swatches or style photos attached.</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {session.photos.map((photo) => (
              <div
                key={photo.id}
                className="group relative overflow-hidden rounded-xl border border-[#E7E2DA] bg-[#FAF8F5]"
              >
                <img
                  src={photo.dataUrl}
                  alt={photo.caption}
                  onClick={() => setLightboxUrl(photo.dataUrl)}
                  className="h-28 w-full cursor-pointer object-cover"
                />
                <div className="flex items-center justify-between px-2 py-1.5">
                  <span className="truncate text-[11px] font-medium text-[#1C1917]">
                    {photo.caption}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdate({
                        photos: session.photos.filter((p) => p.id !== photo.id),
                      })
                    }
                    className="text-[#57534E] hover:text-red-600"
                    aria-label="Delete photo"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Interactive Sketch Pad */}
      <SketchPad onSave={handleSaveSketch} />

      {/* Saved Sketches Gallery */}
      {session.sketches.length > 0 && (
        <div className="rounded-xl border border-[#E7E2DA] bg-white p-3.5">
          <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#57534E]">
            Saved Sketches ({session.sketches.length})
          </h4>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {session.sketches.map((sk) => (
              <div
                key={sk.id}
                className="overflow-hidden rounded-xl border border-[#E7E2DA] bg-[#FAF8F5]"
              >
                <img
                  src={sk.dataUrl}
                  alt={sk.title}
                  onClick={() => setLightboxUrl(sk.dataUrl)}
                  className="h-28 w-full cursor-pointer object-contain bg-white"
                />
                <div className="flex items-center justify-between px-2 py-1.5">
                  <span className="truncate text-[11px] font-medium">{sk.title}</span>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdate({
                        sketches: session.sketches.filter((s) => s.id !== sk.id),
                      })
                    }
                    className="text-[#57534E] hover:text-red-600"
                    aria-label="Delete sketch"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Voice Memos */}
      <VoiceMemos
        memos={session.voiceMemos}
        onAddMemo={handleAddMemo}
        onDeleteMemo={(id) =>
          onUpdate({ voiceMemos: session.voiceMemos.filter((m) => m.id !== id) })
        }
      />

      {/* Lightbox */}
      {lightboxUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setLightboxUrl(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxUrl(null)}
            className="absolute right-4 top-4 rounded-full bg-white p-2 text-[#1C1917]"
            aria-label="Close lightbox"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={lightboxUrl}
            alt="Preview"
            className="max-h-[85vh] max-w-full rounded-xl object-contain"
          />
        </div>
      )}
    </div>
  );
};
