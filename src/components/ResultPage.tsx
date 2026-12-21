import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  XCircle,
  MinusCircle,
  Clock,
  Target,
  RotateCcw,
  Home,
  KeyRound,
  Download,
  BookOpen,
  Search,
  AlertCircle,
  Bookmark,
  FileQuestion,
} from 'lucide-react';
import type {
  AnswerKeyOverrideStore,
  ExamSession,
  Question,
  ReadingPassage,
  SectionDefinition,
  SectionId,
} from '../types/exam';
import type { PaperMeta } from '../data/paperContent';
import {
  computeExamResults,
  formatDurationHMS,
  formatMarks,
  getEffectiveCorrectAnswer,
} from '../utils/examLogic';
import { OriginalQuestion, RichText } from './RichText';
import { AnswerKeyModal } from './AnswerKeyModal';
import { loadCustomAnswerKey } from '../services/storage';
import { FAMILY_MEMBERS } from '../data/family';

interface ResultPageProps {
  questions: Question[];
  sections: SectionDefinition[];
  readingPassages: Record<string, ReadingPassage>;
  paperMeta: PaperMeta;
  session: ExamSession;
  customAnswerKey: AnswerKeyOverrideStore | null;
  onApplyCustomKey: (store: AnswerKeyOverrideStore) => void;
  onResetCustomKey: () => void;
  onRetake: () => void;
  onBackHome: () => void;
}

type ReviewFilter = 'all' | 'correct' | 'incorrect' | 'unattempted';

const staticAnswerKeyCandidates: Record<string, string> = {
  'tgt-hindi-2025-s1': 'suma',
  'sa-hindi-2025-s1': 'suma',
  'sa-english-2012': 'syam-manoj',
  'sa-english-2018': 'syam-manoj',
  'sa-english-2019': 'syam-manoj',
};

