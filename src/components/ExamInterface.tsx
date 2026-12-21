import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Clock,
  ChevronLeft,
  ChevronRight,
  Bookmark,
  Eraser,
  CheckCircle2,
  Grid3X3,
  Maximize2,
  Minimize2,
  Send,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  BookOpen,
  Save,
  Eye,
  X,
} from 'lucide-react';
import type {
  ExamSession,
  Question,
  QuestionResponse,
  ReadingPassage,
  SectionDefinition,
} from '../types/exam';
import {
  formatDurationHMS,
  getQuestionStatus,
  getStatusCounts,
} from '../utils/examLogic';
import { OriginalQuestion, RichText } from './RichText';
import { QuestionPalette } from './QuestionPalette';
import { FAMILY_MEMBERS } from '../data/family';

const INVIGILATOR_MESSAGES = [
  "Don't even think about cheating! I'm watching you! 😄",
  'Eyes on your question paper, not somewhere else! 👀',
  'Wrong answers are acceptable, but cheating is NOT! 😄',
  'Candidate! Why are you looking around? Focus on your exam!',
  "I'm watching every move. Give your best!",
  "Remember, I'm the Invigilator. Call me SIR! 😄",
  "Don't make me come to your examination desk!",
  'Your answer sheet is between you and your knowledge. Not Google! 😄',
];

interface ExamInterfaceProps {
  paperTitle: string;
  questions: Question[];
  sections: SectionDefinition[];
  readingPassages: Record<string, ReadingPassage>;
  session: ExamSession;
  onUpdateSession: (updater: (prev: ExamSession) => ExamSession) => void;
  onSubmitExam: (autoSubmitted?: boolean) => void;
}

