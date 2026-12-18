import React, { useRef, useState } from 'react';
import { Mic, Square, Trash2 } from 'lucide-react';
import type { VoiceMemo } from '../../core/types';

interface VoiceMemosProps {
  memos: VoiceMemo[];
  onAddMemo: (memo: VoiceMemo) => void;
  onDeleteMemo: (id: string) => void;
}

export const VoiceMemos: React.FC<VoiceMemosProps> = ({
  memos,
  onAddMemo,
  onDeleteMemo,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startTimeRef = useRef<number>(0);

  const startRecording = async () => {
    setErrorMsg(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setErrorMsg('Audio recording is not supported in this browser.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      startTimeRef.current = Date.now();

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const durationSec = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === 'string') {
            onAddMemo({
              id: `memo-${Date.now()}`,
              dataUrl: reader.result,
              durationSec,
              createdAt: new Date().toISOString(),
              label: `Fitting Memo (${durationSec}s)`,
            });
          }
        };
        reader.readAsDataURL(blob);
        stream.getTracks().forEach((t) => t.stop());
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      setErrorMsg('Microphone permission denied. Please allow mic access to record voice memos.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  return (
    <div className="rounded-xl border border-[#E7E2DA] bg-white p-3.5">
      <div className="mb-3 flex items-center justify-between">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-[#57534E]">
          Voice Fitting Memos
        </h4>
        <button
          type="button"
          onClick={isRecording ? stopRecording : startRecording}
          className={`flex min-h-[44px] items-center gap-2 rounded-xl px-4 text-xs font-semibold text-white transition-colors ${
            isRecording ? 'bg-red-600' : 'bg-[#1C1917] hover:bg-[#C25E3E]'
          }`}
        >
          {isRecording ? (
            <>
              <Square className="h-3.5 w-3.5" />
              Stop Recording
            </>
          ) : (
            <>
              <Mic className="h-3.5 w-3.5" />
              Record Memo
            </>
          )}
        </button>
      </div>

      {errorMsg && (
        <div className="mb-3 rounded-lg border border-amber-300 bg-amber-50 p-2.5 text-xs text-amber-900">
          {errorMsg}
        </div>
      )}

      {memos.length === 0 ? (
        <p className="text-xs text-[#57534E]">No voice memos recorded yet.</p>
      ) : (
        <div className="space-y-2">
          {memos.map((memo) => (
            <div
              key={memo.id}
              className="flex items-center justify-between gap-2 rounded-lg border border-[#E7E2DA] bg-[#FAF8F5] p-2"
            >
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-semibold text-[#1C1917]">
                  {memo.label}
                </div>
                <audio controls src={memo.dataUrl} className="mt-1 h-8 w-full" />
              </div>
              <button
                type="button"
                onClick={() => onDeleteMemo(memo.id)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#57534E] hover:text-red-600"
                aria-label="Delete voice memo"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