export const ResultPage: React.FC<ResultPageProps> = ({
  questions,
  sections,
  readingPassages,
  paperMeta,
  session,
  customAnswerKey,
  onApplyCustomKey,
  onResetCustomKey,
  onRetake,
  onBackHome,
}) => {
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>('all');
  const [sectionFilter, setSectionFilter] = useState<SectionId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [keyModalOpen, setKeyModalOpen] = useState(false);
  const [keyLoading, setKeyLoading] = useState(
    paperMeta.answerKeySourceLabel !== null && session.submitted && !customAnswerKey
  );

  useEffect(() => {
    if (!paperMeta.answerKeySourceLabel || !session.submitted || customAnswerKey) return;
    let current = true;
    setKeyLoading(true);
    void (async () => {
      try {
        const saved = await loadCustomAnswerKey(session.candidateId, session.paperId);
        if (saved) {
          if (current) onApplyCustomKey(saved);
          return;
        }
        type AnswerKeyPayload = {
          answers?: Record<string, unknown>;
          confidence?: Record<string, unknown>;
          sourceLabel?: string;
          isProvisional?: boolean;
        };
        let data: AnswerKeyPayload | null = null;
        try {
          const response = await fetch('/api/private/answer-key', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            cache: 'no-store',
            body: JSON.stringify({ candidateId: session.candidateId, paperId: session.paperId, sessionId: session.id }),
          });
          if (response.ok) data = (await response.json()) as AnswerKeyPayload;
        } catch {
          // Static hosting has no private API route; try its public answer-key asset below.
        }
        if (!data?.answers && staticAnswerKeyCandidates[session.paperId] === session.candidateId) {
          const assetUrl = new URL(
            `answer-keys/${session.paperId}.json`,
            document.baseURI
          );
          const response = await fetch(assetUrl, { cache: 'no-store' });
          if (response.ok) data = (await response.json()) as AnswerKeyPayload;
        }
        if (!data?.answers) return;
        const answers: Record<number, 1 | 2 | 3 | 4> = {};
        const confidence: Record<number, 'High' | 'Medium' | 'Low'> = {};
        const questionIds = new Set(questions.map((question) => question.id));
        for (const [rawId, answer] of Object.entries(data.answers)) {
          const id = Number(rawId);
          if (!questionIds.has(id) || (answer !== 1 && answer !== 2 && answer !== 3 && answer !== 4)) return;
          answers[id] = answer;
        }
        if (Object.keys(answers).length === 0) return;
        for (const question of questions) {
          const level = data.confidence?.[String(question.id)];
          if (level !== undefined) {
            if (level !== 'High' && level !== 'Medium' && level !== 'Low') return;
            confidence[question.id] = level;
          }
        }
        if (current) onApplyCustomKey({
          updatedAt: Date.now(),
          sourceLabel: data.sourceLabel ?? paperMeta.answerKeySourceLabel ?? 'Supplied answer key',
          answers,
          confidence: Object.keys(confidence).length ? confidence : undefined,
          isProvisional: data.isProvisional ?? paperMeta.answerKeyIsProvisional,
        });
      } catch {
        // Static hosting has no private key endpoint. The result page remains available for manual key import.
      } finally {
        if (current) setKeyLoading(false);
      }
    })();
    return () => { current = false; };
  }, [session.id, session.submitted, session.candidateId, session.paperId, paperMeta.answerKeySourceLabel, paperMeta.answerKeyIsProvisional, customAnswerKey, questions.length, onApplyCustomKey]);

  const effectiveKeyMap = customAnswerKey?.answers ?? session.customAnswerKey;

  const summary = useMemo(
    () => computeExamResults(questions, sections, session, effectiveKeyMap),
    [questions, sections, session, effectiveKeyMap]
  );

  const hasAnyKeys = summary.keyAvailableCount > 0;
  const provisionalKey = customAnswerKey?.isProvisional ?? paperMeta.answerKeyIsProvisional;
  const keyConfidence = customAnswerKey?.confidence;
  const scorePercent =
    summary.scorableMaxMarks > 0
      ? (summary.marksObtained / summary.scorableMaxMarks) * 100
      : 0;
  const sonu = FAMILY_MEMBERS.find((member) => member.id === 'sonu')!;
  const familyMessage = !hasAnyKeys
    ? 'Your paper is submitted. Add an answer key to see the score.'
    : scorePercent >= 85
      ? 'Wow! Our Family Topper! 🏆'
      : scorePercent >= 60
        ? 'Superb! Keep Going!'
        : 'No Problem! Next Time We Will Rock It! ❤️';

  const filteredQuestions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return questions.filter((q) => {
      if (sectionFilter !== 'all' && q.sectionId !== sectionFilter) return false;
      const resp = session.responses[q.id];
      const selected = resp?.selectedOption ?? null;
      const correct = getEffectiveCorrectAnswer(q, effectiveKeyMap);

      if (reviewFilter === 'correct') {
        if (correct === null || selected !== correct) return false;
      } else if (reviewFilter === 'incorrect') {
        if (correct === null || selected === null || selected === correct) return false;
      } else if (reviewFilter === 'unattempted') {
        if (selected !== null) return false;
      }

      if (query) {
        const matchesId = String(q.id) === query || `q${q.id}` === query;
        const matchesText = q.text.toLowerCase().includes(query);
        const matchesOpt = q.options.some((o) => o.toLowerCase().includes(query));
        if (!matchesId && !matchesText && !matchesOpt) return false;
      }
      return true;
    });
  }, [questions, sectionFilter, reviewFilter, searchQuery, session.responses, effectiveKeyMap]);

  const handleExportCsv = () => {
    const header = [
      'Question No',
      'Section',
      'Selected Option',
      provisionalKey ? 'Supplied Key Option' : 'Correct Option',
      'Status',
      'Marks Awarded',
      'Key Confidence',
    ];
    const rows = questions.map((q) => {
      const sec = sections.find((s) => s.id === q.sectionId)?.name ?? q.sectionId;
      const sel = session.responses[q.id]?.selectedOption ?? '';
      const cor = getEffectiveCorrectAnswer(q, effectiveKeyMap);
      let status = 'Unanswered';
      let marks: string | number = 0;
      if (sel === '') {
        status = cor === null ? 'Unanswered (Answer Key Not Available)' : 'Unanswered';
        marks = cor === null ? 'N/A' : 0;
      } else if (cor === null) {
        status = 'Answer Key Not Available';
        marks = 'N/A';
      } else if (sel === cor) {
        status = provisionalKey ? 'Matches supplied key' : 'Correct';
        marks = q.marks;
      } else {
        status = provisionalKey ? 'Differs from supplied key' : 'Incorrect';
        marks = 0;
      }
      return [
        q.id,
        `"${sec}"`,
        sel || 'Not Attempted',
        cor ?? 'Answer Key Not Available',
        `"${status}"`,
        marks,
        keyConfidence?.[q.id] ?? '',
      ].join(',');
    });
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${session.paperId}-result-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const overrideCount = effectiveKeyMap ? Object.keys(effectiveKeyMap).length : 0;

  return (
    <div className="min-h-[100dvh] bg-cbt-surface flex flex-col">
      {/* Header */}
      <header className="bg-cbt-navy text-white shadow-md safe-pt">
        <div className="max-w-5xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-400 text-cbt-navy flex items-center justify-center shrink-0">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-extrabold leading-tight">
                Examination Result &amp; Answer Review
              </h1>
              <p className="text-[11px] sm:text-xs text-blue-100">
                {session.candidateName} · {paperMeta.shortTitle}
                {session.autoSubmitted && (
                  <span className="ml-2 px-1.5 py-0.5 rounded bg-amber-400 text-cbt-navy font-bold text-[10px]">
                    AUTO-SUBMITTED
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold transition"
            >
              <Download className="w-4 h-4" />
              CSV
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-bold transition"
            >
              <Home className="w-4 h-4" />
              Home
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-4 pb-12">
        <section className="flex items-center gap-3 rounded-2xl border border-violet-200 bg-gradient-to-r from-violet-50 via-white to-amber-50 p-3.5 shadow-sm sm:gap-4 sm:p-4">
          <img src={sonu.photo} alt="Chief Sonu" className="h-14 w-14 shrink-0 rounded-2xl object-cover ring-2 ring-violet-200 sm:h-16 sm:w-16" />
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-extrabold uppercase tracking-[.15em] text-violet-700">Family result desk · {session.candidateName}</p>
            <p className="mt-0.5 text-sm font-black text-slate-900 sm:text-base">{familyMessage}</p>
            <p className="mt-1 text-xs text-slate-600">Chief Sonu is waiting for your results! 👀</p>
          </div>
        </section>

        {/* Hero Score Summary Card */}
        <section className="bg-white border border-cbt-border rounded-2xl p-4 sm:p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {provisionalKey ? 'Estimated Marks from Supplied Key' : 'Total Marks Obtained'}
              </p>
              {keyLoading ? (
                <p className="mt-2 text-sm font-semibold text-slate-600">Loading the answer key from the uploaded paper…</p>
              ) : hasAnyKeys ? (
                <>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-4xl sm:text-5xl font-extrabold text-cbt-navy">
                      {formatMarks(summary.marksObtained)}
                    </span>
                    <span className="text-lg sm:text-xl font-bold text-slate-400">
                      / {formatMarks(summary.scorableMaxMarks)}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-semibold text-emerald-700 mt-1">
                    {scorePercent.toFixed(1)}% {provisionalKey ? 'estimate using' : 'score on'} {summary.keyAvailableCount} keyed question
                    {summary.keyAvailableCount === 1 ? '' : 's'} · Attempted {summary.answeredCount}{' '}
                    of {summary.totalQuestions}
                    {summary.keyMissingCount > 0 && ` (${summary.keyMissingCount} pending key)`}
                  </p>
                </>
              ) : (
                <>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-2xl sm:text-3xl font-extrabold text-amber-800">
                      Answer Key Not Available
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-semibold text-slate-600 mt-1">
                    Maximum Marks: <span className="font-bold text-cbt-navy">{formatMarks(summary.maxMarks)}</span> · Attempted{' '}
                    <span className="font-bold text-slate-900">{summary.answeredCount}</span> of{' '}
                    <span className="font-bold text-slate-900">{summary.totalQuestions}</span> questions
                  </p>
                </>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setKeyModalOpen(true)}
                className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-cbt-blue/40 bg-blue-50 hover:bg-blue-100 text-cbt-navy text-xs font-bold transition"
              >
                <KeyRound className="w-4 h-4" />
                {overrideCount > 0
                  ? `Edit Answer Key (${overrideCount})`
                  : 'Import Answer Key'}
              </button>
              <button
                type="button"
                onClick={onRetake}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-sm transition"
              >
                <RotateCcw className="w-4 h-4" />
                Re-attempt Exam
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-4">
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 mx-auto mb-1" />
              <p className="text-xl font-extrabold text-emerald-800">
                {hasAnyKeys ? summary.correctCount : '—'}
              </p>
              <p className="text-[11px] font-semibold text-emerald-700">{provisionalKey ? 'Matches key' : 'Correct'}</p>
            </div>
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-center">
              <XCircle className="w-4 h-4 text-red-600 mx-auto mb-1" />
              <p className="text-xl font-extrabold text-red-800">
                {hasAnyKeys ? summary.incorrectCount : '—'}
              </p>
              <p className="text-[11px] font-semibold text-red-700">{provisionalKey ? 'Differs from key' : 'Incorrect'}</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-100 border border-slate-300 text-center">
              <MinusCircle className="w-4 h-4 text-slate-600 mx-auto mb-1" />
              <p className="text-xl font-extrabold text-slate-800">{summary.unansweredCount}</p>
              <p className="text-[11px] font-semibold text-slate-600">Unanswered</p>
            </div>
            <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-center">
              <Target className="w-4 h-4 text-cbt-blue mx-auto mb-1" />
              <p className="text-xl font-extrabold text-cbt-navy">
                {hasAnyKeys && summary.scoredAttemptedCount > 0
                  ? `${summary.accuracy.toFixed(1)}%`
                  : '—'}
              </p>
              <p className="text-[11px] font-semibold text-blue-800">{provisionalKey ? 'Key match rate' : 'Accuracy'}</p>
            </div>
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-center col-span-2 sm:col-span-1">
              <Clock className="w-4 h-4 text-amber-700 mx-auto mb-1" />
              <p className="text-lg font-mono font-extrabold text-amber-900">
                {formatDurationHMS(summary.timeTakenSeconds)}
              </p>
              <p className="text-[11px] font-semibold text-amber-800">Time Taken</p>
            </div>
          </div>

          <div className="mt-4 flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 border border-amber-300 text-[11px] sm:text-xs text-amber-950 leading-relaxed">
            <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <span>
              <strong>Answer Key Status:</strong>{' '}
              {keyLoading
                ? `Loading ${paperMeta.answerKeySourceLabel ?? 'the answer key'}…`
                : hasAnyKeys
                ? `${summary.keyAvailableCount} of ${summary.totalQuestions} questions have answers loaded (${customAnswerKey?.sourceLabel ?? paperMeta.answerKeySourceLabel ?? 'Imported answer key'}). ${provisionalKey ? 'This key is nonofficial, so the score is provisional. ' : ''}${
                    summary.keyMissingCount > 0
                      ? `${summary.keyMissingCount} questions remain marked "Answer Key Not Available".`
                      : 'All questions are scored.'
                  }`
                : paperMeta.referenceKeyNote + ' If the automatic local key is unavailable, use Import Answer Key.'}
            </span>
          </div>
        </section>

        {/* Section-wise Breakdown */}
        <section className="bg-white border border-cbt-border rounded-2xl overflow-hidden shadow-sm">
          <div className="px-4 py-3 bg-slate-50 border-b border-cbt-border flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-900">Section-Wise Summary</h2>
            <span className="text-[11px] font-semibold text-slate-500">
              {hasAnyKeys ? (provisionalKey ? 'Estimate from supplied key' : 'Scored from answer key') : 'Attempt Status'}
            </span>
          </div>
          <div className="divide-y divide-slate-100">
            {summary.sections.map((sr) => {
              const hasSecKey = sr.keyAvailableCount > 0;
              const barPct = hasSecKey
                ? sr.scorableMaxMarks > 0
                  ? (sr.marksObtained / sr.scorableMaxMarks) * 100
                  : 0
                : sr.total > 0
                ? (sr.attempted / sr.total) * 100
                : 0;

              return (
                <div key={sr.section.id} className="p-3.5 sm:p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                        {sr.section.name}
                      </h3>
                      <p className="text-[11px] text-slate-500">
                        Q.{sr.section.questionRange} · Attempted {sr.attempted}/{sr.total} ·{' '}
                        {hasSecKey
                          ? `${sr.correct} ${provisionalKey ? 'Match' : 'Correct'} · ${sr.incorrect} ${provisionalKey ? 'Mismatch' : 'Incorrect'} · ${provisionalKey ? 'Match rate' : 'Accuracy'} ${sr.accuracy.toFixed(0)}%`
                          : `${sr.unanswered} Unanswered · Answer Key Not Available`}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      {hasSecKey ? (
                        <>
                          <span className="text-sm sm:text-base font-extrabold text-cbt-navy">
                            {formatMarks(sr.marksObtained)}
                          </span>
                          <span className="text-xs font-semibold text-slate-400">
                            {' '}
                            / {formatMarks(sr.scorableMaxMarks)}
                          </span>
                        </>
                      ) : (
                        <span className="text-xs font-bold text-slate-600">
                          {sr.attempted}/{sr.total} Attempted
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        hasSecKey
                          ? barPct >= 70
                            ? 'bg-emerald-500'
                            : barPct >= 45
                            ? 'bg-amber-500'
                            : 'bg-red-500'
                          : 'bg-cbt-blue'
                      }`}
                      style={{ width: `${Math.min(100, Math.max(0, barPct))}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Detailed Complete Answer Review */}
        <section className="space-y-3">
          <div className="bg-white border border-cbt-border rounded-2xl p-3.5 sm:p-4 shadow-sm space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm sm:text-base font-bold text-slate-900">
                Complete Answer Review ({filteredQuestions.length})
              </h2>
              <select
                value={sectionFilter}
                onChange={(e) => setSectionFilter(e.target.value as SectionId | 'all')}
                className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-semibold bg-white"
                aria-label="Filter by section"
              >
                <option value="all">All Sections ({questions.length})</option>
                {sections.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.shortName} ({s.questionRange})
                  </option>
                ))}
              </select>
            </div>

            {/* Required Filters: All Questions, Correct Answers, Incorrect Answers, Unattempted Questions */}
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', label: `All Questions (${summary.totalQuestions})` },
                  { id: 'correct', label: `${provisionalKey ? 'Matches Supplied Key' : 'Correct Answers'} (${hasAnyKeys ? summary.correctCount : 0})` },
                  { id: 'incorrect', label: `${provisionalKey ? 'Differs from Supplied Key' : 'Incorrect Answers'} (${hasAnyKeys ? summary.incorrectCount : 0})` },
                  { id: 'unattempted', label: `Unattempted Questions (${summary.unansweredCount})` },
                ] as { id: ReviewFilter; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setReviewFilter(tab.id)}
                  className={`px-3 py-2 rounded-full text-xs font-bold transition ${
                    reviewFilter === tab.id
                      ? 'bg-cbt-navy text-white shadow-sm'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search question number (e.g. 41) or keyword..."
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-cbt-blue"
              />
            </div>
          </div>

          {filteredQuestions.length === 0 ? (
            <div className="bg-white border border-cbt-border rounded-2xl p-8 text-center space-y-2">
              <FileQuestion className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="text-sm font-semibold text-slate-700">
                No questions match the selected filter.
              </p>
              {(reviewFilter === 'correct' || reviewFilter === 'incorrect') && !hasAnyKeys && (
                <p className="text-xs text-slate-500">
                  No answer key is loaded yet. Import an answer key to filter these answers.
                </p>
              )}
            </div>
          ) : (
            filteredQuestions.map((q) => {
              const resp = session.responses[q.id];
              const selected = resp?.selectedOption ?? null;
              const correct = getEffectiveCorrectAnswer(q, effectiveKeyMap);
              const hasKey = correct !== null;
              const isUnanswered = selected === null;
              const isCorrect = hasKey && selected === correct;
              const isIncorrect = hasKey && selected !== null && selected !== correct;
              const passage = q.passageId ? readingPassages[q.passageId] : null;
              const secName = sections.find((s) => s.id === q.sectionId)?.shortName ?? '';

              // Card left border color coding: Green = correct, Red = incorrect, Grey = unanswered
              const cardAccent = isCorrect
                ? 'border-l-4 border-l-emerald-600'
                : isIncorrect
                ? 'border-l-4 border-l-red-600'
                : isUnanswered
                ? 'border-l-4 border-l-slate-400'
                : 'border-l-4 border-l-amber-500';

              return (
                <article
                  key={q.id}
                  className={`bg-white border border-cbt-border ${cardAccent} rounded-2xl p-4 shadow-sm space-y-3`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-lg bg-slate-900 text-white text-xs font-extrabold">
                        Q.{q.id}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500">{secName}</span>
                      {resp?.markedForReview && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 text-[10px] font-bold">
                          <Bookmark className="w-3 h-3 fill-current" />
                          Marked
                        </span>
                      )}
                      {keyConfidence?.[q.id] && (
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${keyConfidence[q.id] === 'Low' ? 'bg-amber-100 text-amber-900' : keyConfidence[q.id] === 'Medium' ? 'bg-blue-100 text-blue-800' : 'bg-emerald-100 text-emerald-800'}`}>
                          Key confidence · {keyConfidence[q.id]}
                        </span>
                      )}
                    </div>

                    {/* Status Badge: Green / Red / Grey / Key Not Available */}
                    {isCorrect ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                        <CheckCircle2 className="w-3.5 h-3.5" /> {provisionalKey ? 'Matches supplied key' : `Correct (+${q.marks})`}
                      </span>
                    ) : isIncorrect ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-800">
                        <XCircle className="w-3.5 h-3.5" /> {provisionalKey ? 'Differs from supplied key' : 'Incorrect (0)'}
                      </span>
                    ) : isUnanswered ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-200 text-slate-700">
                        <MinusCircle className="w-3.5 h-3.5" /> Unanswered
                        {!hasKey ? ' · Key N/A' : ''}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900">
                        <AlertCircle className="w-3.5 h-3.5" /> Answer Key Not Available
                      </span>
                    )}
                  </div>

                  {passage && (
                    <details className="bg-amber-50 border border-amber-200 rounded-xl p-2.5 text-xs text-slate-700">
                      <summary className="font-bold text-amber-900 cursor-pointer flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5" />
                        Show Passage {passage.title}
                      </summary>
                      <p className="mt-2 font-serif leading-relaxed text-sm">{passage.text}</p>
                    </details>
                  )}

                  {/* 1. Original Question */}
                  <div className="space-y-1">
                    <p className="text-sm sm:text-base font-semibold text-slate-900 leading-relaxed">
                      <RichText text={q.text} />
                    </p>
                    <OriginalQuestion question={q} />
                    {q.subText && (
                      <p className="text-xs sm:text-sm font-medium text-slate-700 leading-relaxed">
                        <RichText text={q.subText} />
                      </p>
                    )}
                  </div>

                  {/* 2. All Four Answer Options */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, idx) => {
                      const optNum = (idx + 1) as 1 | 2 | 3 | 4;
                      const isOptCorrect = hasKey && optNum === correct;
                      const isOptSelected = optNum === selected;

                      let cls = 'border-slate-200 bg-slate-50/60 text-slate-700';
                      let badgeCls = 'bg-white border border-slate-300 text-slate-600';

                      if (isOptCorrect) {
                        cls = 'border-emerald-600 bg-emerald-50 text-emerald-950 font-semibold';
                        badgeCls = 'bg-emerald-600 text-white';
                      } else if (isOptSelected && hasKey && !isOptCorrect) {
                        cls = 'border-red-600 bg-red-50 text-red-950 font-semibold';
                        badgeCls = 'bg-red-600 text-white';
                      } else if (isOptSelected && !hasKey) {
                        cls = 'border-slate-500 bg-slate-100 text-slate-900 font-semibold';
                        badgeCls = 'bg-slate-700 text-white';
                      }

                      return (
                        <div
                          key={optNum}
                          className={`flex items-start gap-2.5 p-2.5 rounded-xl border text-xs sm:text-sm ${cls}`}
                        >
                          <span
                            className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0 ${badgeCls}`}
                          >
                            {optNum}
                          </span>
                          <div className="flex-1 min-w-0">
                            <RichText text={opt} />
                            {isOptCorrect && (
                              <span className="block text-[10px] font-bold text-emerald-700 uppercase mt-0.5">
                                {provisionalKey ? 'Answer from supplied key' : 'Correct Answer'}
                              </span>
                            )}
                            {isOptSelected && hasKey && !isOptCorrect && (
                              <span className="block text-[10px] font-bold text-red-700 uppercase mt-0.5">
                                Your Answer (Incorrect)
                              </span>
                            )}
                            {isOptSelected && !hasKey && (
                              <span className="block text-[10px] font-bold text-slate-700 uppercase mt-0.5">
                                Your Selected Answer
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* 3, 4, 5. Explicit Answer Summary Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs">
                    <div className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
                      <span className="text-slate-500 font-semibold">Candidate&apos;s Answer:</span>
                      <span className="font-bold text-slate-900">
                        {selected !== null ? `Option ${selected}` : 'Not Answered (Grey)'}
                      </span>
                    </div>
                    <div
                      className={`px-3 py-2 rounded-lg border flex items-center justify-between gap-2 ${
                        hasKey
                          ? 'bg-emerald-50 border-emerald-200'
                          : 'bg-amber-50 border-amber-200'
                      }`}
                    >
                      <span
                        className={`font-semibold ${
                          hasKey ? 'text-emerald-800' : 'text-amber-900'
                        }`}
                      >
                        {provisionalKey ? 'Supplied answer:' : 'Correct Answer:'}
                      </span>
                      <span
                        className={`font-bold ${
                          hasKey ? 'text-emerald-900' : 'text-amber-950'
                        }`}
                      >
                        {hasKey ? `Option ${correct}` : 'Answer Key Not Available'}
                      </span>
                    </div>
                  </div>

                  {/* 6. Explanation ONLY if provided in the uploaded document */}
                  {q.explanation ? (
                    <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-100 text-xs sm:text-sm text-slate-700 leading-relaxed">
                      <span className="font-bold text-cbt-navy">Explanation: </span>
                      {q.explanation}
                    </div>
                  ) : (
                    <p className="text-[11px] text-slate-500 italic px-1">
                      {provisionalKey ? 'Explanation is not included in this exam review.' : 'Detailed explanation not available in the uploaded document.'}
                    </p>
                  )}
                </article>
              );
            })
          )}
        </section>

        <div className="text-center text-[11px] text-slate-500 pt-2">
          {paperMeta.examTitle} · {paperMeta.postTitle}
        </div>
      </main>

      <AnswerKeyModal
        isOpen={keyModalOpen}
        onClose={() => setKeyModalOpen(false)}
        currentOverride={customAnswerKey}
        onApplyOverride={onApplyCustomKey}
        onResetOverride={onResetCustomKey}
      />
    </div>
  );
};