export const ExamInterface: React.FC<ExamInterfaceProps> = ({
  paperTitle,
  questions,
  sections,
  readingPassages,
  session,
  onUpdateSession,
  onSubmitExam,
}) => {
  const [remainingSeconds, setRemainingSeconds] = useState<number>(() =>
    Math.max(0, Math.floor((session.endTimestamp - Date.now()) / 1000))
  );
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [exitGuardOpen, setExitGuardOpen] = useState(false);
  const [warningModal, setWarningModal] = useState<{ title: string; message: string } | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [passageExpanded, setPassageExpanded] = useState(true);
  const [saveTick, setSaveTick] = useState(0);
  const [invigilatorOpen, setInvigilatorOpen] = useState(false);
  const [invigilatorMessage, setInvigilatorMessage] = useState(INVIGILATOR_MESSAGES[0]);

  const mainScrollRef = useRef<HTMLDivElement>(null);
  const autoSubmittedRef = useRef(false);

  const currentQuestion = questions[session.currentIndex];
  const currentResponse: QuestionResponse = session.responses[currentQuestion.id] ?? {
    selectedOption: null,
    markedForReview: false,
    visited: true,
    updatedAt: Date.now(),
  };

  const statusCounts = useMemo(
    () => getStatusCounts(questions, session.responses),
    [questions, session.responses]
  );

  const currentPassage = currentQuestion.passageId
    ? readingPassages[currentQuestion.passageId]
    : null;

  const currentSection = useMemo(
    () => sections.find((s) => s.id === currentQuestion.sectionId) ?? sections[0],
    [sections, currentQuestion.sectionId]
  );

  // Scroll question area to top when switching questions
  useEffect(() => {
    mainScrollRef.current?.scrollTo({ top: 0, behavior: 'auto' });
    setPassageExpanded(true);
  }, [session.currentIndex]);

  // Countdown timer driven by wall-clock endTimestamp (survives refresh & tab closure!)
  useEffect(() => {
    const tick = () => {
      const rem = Math.max(0, Math.floor((session.endTimestamp - Date.now()) / 1000));
      setRemainingSeconds(rem);

      if (rem <= 1800 && rem > 600 && !session.warned30) {
        onUpdateSession((prev) => ({ ...prev, warned30: true }));
        setWarningModal({
          title: '30 Minutes Remaining',
          message:
            'You have 30 minutes left. Please review your remaining questions.',
        });
      } else if (rem <= 600 && rem > 0 && !session.warned10) {
        onUpdateSession((prev) => ({ ...prev, warned10: true }));
        setWarningModal({
          title: '10 Minutes Remaining!',
          message:
            'Only 10 minutes remain. Your answers are auto-saved, and the examination will automatically submit when the timer reaches 00:00:00.',
        });
      }

      if (rem === 0 && !autoSubmittedRef.current) {
        autoSubmittedRef.current = true;
        onSubmitExam(true);
      }
    };

    tick();
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, [session.endTimestamp, session.warned30, session.warned10, onUpdateSession, onSubmitExam]);

  // Prevent accidental refresh / closing tab during exam
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = 'Your exam is in progress. Your answers are saved, but are you sure you want to leave?';
      return e.returnValue;
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  // Prevent accidental Android hardware back button navigation
  useEffect(() => {
    window.history.pushState({ cbtExamActive: true }, '');
    const handlePopState = () => {
      window.history.pushState({ cbtExamActive: true }, '');
      setExitGuardOpen(true);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Fullscreen listener
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen?.();
      } else {
        await document.exitFullscreen?.();
      }
    } catch {
      // Gracefully ignored if browser restricts fullscreen
    }
  };

  const navigateToIndex = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(questions.length - 1, nextIdx));
    const targetQ = questions[clamped];
    onUpdateSession((prev) => {
      const existing = prev.responses[targetQ.id];
      return {
        ...prev,
        currentIndex: clamped,
        responses: {
          ...prev.responses,
          [targetQ.id]: {
            selectedOption: existing?.selectedOption ?? null,
            markedForReview: existing?.markedForReview ?? false,
            visited: true,
            updatedAt: Date.now(),
          },
        },
      };
    });
  };

  const selectOption = (opt: 1 | 2 | 3 | 4) => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(10);
      } catch {
        // ignore
      }
    }
    setSaveTick((t) => t + 1);
    onUpdateSession((prev) => {
      const qId = currentQuestion.id;
      const existing = prev.responses[qId];
      return {
        ...prev,
        responses: {
          ...prev.responses,
          [qId]: {
            selectedOption: opt,
            markedForReview: existing?.markedForReview ?? false,
            visited: true,
            updatedAt: Date.now(),
          },
        },
      };
    });
  };

  const handleClearResponse = () => {
    setSaveTick((t) => t + 1);
    onUpdateSession((prev) => {
      const qId = currentQuestion.id;
      const existing = prev.responses[qId];
      return {
        ...prev,
        responses: {
          ...prev.responses,
          [qId]: {
            selectedOption: null,
            markedForReview: existing?.markedForReview ?? false,
            visited: true,
            updatedAt: Date.now(),
          },
        },
      };
    });
  };

  const handleToggleMarkForReview = () => {
    setSaveTick((t) => t + 1);
    onUpdateSession((prev) => {
      const qId = currentQuestion.id;
      const existing = prev.responses[qId];
      return {
        ...prev,
        responses: {
          ...prev.responses,
          [qId]: {
            selectedOption: existing?.selectedOption ?? null,
            markedForReview: !(existing?.markedForReview ?? false),
            visited: true,
            updatedAt: Date.now(),
          },
        },
      };
    });
  };

  const handleSaveAndNext = () => {
    setSaveTick((t) => t + 1);
    if (session.currentIndex < questions.length - 1) {
      navigateToIndex(session.currentIndex + 1);
    } else {
      setSubmitModalOpen(true);
    }
  };

  const timerClass =
    remainingSeconds <= 600
      ? 'bg-red-600 text-white border-red-400 timer-critical'
      : remainingSeconds <= 1800
      ? 'bg-amber-400 text-slate-950 border-amber-300'
      : 'bg-white text-cbt-navy border-blue-200';

  const currentStatus = getQuestionStatus(currentResponse);
  const sonu = FAMILY_MEMBERS.find((member) => member.id === 'sonu')!;

  const toggleInvigilator = () => {
    if (!invigilatorOpen) {
      const nextMessages = INVIGILATOR_MESSAGES.filter((message) => message !== invigilatorMessage);
      setInvigilatorMessage(nextMessages[Math.floor(Math.random() * nextMessages.length)]);
    }
    setInvigilatorOpen((open) => !open);
  };

  return (
    <div className="h-[100dvh] flex flex-col bg-cbt-surface overflow-hidden">
      {/* Persistent Top CBT Header */}
      <header className="bg-cbt-navy text-white shrink-0 shadow-md safe-pt z-20">
        <div className="px-3 sm:px-4 py-2 landscape-compact-header flex items-center justify-between gap-2">
          {/* Left: Exam & Candidate */}
          <div className="min-w-0 flex-1">
            <h1 className="text-xs sm:text-sm font-extrabold leading-tight truncate">
              {paperTitle}
            </h1>
            <p className="text-[10px] sm:text-xs text-blue-100 truncate">
              {session.candidateName} · Q.{currentQuestion.id}/{questions.length} ·{' '}
              <span className="text-emerald-300 font-bold">
                {statusCounts.totalAnswered} Answered
              </span>
            </p>
          </div>

          {/* Center/Right: Always-Visible Timer */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border font-mono text-xs sm:text-sm font-extrabold shadow-sm ${timerClass}`}
              aria-live="polite"
              aria-label={`Time remaining ${formatDurationHMS(remainingSeconds)}`}
            >
              <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>{formatDurationHMS(remainingSeconds)}</span>
            </div>

            <button
              type="button"
              onClick={toggleFullscreen}
              title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
              aria-label={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
              className="flex p-2 rounded-lg bg-white/10 hover:bg-white/20 active:bg-white/30 transition"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={toggleInvigilator}
              title={invigilatorOpen ? 'Close invigilator message' : 'Open invigilator message'}
              aria-label={invigilatorOpen ? 'Close invigilator message' : 'Open invigilator message'}
              aria-expanded={invigilatorOpen}
              className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white/10 transition hover:bg-white/20 active:bg-white/30"
            >
              <Eye className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open question palette"
              className="lg:hidden flex items-center gap-1 px-2.5 py-2 rounded-lg bg-white/15 hover:bg-white/25 active:bg-white/35 text-xs font-bold transition"
            >
              <Grid3X3 className="w-4 h-4" />
              <span className="hidden sm:inline">Palette</span>
            </button>

            <button
              type="button"
              onClick={() => setSubmitModalOpen(true)}
              className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-extrabold transition shadow-sm"
            >
              <Send className="w-3.5 h-3.5" />
              SUBMIT
            </button>
          </div>
        </div>

        {/* Section Tabs Strip */}
        <div className="bg-[#0e459a] border-t border-white/10 px-2 py-1.5 overflow-x-auto flex items-center gap-1.5">
          {sections.map((sec) => {
            const firstIdx = questions.findIndex((q) => q.sectionId === sec.id);
            if (firstIdx === -1) return null;
            const secQs = questions.filter((q) => q.sectionId === sec.id);
            const secAnswered = secQs.filter(
              (q) => session.responses[q.id]?.selectedOption !== null && session.responses[q.id]?.selectedOption !== undefined
            ).length;
            const isActive = currentQuestion.sectionId === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => navigateToIndex(firstIdx)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-bold whitespace-nowrap transition flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-white text-cbt-navy shadow-sm'
                    : 'bg-white/10 text-blue-50 hover:bg-white/20'
                }`}
              >
                <span>{sec.shortName}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-white/15 text-blue-100'
                  }`}
                >
                  {secAnswered}/{secQs.length}
                </span>
              </button>
            );
          })}
        </div>
        {invigilatorOpen && (
          <div className="border-t border-white/10 bg-[#0a3475] px-3 py-2">
            <div className="mx-auto flex max-w-5xl items-center gap-2 rounded-xl border border-sky-200/20 bg-white/10 px-2 py-1.5">
              <img src={sonu.photo} alt="Sonu, your invigilator" className="h-9 w-9 shrink-0 rounded-full border border-white/60 object-cover object-center" />
              <div className="min-w-0 flex-1">
                <p className="text-[9px] font-black tracking-[0.12em] text-amber-200">YOUR INVIGILATOR 👀</p>
                <p className="text-[10px] leading-4 text-white sm:text-xs">{invigilatorMessage}</p>
              </div>
              <button type="button" onClick={() => setInvigilatorOpen(false)} aria-label="Close invigilator panel" className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-white/10 hover:bg-white/20">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Split Workspace (Mobile: Full width | Desktop: Question + Fixed Palette) */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Scrollable Question Column */}
        <div
          ref={mainScrollRef}
          className="flex-1 overflow-y-auto exam-lock-scroll px-3 sm:px-6 py-3 sm:py-5"
        >
          <div className="max-w-3xl mx-auto space-y-3 sm:space-y-4 pb-4">
            {/* Question Metadata Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
              <div className="flex items-center gap-2 min-w-0">
                <span className="px-2.5 py-1 rounded-lg bg-cbt-navy text-white text-xs sm:text-sm font-extrabold shrink-0">
                  Question {currentQuestion.id}
                </span>
                <span className="text-[11px] sm:text-xs font-semibold text-slate-600 truncate">
                  {currentSection.name}
                </span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold">
                  +{currentQuestion.marks} Mark
                </span>
                <span
                  key={saveTick}
                  className="hidden sm:inline-flex items-center gap-1 text-[11px] font-medium text-slate-500"
                >
                  <Save className="w-3.5 h-3.5 text-emerald-600" />
                  Saved
                </span>
              </div>
            </div>

            {/* Active Status Pill */}
            {(currentStatus === 'marked' || currentStatus === 'answered-marked') && (
              <div
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                  currentStatus === 'answered-marked'
                    ? 'bg-blue-100 text-blue-800'
                    : 'bg-purple-100 text-purple-800'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5 fill-current" />
                {currentStatus === 'answered-marked'
                  ? 'Answered & Marked for Review'
                  : 'Marked for Review'}
              </div>
            )}

            {/* Collapsible Reading Passage Card (for Q115–117 & Q118–120) */}
            {currentPassage && (
              <div className="bg-amber-50/90 border border-amber-300 rounded-xl overflow-hidden shadow-sm">
                <button
                  type="button"
                  onClick={() => setPassageExpanded((v) => !v)}
                  className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left bg-amber-100/80"
                >
                  <span className="flex items-center gap-2 text-xs font-bold text-amber-950">
                    <BookOpen className="w-4 h-4 text-amber-700 shrink-0" />
                    {currentPassage.title}
                  </span>
                  {passageExpanded ? (
                    <ChevronUp className="w-4 h-4 text-amber-800 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-amber-800 shrink-0" />
                  )}
                </button>
                {passageExpanded && (
                  <p className="px-3.5 py-3 text-sm sm:text-[15px] leading-relaxed text-slate-800 font-serif">
                    {currentPassage.text}
                  </p>
                )}
              </div>
            )}

            {/* Question Card */}
            <div className="bg-white border border-cbt-border rounded-2xl p-4 sm:p-6 shadow-sm space-y-4">
              <div className="space-y-2">
                <p className="text-[16px] sm:text-lg font-semibold text-slate-900 leading-relaxed">
                  <RichText text={currentQuestion.text} />
                </p>
                <OriginalQuestion key={currentQuestion.id} question={currentQuestion} />
                {currentQuestion.subText && (
                  <p className="text-[15px] sm:text-base font-medium text-slate-700 leading-relaxed">
                    <RichText text={currentQuestion.subText} />
                  </p>
                )}
              </div>

              {/* 4 Touch-Friendly Answer Options */}
              <div className="space-y-2.5 pt-1" role="radiogroup" aria-label={`Options for Question ${currentQuestion.id}`}>
                {currentQuestion.options.map((optText, idx) => {
                  const optNum = (idx + 1) as 1 | 2 | 3 | 4;
                  const isSelected = currentResponse.selectedOption === optNum;
                  return (
                    <button
                      key={optNum}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => selectOption(optNum)}
                      className={`w-full min-h-[54px] text-left flex items-center gap-3 p-3 sm:p-3.5 rounded-xl border-2 transition active:scale-[0.99] ${
                        isSelected
                          ? 'border-cbt-blue bg-blue-50 shadow-sm'
                          : 'border-slate-200 bg-white hover:border-blue-300 hover:bg-slate-50'
                      }`}
                    >
                      <span
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-extrabold border-2 shrink-0 transition ${
                          isSelected
                            ? 'bg-cbt-blue border-cbt-blue text-white'
                            : 'bg-slate-50 border-slate-300 text-slate-700'
                        }`}
                      >
                        {optNum}
                      </span>
                      <span
                        className={`text-[15px] sm:text-base leading-snug flex-1 break-words ${
                          isSelected ? 'font-bold text-cbt-navy' : 'font-medium text-slate-800'
                        }`}
                      >
                        <RichText text={optText} />
                      </span>
                      {isSelected && (
                        <CheckCircle2 className="w-5 h-5 text-cbt-blue shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Desktop Fixed Right Question Palette */}
        <aside className="hidden lg:block w-[320px] xl:w-[340px] shrink-0 h-full">
          <QuestionPalette
            questions={questions}
            sections={sections}
            responses={session.responses}
            currentIndex={session.currentIndex}
            onSelectQuestion={navigateToIndex}
            onOpenSubmit={() => setSubmitModalOpen(true)}
            variant="desktop-sidebar"
          />
        </aside>
      </div>

      {/* Persistent Sticky Bottom Action Bar (Android Thumb-Zone First!) */}
      <footer className="bg-white border-t border-slate-300 shadow-[0_-4px_16px_rgba(15,23,42,0.08)] shrink-0 z-20 safe-pb">
        {/* Mobile Layout */}
        <div className="md:hidden px-2.5 pt-2 landscape-compact-footer space-y-2">
          <div className="grid grid-cols-4 gap-1.5">
            <button
              type="button"
              onClick={() => navigateToIndex(session.currentIndex - 1)}
              disabled={session.currentIndex === 0}
              className="flex items-center justify-center gap-1 min-h-[42px] px-1.5 rounded-lg border border-slate-300 bg-slate-50 text-slate-800 disabled:opacity-40 text-[11px] font-bold active:bg-slate-200"
            >
              <ChevronLeft className="w-4 h-4 shrink-0" />
              Prev
            </button>
            <button
              type="button"
              onClick={handleClearResponse}
              disabled={currentResponse.selectedOption === null}
              className="flex items-center justify-center gap-1 min-h-[42px] px-1.5 rounded-lg border border-slate-300 bg-slate-50 text-slate-800 disabled:opacity-40 text-[11px] font-bold active:bg-slate-200"
            >
              <Eraser className="w-3.5 h-3.5 shrink-0" />
              Clear
            </button>
            <button
              type="button"
              onClick={handleToggleMarkForReview}
              className={`flex items-center justify-center gap-1 min-h-[42px] px-1.5 rounded-lg border text-[11px] font-bold transition ${
                currentResponse.markedForReview
                  ? 'border-purple-700 bg-purple-600 text-white'
                  : 'border-purple-300 bg-purple-50 text-purple-800 active:bg-purple-100'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5 shrink-0" />
              Review
            </button>
            <button
              type="button"
              onClick={() => navigateToIndex(session.currentIndex + 1)}
              disabled={session.currentIndex === questions.length - 1}
              className="flex items-center justify-center gap-1 min-h-[42px] px-1.5 rounded-lg border border-slate-300 bg-slate-50 text-slate-800 disabled:opacity-40 text-[11px] font-bold active:bg-slate-200"
            >
              Next
              <ChevronRight className="w-4 h-4 shrink-0" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="flex items-center justify-center gap-1.5 min-h-[46px] px-3 rounded-xl bg-cbt-navy text-white text-xs font-bold shrink-0 active:bg-blue-900"
            >
              <Grid3X3 className="w-4 h-4" />
              <span>{currentQuestion.id}</span>
            </button>
            <button
              type="button"
              onClick={handleSaveAndNext}
              className="flex-1 flex items-center justify-center gap-1.5 min-h-[46px] px-4 rounded-xl bg-emerald-600 active:bg-emerald-700 text-white font-extrabold text-sm tracking-wide shadow-sm transition"
            >
              <span>
                {session.currentIndex === questions.length - 1 ? 'SAVE & REVIEW SUBMIT' : 'SAVE & NEXT'}
              </span>
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tablet & Desktop Layout */}
        <div className="hidden md:flex items-center justify-between gap-2 px-4 py-3 max-w-full">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleMarkForReview}
              className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl border text-xs font-bold transition ${
                currentResponse.markedForReview
                  ? 'border-purple-700 bg-purple-600 text-white'
                  : 'border-purple-300 bg-purple-50 text-purple-800 hover:bg-purple-100'
              }`}
            >
              <Bookmark className="w-4 h-4" />
              {currentResponse.markedForReview ? 'UNMARK REVIEW' : 'MARK FOR REVIEW'}
            </button>
            <button
              type="button"
              onClick={handleClearResponse}
              disabled={currentResponse.selectedOption === null}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 text-xs font-bold transition"
            >
              <Eraser className="w-4 h-4" />
              CLEAR RESPONSE
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigateToIndex(session.currentIndex - 1)}
              disabled={session.currentIndex === 0}
              className="flex items-center gap-1 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 disabled:opacity-40 text-xs font-bold transition"
            >
              <ChevronLeft className="w-4 h-4" />
              PREVIOUS
            </button>
            <button
              type="button"
              onClick={() => navigateToIndex(session.currentIndex + 1)}
              disabled={session.currentIndex === questions.length - 1}
              className="flex items-center gap-1 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 disabled:opacity-40 text-xs font-bold transition"
            >
              NEXT
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleSaveAndNext}
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold tracking-wide shadow-sm transition"
            >
              {session.currentIndex === questions.length - 1 ? 'SAVE & FINISH' : 'SAVE & NEXT'}
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom-Sheet Question Palette */}
      {paletteOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden bg-slate-900/55 backdrop-blur-[1px] flex flex-col justify-end"
          onClick={() => setPaletteOpen(false)}
        >
          <div
            className="w-full max-h-[86dvh]"
            onClick={(e) => e.stopPropagation()}
          >
            <QuestionPalette
              questions={questions}
              sections={sections}
              responses={session.responses}
              currentIndex={session.currentIndex}
              onSelectQuestion={navigateToIndex}
              onOpenSubmit={() => setSubmitModalOpen(true)}
              variant="mobile-sheet"
              onClose={() => setPaletteOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Time Warning Modal (30 min / 10 min) */}
      {warningModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4"
          role="alertdialog"
          aria-modal="true"
        >
          <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden">
            <div className="bg-amber-500 text-slate-950 px-4 py-3 flex items-center gap-2 font-extrabold text-sm">
              <AlertTriangle className="w-5 h-5" />
              {warningModal.title}
            </div>
            <div className="p-4 text-sm text-slate-700 leading-relaxed">
              {warningModal.message}
            </div>
            <div className="px-4 pb-4 flex justify-end">
              <button
                type="button"
                onClick={() => setWarningModal(null)}
                className="px-5 py-2.5 rounded-xl bg-cbt-navy text-white font-bold text-sm"
              >
                Continue Exam
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Accidental Back Button Guard */}
      {exitGuardOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden p-5 space-y-3">
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              Examination in Progress
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Back navigation is disabled during the examination to prevent accidental exit. All your
              answers are automatically saved.
            </p>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setExitGuardOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-cbt-navy text-white text-sm font-bold"
              >
                Stay in Exam
              </button>
              <button
                type="button"
                onClick={() => {
                  setExitGuardOpen(false);
                  setSubmitModalOpen(true);
                }}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold"
              >
                Submit Exam
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Submit Confirmation Modal */}
      {submitModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="submit-modal-title"
        >
          <div className="bg-white w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden safe-pb">
            <div className="bg-cbt-navy text-white px-4 py-3.5">
              <h3 id="submit-modal-title" className="text-base font-extrabold">
                Examination Summary &amp; Submission
              </h3>
              <p className="text-xs text-blue-100 mt-0.5">
                Time Remaining: <span className="font-mono font-bold">{formatDurationHMS(remainingSeconds)}</span>
              </p>
            </div>

            <div className="p-4 space-y-4">
              <div className="grid grid-cols-2 gap-2.5 text-sm">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex justify-between items-center">
                  <span className="text-slate-600 font-medium text-xs">Total Questions</span>
                  <span className="font-extrabold text-slate-900">{statusCounts.total}</span>
                </div>
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex justify-between items-center">
                  <span className="text-emerald-800 font-medium text-xs">Answered</span>
                  <span className="font-extrabold text-emerald-700">{statusCounts.totalAnswered}</span>
                </div>
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 flex justify-between items-center">
                  <span className="text-red-800 font-medium text-xs">Unanswered</span>
                  <span className="font-extrabold text-red-700">{statusCounts.totalUnanswered}</span>
                </div>
                <div className="p-3 rounded-xl bg-purple-50 border border-purple-200 flex justify-between items-center">
                  <span className="text-purple-800 font-medium text-xs">Marked for Review</span>
                  <span className="font-extrabold text-purple-700">{statusCounts.totalMarked}</span>
                </div>
              </div>

              <p className="text-center text-sm sm:text-base font-bold text-slate-900 py-1">
                Are you sure you want to submit your examination?
              </p>
              <p className="text-center text-xs text-slate-500">
                Once confirmed, all answers will be locked and your result will be displayed.
              </p>

              <div className="flex items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setSubmitModalOpen(false)}
                  className="flex-1 py-3 rounded-xl border border-slate-300 bg-white text-slate-800 font-bold text-sm hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitModalOpen(false);
                    onSubmitExam(false);
                  }}
                  className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm shadow-sm"
                >
                  Yes, Submit
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
