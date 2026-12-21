import React from 'react';
import { ArrowRight, BookOpenCheck, GraduationCap, ShieldCheck, Sparkles } from 'lucide-react';
import type { CandidateProfile } from '../data/portal';

interface HomePageProps {
  candidates: CandidateProfile[];
  paperCounts: Record<string, number>;
  onOpenCandidate: (candidateId: CandidateProfile['id']) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ candidates, paperCounts, onOpenCandidate }) => {
  return (
    <div className="min-h-[100dvh] overflow-hidden bg-slate-50 text-slate-900">
      <header className="relative isolate overflow-hidden bg-[#091c4a] text-white safe-pt">
        <div className="absolute inset-0 opacity-50 [background-image:radial-gradient(circle_at_15%_10%,rgba(125,211,252,.35),transparent_30%),radial-gradient(circle_at_82%_0%,rgba(167,139,250,.35),transparent_28%)]" />
        <div className="relative mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <button type="button" className="flex items-center gap-2 text-left" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-amber-300 to-amber-500 text-[#091c4a] shadow-lg">
              <GraduationCap className="h-6 w-6" />
            </span>
            <span>
              <span className="block text-sm font-black tracking-wide">DSC EXAM ARENA</span>
              <span className="block text-[10px] font-semibold tracking-wide text-blue-100">Personal preparation portal</span>
            </span>
          </button>
          <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[11px] font-bold text-blue-50">AP DSC Practice</span>
        </div>

        <section className="relative mx-auto max-w-6xl px-4 pb-12 pt-8 sm:px-6 sm:pb-16 sm:pt-14">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-1.5 rounded-full border border-blue-200/30 bg-blue-300/10 px-3 py-1.5 text-xs font-bold text-blue-100">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" /> Your practice space, on any device
            </p>
            <h1 className="mt-5 text-3xl font-black leading-tight tracking-tight sm:text-5xl">Welcome to Your DSC Preparation Arena</h1>
            <p className="mt-4 max-w-xl text-sm leading-6 text-blue-100 sm:text-base">Choose your profile and continue your examination practice. Every paper, answer and result stays organised for its own candidate.</p>
          </div>
          <div className="mt-8 flex flex-wrap gap-3 text-xs font-semibold text-blue-50">
            <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-emerald-300" /> Private device storage</span>
            <span className="inline-flex items-center gap-1.5"><BookOpenCheck className="h-4 w-4 text-emerald-300" /> Mobile-first CBT practice</span>
          </div>
        </section>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="mb-5">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-cbt-blue">Candidate profiles</p>
          <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-900">Select your dashboard</h2>
        </div>

        <div className="grid gap-4 md:grid-cols-2 md:gap-6">
          {candidates.map((candidate) => {
            const isSyam = candidate.accent === 'blue';
            const papers = paperCounts[candidate.id] ?? 0;
            return (
              <article key={candidate.id} className={`overflow-hidden rounded-3xl border bg-white shadow-[0_16px_35px_rgba(15,23,42,.08)] ${isSyam ? 'border-blue-100' : 'border-violet-100'}`}>
                <div className={`relative overflow-hidden px-5 pb-5 pt-6 ${isSyam ? 'bg-gradient-to-br from-[#0b3a82] via-[#1453b5] to-[#3874d1]' : 'bg-gradient-to-br from-[#4c1d95] via-[#6d28d9] to-[#8b5cf6]'}`}>
                  <div className="absolute -right-8 -top-8 h-36 w-36 rounded-full bg-white/10" />
                  <div className="absolute bottom-[-44px] right-7 h-28 w-28 rounded-full border-[14px] border-white/10" />
                  <div className="relative flex items-start justify-between gap-3">
                    <div className="grid h-16 w-16 place-items-center rounded-2xl bg-white/15 text-3xl shadow-inner ring-1 ring-white/25" aria-hidden="true">{isSyam ? '🧑‍🏫' : '👩‍🏫'}</div>
                    <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold text-white ring-1 ring-white/20">{papers} paper{papers === 1 ? '' : 's'}</span>
                  </div>
                  <p className="relative mt-5 text-xs font-bold tracking-[0.14em] text-blue-100">{candidate.shortName}</p>
                  <h3 className="relative mt-1 text-2xl font-black text-white">{candidate.displayName}</h3>
                  <p className="relative mt-1 text-sm font-medium text-blue-100">{candidate.subject}</p>
                </div>
                <div className="p-5">
                  <p className="text-sm leading-6 text-slate-600">Open a dedicated dashboard for papers, saved attempts and answer reviews.</p>
                  <button type="button" onClick={() => onOpenCandidate(candidate.id)} className={`mt-5 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-extrabold text-white shadow-sm transition active:scale-[.99] ${isSyam ? 'bg-cbt-navy hover:bg-[#082d68]' : 'bg-violet-700 hover:bg-violet-800'}`}>
                    ENTER DASHBOARD <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white px-4 py-6 text-center text-xs text-slate-500">Your Practice. Your Preparation. Your Success.</footer>
    </div>
  );
};
