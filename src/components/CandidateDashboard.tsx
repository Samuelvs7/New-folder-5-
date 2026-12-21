import React from 'react';
import { ArrowLeft, BookOpen, CheckCircle2, ClipboardList, Clock3, ExternalLink, FileClock, LockKeyhole, Play, Trophy } from 'lucide-react';
import type { CandidateProfile, PaperDefinition } from '../data/portal';
import type { ExamSession } from '../types/exam';
import { FAMILY_MEMBERS } from '../data/family';

interface CandidateDashboardProps {
  candidate: CandidateProfile;
  papers: PaperDefinition[];
  history: ExamSession[];
  onBack: () => void;
  onOpenPaper: (paper: PaperDefinition) => void;
}

function paperAttempts(history: ExamSession[], paperId: string): number {
  return history.filter((attempt) => attempt.paperId === paperId).length;
}

export const CandidateDashboard: React.FC<CandidateDashboardProps> = ({ candidate, papers, history, onBack, onOpenPaper }) => {
  const isSyam = candidate.id === 'syam-manoj';
  const familyMember = FAMILY_MEMBERS.find((member) => member.id === (isSyam ? 'syam-manoj' : 'sumathi'))!;
  const playableCount = papers.filter((paper) => paper.availability === 'ready').length;
  return (
    <div className="min-h-[100dvh] bg-slate-50">
      <header className="bg-[#091c4a] text-white safe-pt shadow-md">
        <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6">
          <button type="button" onClick={onBack} className="mb-5 inline-flex items-center gap-1.5 text-xs font-bold text-blue-100 hover:text-white"><ArrowLeft className="h-4 w-4" /> All profiles</button>
          <div className="flex items-center gap-3">
            <img src={familyMember.photo} alt={candidate.displayName} className={`h-16 w-16 rounded-2xl border-2 border-white/70 object-cover shadow-lg sm:h-20 sm:w-20 ${isSyam ? 'object-center' : 'object-top'}`} />
            <div>
              <p className="text-xs font-bold uppercase tracking-[.16em] text-blue-200">Personal examination portal</p>
              <h1 className="mt-1 text-2xl font-black tracking-tight">Welcome, {candidate.displayName}! {isSyam ? '🎓' : '👑'}</h1>
              <p className="mt-1 text-sm text-blue-100">{candidate.subject} Preparation</p>
            </div>
          </div>
          <p className="mt-3 text-sm font-semibold text-amber-200 sm:pl-[5.25rem]">{isSyam ? 'English teacher loading... Please wait! 😄' : 'Hindi Department is ready for action!'}</p>
          <div className="mt-6 grid grid-cols-3 gap-2 sm:max-w-xl sm:gap-3">
            <div className="rounded-xl border border-white/10 bg-white/10 p-3"><p className="text-[10px] font-bold uppercase tracking-wide text-blue-100">Paper slots</p><p className="mt-1 text-xl font-black">{papers.length}</p></div>
            <div className="rounded-xl border border-white/10 bg-white/10 p-3"><p className="text-[10px] font-bold uppercase tracking-wide text-blue-100">Attempts</p><p className="mt-1 text-xl font-black">{history.length}</p></div>
            <div className="rounded-xl border border-white/10 bg-white/10 p-3"><p className="text-[10px] font-bold uppercase tracking-wide text-blue-100">Ready now</p><p className="mt-1 text-xl font-black">{playableCount}</p></div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-7 pb-12 sm:px-6">
        <div className="mb-5 flex items-end justify-between gap-3">
          <div><p className="text-xs font-extrabold uppercase tracking-[.16em] text-cbt-blue">{isSyam ? 'English' : 'Hindi'} previous-year papers</p><h2 className="mt-1 text-2xl font-black tracking-tight text-slate-900">Choose a paper</h2></div>
          <span className="hidden rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-cbt-blue sm:block">Separate sessions &amp; results</span>
        </div>

        <div className={`grid gap-4 ${papers.length > 2 ? 'lg:grid-cols-3' : 'md:grid-cols-2'}`}>
          {papers.map((paper) => {
            const isReady = paper.availability === 'ready';
            const attempts = paperAttempts(history, paper.id);
            return (
              <article key={paper.id} className={`flex flex-col overflow-hidden rounded-2xl border bg-white shadow-sm ${isReady ? 'border-blue-200 ring-1 ring-blue-100' : 'border-slate-200'}`}>
                <div className={`p-4 ${isReady ? 'bg-gradient-to-br from-blue-50 to-indigo-50' : 'bg-slate-50'}`}>
                  <div className="flex items-start justify-between gap-3">
                    <span className={`grid h-10 w-10 place-items-center rounded-xl ${isReady ? 'bg-cbt-navy text-white' : 'bg-slate-200 text-slate-600'}`}><ClipboardList className="h-5 w-5" /></span>
                    <span className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide ${isReady ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'}`}>{isReady ? 'Ready to practise' : 'Import pending'}</span>
                  </div>
                  <p className="mt-5 text-3xl font-black tracking-tight text-slate-900">{paper.year}</p>
                  <h3 className="mt-1 text-base font-extrabold text-slate-800">{paper.title}</h3>
                  <p className="mt-1 min-h-10 text-xs leading-5 text-slate-500">{paper.examinationLabel}</p>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-lg bg-slate-50 p-2"><BookOpen className="mx-auto h-3.5 w-3.5 text-slate-400" /><p className="mt-1 text-xs font-extrabold text-slate-800">{paper.questionCount ?? '—'}</p><p className="text-[9px] font-semibold text-slate-500">QUESTIONS</p></div>
                    <div className="rounded-lg bg-slate-50 p-2"><Trophy className="mx-auto h-3.5 w-3.5 text-slate-400" /><p className="mt-1 text-xs font-extrabold text-slate-800">{paper.maximumMarks ?? '—'}</p><p className="text-[9px] font-semibold text-slate-500">MARKS</p></div>
                    <div className="rounded-lg bg-slate-50 p-2"><Clock3 className="mx-auto h-3.5 w-3.5 text-slate-400" /><p className="mt-1 text-xs font-extrabold text-slate-800">{paper.durationMinutes ? `${paper.durationMinutes}m` : '—'}</p><p className="text-[9px] font-semibold text-slate-500">DURATION</p></div>
                  </div>
                  <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-xs text-slate-600"><span className="font-bold text-slate-800">{attempts}</span> completed attempt{attempts === 1 ? '' : 's'}<br /><span className="text-[11px]">{paper.sourceStatus}</span></div>
                  {isReady ? (
                    <button type="button" onClick={() => onOpenPaper(paper)} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-cbt-navy px-4 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#082d68] active:scale-[.99]"><Play className="h-4 w-4 fill-current" /> START EXAM</button>
                  ) : (
                    <div className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-100 px-4 py-3 text-sm font-extrabold text-slate-500"><LockKeyhole className="h-4 w-4" /> QUESTIONS NOT IMPORTED YET</div>
                  )}
                </div>
              </article>
            );
          })}
          {!isSyam && (
            <article className="flex flex-col overflow-hidden rounded-2xl border border-violet-200 bg-white shadow-sm">
              <div className="bg-gradient-to-br from-violet-50 to-indigo-50 p-4">
                <div className="flex items-start justify-between gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-violet-700 text-white"><ClipboardList className="h-5 w-5" /></span>
                  <span className="rounded-full bg-violet-100 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-violet-800">Google Drive</span>
                </div>
                <p className="mt-5 text-3xl font-black tracking-tight text-slate-900">2018</p>
                <h3 className="mt-1 text-base font-extrabold text-slate-800">SA Hindi Paper</h3>
              </div>
              <div className="flex flex-1 items-end p-4">
                <a href="https://drive.google.com/file/d/1jQjyc2WVugHGGUzbN9zh7rXURqGHtPnf/view?pli=1" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-violet-700 px-4 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-violet-800 active:scale-[.99]">
                  <ExternalLink className="h-4 w-4" /> OPEN PAPER LINK
                </a>
              </div>
            </article>
          )}
        </div>

        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-950"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-cbt-blue" /><p>Each paper saves its own timer, answers and results on this device.</p></div>
        {!isSyam && <div className="mt-4 flex items-start gap-3 rounded-2xl border border-violet-100 bg-violet-50 p-4 text-sm text-violet-950"><FileClock className="mt-0.5 h-5 w-5 shrink-0 text-violet-700" /><p>More previous-year papers will be added soon!</p></div>}
      </main>
    </div>
  );
};
