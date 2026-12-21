import React, { useMemo, useState } from 'react';
import {
  Play,
  RotateCcw,
  Trash2,
  Clock,
  FileText,
  CheckCircle2,
  Info,
  Download,
  History,
  Award,
  ShieldCheck,
  ArrowLeft,
} from 'lucide-react';
import type { ExamMode, ExamSession, Question, SectionDefinition } from '../types/exam';
import type { PaperMeta } from '../data/paperContent';
import { formatDurationHMS, formatMarks, getStatusCounts } from '../utils/examLogic';

interface InstructionsPageProps {
  questions: Question[];
  sections: SectionDefinition[];
  paperMeta: PaperMeta;
  candidateName: string;
  activeSession: ExamSession | null;
  history: ExamSession[];
  onStartExam: (mode: ExamMode, durationMinutes: number) => void;
  onResumeExam: () => void;
  onDiscardActiveSession: () => void;
  onOpenHistoryResult: (session: ExamSession) => void;
  onBackToDashboard: () => void;
  canInstallPwa: boolean;
  onInstallPwa: () => void;
}

const TIMER_PRESETS = [60, 90, 120, 150, 180];

export const InstructionsPage: React.FC<InstructionsPageProps> = ({
  questions,
  sections,
  paperMeta,
  candidateName,
  activeSession,
  history,
  onStartExam,
  onResumeExam,
  onDiscardActiveSession,
  onOpenHistoryResult,
  onBackToDashboard,
  canInstallPwa,
  onInstallPwa,
}) => {
  const [selectedMode, setSelectedMode] = useState<ExamMode>('uploaded-paper');
  const [customDuration, setCustomDuration] = useState<number>(paperMeta.officialDurationMinutes);
  const [agreed, setAgreed] = useState<boolean>(true);
  const [showHistory, setShowHistory] = useState<boolean>(false);

  const totalMarks = useMemo(
    () => questions.reduce((sum, q) => sum + q.marks, 0),
    [questions]
  );

  const sectionCounts = useMemo(() => {
    return sections.map((sec) => {
      const qs = questions.filter((q) => q.sectionId === sec.id);
      const secMarks = qs.reduce((sum, q) => sum + q.marks, 0);
      return { sec, count: qs.length, marks: secMarks };
    });
  }, [questions, sections]);

  const activeStats = useMemo(() => {
    if (!activeSession) return null;
    const remainingSec = Math.max(0, Math.floor((activeSession.endTimestamp - Date.now()) / 1000));
    const status = getStatusCounts(questions, activeSession.responses);
    return { remainingSec, status };
  }, [activeSession, questions]);

  const effectiveDuration =
    selectedMode === 'full-mock-2026' ? paperMeta.officialDurationMinutes : customDuration;

  const handleStart = () => {
    if (!agreed || activeSession) return;
    onStartExam(selectedMode, effectiveDuration);
  };

  return (
    <div className="min-h-[100dvh] bg-cbt-surface flex flex-col">
      {/* Official Government-style Header */}
      <header className="bg-cbt-navy text-white shadow-md safe-pt">
        <div className="max-w-4xl mx-auto px-4 py-4 sm:py-5">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="mb-3 inline-flex items-center gap-1 text-[11px] font-bold text-blue-100 hover:text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to papers
          </button>
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-amber-400 text-cbt-navy flex items-center justify-center shrink-0 shadow">
                <Award className="w-6 h-6 sm:w-7 sm:h-7" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] sm:text-xs font-bold tracking-widest text-amber-300 uppercase leading-tight">
                  {paperMeta.examTitle}
                </p>
                <h1 className="text-base sm:text-xl font-extrabold tracking-tight leading-snug">
                  {paperMeta.postTitle}
                </h1>
                <p className="text-[11px] sm:text-xs text-blue-100 truncate">
                  Previous-year paper · CBT practice
                </p>
              </div>
            </div>

            {canInstallPwa && (
              <button
                type="button"
                onClick={onInstallPwa}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-cbt-navy font-bold text-xs shrink-0 shadow transition"
              >
                <Download className="w-4 h-4" />
                <span className="hidden sm:inline">Install App</span>
                <span className="sm:hidden">Install</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-3.5 sm:px-4 py-4 sm:py-6 space-y-4 pb-28 sm:pb-10">
        {/* Resume Unfinished Examination Banner */}
        {activeSession && !activeSession.submitted && activeStats && (
          <div className="bg-amber-50 border-2 border-amber-400 rounded-2xl p-4 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
                  <Clock className="w-4 h-4 text-amber-700" />
                  Unfinished Examination Found
                </div>
                <p className="text-xs sm:text-sm text-amber-900/90 mt-1">
                  Candidate: <span className="font-semibold">{activeSession.candidateName}</span> ·
                  Answered: <span className="font-semibold">{activeStats.status.totalAnswered}/{questions.length}</span> ·
                  Time Left: <span className="font-mono font-bold">{formatDurationHMS(activeStats.remainingSec)}</span>
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={onResumeExam}
                  className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs sm:text-sm shadow-sm transition"
                >
                  <RotateCcw className="w-4 h-4" />
                  RESUME EXAM
                </button>
                <button
                  type="button"
                  onClick={onDiscardActiveSession}
                  aria-label="Discard unfinished exam"
                  className="p-2.5 rounded-xl border border-amber-300 bg-white text-red-700 hover:bg-red-50 transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Quick Reopen Latest Completed Result Banner */}
        {history.length > 0 && (!activeSession || activeSession.submitted) && (
          <div className="bg-blue-50 border border-cbt-blue/30 rounded-2xl p-4 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-cbt-navy font-bold text-sm">
                  <Award className="w-4 h-4 text-cbt-blue" />
                  Latest Completed Result Saved
                </div>
                <p className="text-xs text-slate-700 mt-1">
                  <span className="font-semibold">{history[0].candidateName}</span> ·{' '}
                  {history[0].submittedAt
                    ? new Date(history[0].submittedAt).toLocaleString()
                    : new Date(history[0].startedAt).toLocaleString()}{' '}
                  · Attempted{' '}
                  {
                    Object.values(history[0].responses).filter((r) => r.selectedOption !== null)
                      .length
                  }
                  /{questions.length}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenHistoryResult(history[0])}
                className="px-4 py-2.5 rounded-xl bg-cbt-navy hover:bg-blue-900 text-white font-bold text-xs sm:text-sm shadow-sm transition shrink-0"
              >
                Open Result &amp; Answer Review
              </button>
            </div>
          </div>
        )}

        {/* Extracted Paper Verification Banner */}
        <div className="bg-white border border-cbt-border rounded-2xl p-4 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700 shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-bold text-slate-900">Imported Question Paper Verified</h2>
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                  {questions.length} Questions Found
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Source: <span className="font-semibold text-slate-800">{paperMeta.sourceDocumentTitle}</span> ({paperMeta.sourceFilePages} pages).
                {questions[0].originalImage && ' Open “Original question” to check the printed wording and layout.'}
              </p>
              <div className="mt-2.5 flex items-start gap-2 p-2.5 rounded-xl bg-blue-50 border border-blue-100 text-[11px] sm:text-xs text-blue-900 leading-relaxed">
                <Info className="w-4 h-4 text-cbt-blue shrink-0 mt-0.5" />
                <span>{paperMeta.referenceKeyNote}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Summary Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
          <div className="bg-white border border-cbt-border rounded-xl p-3 text-center shadow-sm">
            <p className="text-[11px] uppercase tracking-wide text-slate-500 font-semibold">Total Questions</p>
            <p className="text-xl sm:text-2xl font-extrabold text-cbt-navy mt-0.5">{questions.length}</p>
          </div>
          <div className="bg-white border border-cbt-border rounded-xl p-3 text-center shadow-sm">
            <p className="text-[11px] uppercase tracking-wide text-slate-500 font-semibold">Maximum Marks</p>
            <p className="text-xl sm:text-2xl font-extrabold text-cbt-navy mt-0.5">{formatMarks(totalMarks)}</p>
          </div>
          <div className="bg-white border border-cbt-border rounded-xl p-3 text-center shadow-sm">
            <p className="text-[11px] uppercase tracking-wide text-slate-500 font-semibold">Duration</p>
            <p className="text-xl sm:text-2xl font-extrabold text-cbt-navy mt-0.5">{effectiveDuration} <span className="text-xs font-bold text-slate-600">min</span></p>
          </div>
          <div className="bg-white border border-cbt-border rounded-xl p-3 text-center shadow-sm">
            <p className="text-[11px] uppercase tracking-wide text-slate-500 font-semibold">Each Question</p>
            <p className="text-xl sm:text-2xl font-extrabold text-cbt-navy mt-0.5">{paperMeta.marksPerQuestion} <span className="text-xs font-bold text-slate-600">mark</span></p>
          </div>
        </div>

        {/* Candidate & Mode Selection */}
        <div className="bg-white border border-cbt-border rounded-2xl p-4 shadow-sm space-y-4">
          <div className="rounded-xl border border-blue-100 bg-blue-50 px-3.5 py-3">
            <p className="text-[11px] font-bold uppercase tracking-wide text-cbt-blue">Candidate profile</p>
            <p className="mt-0.5 text-sm font-extrabold text-cbt-navy">{candidateName}</p>
          </div>

          <div>
            <p className="text-xs font-bold text-slate-700 uppercase tracking-wide mb-2">
              Select Examination Mode
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setSelectedMode('full-mock-2026')}
                className={`text-left p-3.5 rounded-xl border-2 transition ${
                  selectedMode === 'full-mock-2026'
                    ? 'border-cbt-blue bg-blue-50/70 ring-1 ring-cbt-blue'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wide text-cbt-navy">
                    Timed exam
                  </span>
                  <CheckCircle2
                    className={`w-5 h-5 shrink-0 ${
                      selectedMode === 'full-mock-2026' ? 'text-cbt-blue' : 'text-slate-300'
                    }`}
                  />
                </div>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {paperMeta.shortTitle} · {sections.length} sections · Fixed {paperMeta.officialDurationMinutes} minutes
                </p>
              </button>

              <button
                type="button"
                onClick={() => setSelectedMode('uploaded-paper')}
                className={`text-left p-3.5 rounded-xl border-2 transition ${
                  selectedMode === 'uploaded-paper'
                    ? 'border-cbt-blue bg-blue-50/70 ring-1 ring-cbt-blue'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wide text-cbt-navy">
                    Practice with a custom timer
                  </span>
                  <CheckCircle2
                    className={`w-5 h-5 shrink-0 ${
                      selectedMode === 'uploaded-paper' ? 'text-cbt-blue' : 'text-slate-300'
                    }`}
                  />
                </div>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Original paper order (Q1–Q{questions.length}). Choose your own time limit.
                </p>
              </button>
            </div>

            {selectedMode === 'uploaded-paper' && (
              <div className="mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                <p className="text-xs font-semibold text-slate-700 mb-2">
                  Configure Timer (minutes):
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {TIMER_PRESETS.map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setCustomDuration(mins)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-bold border transition ${
                        customDuration === mins
                          ? 'bg-cbt-navy text-white border-cbt-navy'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      {mins} min
                    </button>
                  ))}
                  <div className="flex items-center gap-1.5 ml-auto">
                    <input
                      type="number"
                      min={10}
                      max={300}
                      value={customDuration}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        if (!Number.isNaN(val)) setCustomDuration(Math.min(300, Math.max(10, val)));
                      }}
                      className="w-20 px-2.5 py-2 rounded-lg border border-slate-300 text-xs font-bold text-center"
                      aria-label="Custom timer minutes"
                    />
                    <span className="text-xs text-slate-500 font-medium">custom</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Official Examination Pattern Table */}
        <div className="bg-white border border-cbt-border rounded-2xl overflow-hidden shadow-sm">
          <div className="px-4 py-3 bg-slate-50 border-b border-cbt-border flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">
              {paperMeta.shortTitle} · Paper structure
            </h2>
            <span className="text-[11px] font-bold text-cbt-blue uppercase">MCQ · {paperMeta.marksPerQuestion} mark each</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-100/80 text-slate-700 text-left">
                  <th className="py-2.5 px-3 sm:px-4 font-bold">Section</th>
                  <th className="py-2.5 px-2 text-center font-bold whitespace-nowrap">Q. Nos.</th>
                  <th className="py-2.5 px-2 text-right font-bold">Questions</th>
                  <th className="py-2.5 px-3 sm:px-4 text-right font-bold">Marks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {sectionCounts.map(({ sec, count, marks }) => (
                  <tr key={sec.id} className="hover:bg-blue-50/40">
                    <td className="py-2.5 px-3 sm:px-4 font-medium text-slate-800">
                      {sec.name}
                    </td>
                    <td className="py-2.5 px-2 text-center text-slate-500 font-mono text-[11px] whitespace-nowrap">
                      {sec.questionRange}
                    </td>
                    <td className="py-2.5 px-2 text-right font-bold text-slate-900">{count}</td>
                    <td className="py-2.5 px-3 sm:px-4 text-right font-bold text-cbt-navy">
                      {formatMarks(marks)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-cbt-sky font-extrabold text-cbt-navy">
                  <td className="py-2.5 px-3 sm:px-4" colSpan={2}>TOTAL</td>
                  <td className="py-2.5 px-2 text-right">{questions.length}</td>
                  <td className="py-2.5 px-3 sm:px-4 text-right">{formatMarks(totalMarks)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* Instructions List */}
        <div className="bg-white border border-cbt-border rounded-2xl p-4 shadow-sm space-y-3">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-cbt-blue" />
            General Examination Instructions
          </h2>
          <ol className="space-y-2 text-xs sm:text-sm text-slate-700 list-decimal list-inside leading-relaxed">
            <li>Each question has four options.</li>
            <li>Select the most appropriate answer.</li>
            <li>You can change your answer before final submission.</li>
            <li>You can mark questions for review.</li>
            <li>Your answers are automatically saved to your device (IndexedDB).</li>
            <li>The examination will automatically submit when the timer ends.</li>
          </ol>

          <div className="pt-2 border-t border-slate-100">
            <p className="text-[11px] font-bold uppercase text-slate-500 mb-2">
              Question Palette Colour Guide
            </p>
            <div className="flex flex-wrap gap-2 text-[11px]">
              <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-slate-100 text-slate-700 font-medium">
                <span className="w-3 h-3 rounded bg-slate-300 border border-slate-400" />
                Not Visited
              </span>
              <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-red-50 text-red-800 font-medium">
                <span className="w-3 h-3 rounded bg-red-600" />
                Not Answered
              </span>
              <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-emerald-50 text-emerald-800 font-medium">
                <span className="w-3 h-3 rounded bg-emerald-600" />
                Answered
              </span>
              <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-purple-50 text-purple-800 font-medium">
                <span className="w-3 h-3 rounded bg-purple-600" />
                Marked for Review
              </span>
              <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-blue-50 text-blue-800 font-medium">
                <span className="w-3 h-3 rounded bg-blue-600" />
                Answered &amp; Marked for Review
              </span>
            </div>
          </div>
        </div>

        {/* Previous Attempts */}
        {history.length > 0 && (
          <div className="bg-white border border-cbt-border rounded-2xl overflow-hidden shadow-sm">
            <button
              type="button"
              onClick={() => setShowHistory((v) => !v)}
              className="w-full px-4 py-3 flex items-center justify-between text-sm font-bold text-slate-800 hover:bg-slate-50"
            >
              <span className="flex items-center gap-2">
                <History className="w-4 h-4 text-cbt-blue" />
                Previous Completed Attempts ({history.length})
              </span>
              <span className="text-xs text-cbt-blue font-semibold">
                {showHistory ? 'Hide' : 'View'}
              </span>
            </button>
            {showHistory && (
              <div className="divide-y divide-slate-100 border-t border-slate-200">
                {history.slice(0, 8).map((item) => {
                  const answered = Object.values(item.responses).filter((r) => r.selectedOption !== null).length;
                  const dateStr = item.submittedAt
                    ? new Date(item.submittedAt).toLocaleString()
                    : new Date(item.startedAt).toLocaleString();
                  return (
                    <div key={item.id} className="px-4 py-3 flex items-center justify-between gap-3 text-xs sm:text-sm">
                      <div className="min-w-0">
                        <p className="font-bold text-slate-800 truncate">{item.candidateName}</p>
                        <p className="text-slate-500 text-[11px]">
                          {dateStr} · Attempted {answered}/{questions.length}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenHistoryResult(item)}
                        className="px-3 py-2 rounded-lg bg-blue-50 text-cbt-blue hover:bg-blue-100 font-bold text-xs shrink-0"
                      >
                        View Result
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Declaration & Desktop Start Button */}
        <div className="bg-white border border-cbt-border rounded-2xl p-4 shadow-sm space-y-4">
          <label className="flex items-start gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 w-5 h-5 rounded border-slate-300 text-cbt-blue focus:ring-cbt-blue shrink-0"
            />
            <span className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              I have read and understood all instructions. I am ready to begin the{' '}
              <strong>{paperMeta.postTitle}</strong> Computer-Based Test.
            </span>
          </label>

          <button
            type="button"
            disabled={!agreed && !activeSession}
            onClick={activeSession ? onResumeExam : handleStart}
            className="hidden sm:flex w-full items-center justify-center gap-2 py-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-extrabold text-base tracking-wide shadow-md transition active:scale-[0.99]"
          >
            <Play className="w-5 h-5 fill-current" />
            {activeSession ? 'RESUME EXAM' : `START EXAMINATION (${effectiveDuration} MIN)`}
          </button>
        </div>
      </main>

      {/* Sticky Mobile Start Button */}
      <div className="sm:hidden fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur border-t border-slate-200 p-3 safe-pb z-20 shadow-[0_-4px_16px_rgba(15,23,42,0.08)]">
        <button
          type="button"
          disabled={!agreed && !activeSession}
          onClick={activeSession ? onResumeExam : handleStart}
          className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-emerald-600 active:bg-emerald-700 disabled:bg-slate-300 text-white font-extrabold text-sm tracking-wide shadow-md transition"
        >
          <Play className="w-5 h-5 fill-current" />
          {activeSession ? 'RESUME EXAM' : `START EXAMINATION (${effectiveDuration} MIN)`}
        </button>
      </div>
    </div>
  );
};
