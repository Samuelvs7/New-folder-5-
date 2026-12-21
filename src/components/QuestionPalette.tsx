import React, { useMemo, useState } from 'react';
import { X, Send } from 'lucide-react';
import type {
  Question,
  QuestionResponse,
  QuestionStatus,
  SectionDefinition,
  SectionId,
} from '../types/exam';
import { getQuestionStatus, getStatusCounts } from '../utils/examLogic';

interface QuestionPaletteProps {
  questions: Question[];
  sections: SectionDefinition[];
  responses: Record<number, QuestionResponse>;
  currentIndex: number;
  onSelectQuestion: (index: number) => void;
  onOpenSubmit: () => void;
  /** Render mode: drawer/bottom sheet on mobile, docked panel on desktop */
  variant?: 'mobile-sheet' | 'desktop-sidebar';
  onClose?: () => void;
}

function getStatusClasses(status: QuestionStatus, isCurrent: boolean): string {
  const ring = isCurrent ? ' ring-2 ring-offset-1 ring-slate-900 scale-[1.04] z-10' : '';
  switch (status) {
    case 'answered':
      return `bg-emerald-600 text-white border-emerald-700${ring}`;
    case 'not-answered':
      return `bg-red-600 text-white border-red-700${ring}`;
    case 'marked':
      return `bg-purple-600 text-white border-purple-700${ring}`;
    case 'answered-marked':
      return `bg-blue-600 text-white border-blue-700${ring}`;
    case 'not-visited':
    default:
      return `bg-slate-200 text-slate-700 border-slate-300${ring}`;
  }
}

export const QuestionPalette: React.FC<QuestionPaletteProps> = ({
  questions,
  sections,
  responses,
  currentIndex,
  onSelectQuestion,
  onOpenSubmit,
  variant = 'desktop-sidebar',
  onClose,
}) => {
  const [sectionFilter, setSectionFilter] = useState<SectionId | 'all'>('all');

  const counts = useMemo(
    () => getStatusCounts(questions, responses),
    [questions, responses]
  );

  const visibleItems = useMemo(() => {
    return questions
      .map((q, idx) => ({ question: q, index: idx }))
      .filter((item) => sectionFilter === 'all' || item.question.sectionId === sectionFilter);
  }, [questions, sectionFilter]);

  const isMobile = variant === 'mobile-sheet';

  return (
    <div
      className={
        isMobile
          ? 'flex flex-col h-full max-h-[85dvh] bg-white rounded-t-2xl shadow-2xl overflow-hidden'
          : 'flex flex-col h-full bg-white border-l border-cbt-border overflow-hidden'
      }
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-cbt-navy text-white shrink-0">
        <div>
          <h2 className="text-sm font-bold tracking-wide uppercase">Question Palette</h2>
          <p className="text-[11px] text-blue-100">
            Answered: {counts.totalAnswered} / {counts.total}
          </p>
        </div>
        {isMobile && onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close question palette"
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 active:bg-white/30 transition"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Legend */}
      <div className="grid grid-cols-2 gap-x-2 gap-y-2 px-3 py-2.5 bg-slate-50 border-b border-cbt-border text-[11px] shrink-0">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-emerald-600 text-white font-bold flex items-center justify-center shrink-0">
            {counts.answered}
          </span>
          <span className="text-slate-700 leading-tight">Answered</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-red-600 text-white font-bold flex items-center justify-center shrink-0">
            {counts.notAnswered}
          </span>
          <span className="text-slate-700 leading-tight">Not Answered</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-slate-200 text-slate-700 border border-slate-300 font-bold flex items-center justify-center shrink-0">
            {counts.notVisited}
          </span>
          <span className="text-slate-700 leading-tight">Not Visited</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-purple-600 text-white font-bold flex items-center justify-center shrink-0">
            {counts.marked}
          </span>
          <span className="text-slate-700 leading-tight">Marked for Review</span>
        </div>
        <div className="flex items-center gap-2 col-span-2">
          <span className="w-6 h-6 rounded-md bg-blue-600 text-white font-bold flex items-center justify-center shrink-0">
            {counts.answeredMarked}
          </span>
          <span className="text-slate-700 leading-tight">
            Answered &amp; Marked for Review (counted in evaluation)
          </span>
        </div>
      </div>

      {/* Section Filter Chips */}
      <div className="px-3 py-2 border-b border-cbt-border bg-white shrink-0">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
          <button
            type="button"
            onClick={() => setSectionFilter('all')}
            className={`px-2.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
              sectionFilter === 'all'
                ? 'bg-cbt-navy text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            All ({questions.length})
          </button>
          {sections.map((sec) => {
            const count = questions.filter((q) => q.sectionId === sec.id).length;
            if (count === 0) return null;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => setSectionFilter(sec.id)}
                className={`px-2.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
                  sectionFilter === sec.id
                    ? 'bg-cbt-blue text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {sec.shortName} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Question Number Grid */}
      <div className="flex-1 overflow-y-auto p-3 exam-lock-scroll">
        <div className="grid grid-cols-5 sm:grid-cols-6 lg:grid-cols-5 gap-2">
          {visibleItems.map(({ question, index }) => {
            const status = getQuestionStatus(responses[question.id]);
            const isCurrent = index === currentIndex;
            return (
              <button
                key={question.id}
                type="button"
                onClick={() => {
                  onSelectQuestion(index);
                  if (isMobile && onClose) onClose();
                }}
                aria-label={`Question ${question.id}, status ${status}`}
                aria-current={isCurrent ? 'true' : undefined}
                className={`min-h-[42px] min-w-[42px] rounded-lg border text-sm font-bold flex items-center justify-center transition active:scale-95 ${getStatusClasses(
                  status,
                  isCurrent
                )}`}
              >
                {question.id}
              </button>
            );
          })}
        </div>
      </div>

      {/* Footer Submit */}
      <div className="p-3 bg-slate-50 border-t border-cbt-border shrink-0 safe-pb">
        <button
          type="button"
          onClick={() => {
            if (isMobile && onClose) onClose();
            onOpenSubmit();
          }}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-cbt-navy hover:bg-blue-900 active:scale-[0.99] text-white font-bold text-sm shadow-sm transition"
        >
          <Send className="w-4 h-4" />
          SUBMIT EXAMINATION
        </button>
      </div>
    </div>
  );
};
