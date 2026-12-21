import React, { useState } from 'react';
import { X, RotateCcw, Check, AlertCircle } from 'lucide-react';
import { parseAnswerKeyText } from '../utils/examLogic';
import type { AnswerKeyOverrideStore } from '../types/exam';

function parseAnswerKeyInput(raw: string): {
  answers: Record<number, 1 | 2 | 3 | 4>;
  confidence?: Record<number, 'High' | 'Medium' | 'Low'>;
  sourceLabel?: string;
  isProvisional?: boolean;
} {
  const trimmed = raw.trim();
  if (!trimmed.startsWith('{')) return { answers: parseAnswerKeyText(raw) };
  const value = JSON.parse(trimmed) as Record<string, unknown>;
  if (!value.answers || typeof value.answers !== 'object' || Array.isArray(value.answers)) {
    return { answers: parseAnswerKeyText(raw) };
  }
  const answers = parseAnswerKeyText(JSON.stringify(value.answers));
  const confidence: Record<number, 'High' | 'Medium' | 'Low'> = {};
  if (value.confidence && typeof value.confidence === 'object' && !Array.isArray(value.confidence)) {
    for (const [id, level] of Object.entries(value.confidence as Record<string, unknown>)) {
      if (level === 'High' || level === 'Medium' || level === 'Low') confidence[Number(id)] = level;
    }
  }
  return {
    answers,
    confidence: Object.keys(confidence).length ? confidence : undefined,
    sourceLabel: typeof value.sourceLabel === 'string' ? value.sourceLabel : undefined,
    isProvisional: value.isProvisional === true,
  };
}

interface AnswerKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentOverride: AnswerKeyOverrideStore | null;
  onApplyOverride: (store: AnswerKeyOverrideStore) => void;
  onResetOverride: () => void;
}

export const AnswerKeyModal: React.FC<AnswerKeyModalProps> = ({
  isOpen,
  onClose,
  currentOverride,
  onApplyOverride,
  onResetOverride,
}) => {
  const [rawInput, setRawInput] = useState('');
  const [sourceLabel, setSourceLabel] = useState(
    currentOverride?.sourceLabel ?? 'Answer Key'
  );
  const [error, setError] = useState<string | null>(null);
  const [previewCount, setPreviewCount] = useState<number | null>(null);

  if (!isOpen) return null;

  const handlePreview = (value: string) => {
    setRawInput(value);
    setError(null);
    if (!value.trim()) {
      setPreviewCount(null);
      return;
    }
    try {
      const parsed = parseAnswerKeyInput(value);
      setPreviewCount(Object.keys(parsed.answers).length);
      if (parsed.sourceLabel) setSourceLabel(parsed.sourceLabel);
    } catch {
      setPreviewCount(null);
      setError('Invalid JSON format. Check brackets and quotes.');
    }
  };

  const handleApply = () => {
    try {
      const parsed = parseAnswerKeyInput(rawInput);
      const count = Object.keys(parsed.answers).length;
      if (count === 0) {
        setError('No valid question–option pairs found. Example: 1-1, 2:4, 3 D or {"1": 1, "2": 4}');
        return;
      }
      const merged: Record<number, 1 | 2 | 3 | 4> = {
        ...(currentOverride?.answers ?? {}),
        ...parsed.answers,
      };
      onApplyOverride({
        updatedAt: Date.now(),
        sourceLabel: sourceLabel.trim() || 'Imported Answer Key',
        answers: merged,
        confidence: { ...(currentOverride?.confidence ?? {}), ...(parsed.confidence ?? {}) },
        isProvisional: parsed.isProvisional ?? currentOverride?.isProvisional,
      });
      setRawInput('');
      setPreviewCount(null);
      onClose();
    } catch {
      setError('Could not parse the answer key. Please verify the format.');
    }
  };

  const overrideCount = currentOverride ? Object.keys(currentOverride.answers).length : 0;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="answer-key-modal-title"
    >
      <div className="bg-white w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90dvh]">
        <div className="flex items-center justify-between px-4 py-3.5 bg-cbt-navy text-white">
          <h3 id="answer-key-modal-title" className="font-bold text-sm sm:text-base">
            Import Answer Key
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto space-y-4">
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Paste the official answer key below (partial or all questions) to score your
            submitted responses immediately in Green / Red / Grey.
          </p>

          {overrideCount > 0 && (
            <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs sm:text-sm">
              <div className="text-blue-900">
                <span className="font-bold">{overrideCount} key entries</span> loaded (
                {currentOverride?.sourceLabel})
              </div>
              <button
                type="button"
                onClick={() => {
                  onResetOverride();
                  setError(null);
                  setPreviewCount(null);
                }}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-blue-200 text-red-700 font-semibold hover:bg-red-50 shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Clear All
              </button>
            </div>
          )}

          <div>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
              Choose answer key JSON file
              <input
                type="file"
                accept=".json,application/json"
                className="sr-only"
                onChange={async (event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  handlePreview(await file.text());
                  if (!file.name.toLowerCase().endsWith('.json')) setSourceLabel(file.name);
                  event.target.value = '';
                }}
              />
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Answer Key Source Label
            </label>
            <input
              type="text"
              value={sourceLabel}
              onChange={(e) => setSourceLabel(e.target.value)}
              placeholder="e.g. Official answer key"
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-cbt-blue"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Paste Official Answers (supports JSON or pairs like{' '}
              <code className="bg-slate-100 px-1 rounded">1-1, 2:4, 3 D</code>)
            </label>
            <textarea
              value={rawInput}
              onChange={(e) => handlePreview(e.target.value)}
              rows={6}
              placeholder={'1-1, 2-4, 3-2, 4-3\nOR\n{"1": 1, "2": 4, "3": 2}'}
              className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-cbt-blue"
            />
            {previewCount !== null && !error && (
              <p className="mt-1.5 text-xs font-semibold text-emerald-700">
                Detected {previewCount} valid official answer{previewCount === 1 ? '' : 's'} ready
                to apply.
              </p>
            )}
            {error && (
              <p className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-red-700">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {error}
              </p>
            )}
          </div>
        </div>

        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2 safe-pb">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 font-semibold text-sm hover:bg-slate-100"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm"
          >
            <Check className="w-4 h-4" />
            Apply &amp; Score
          </button>
        </div>
      </div>
    </div>
  );
};
