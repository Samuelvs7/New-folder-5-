import React from 'react';
import { ArrowRight, BookOpenCheck, GraduationCap, ShieldCheck, Star } from 'lucide-react';
import type { CandidateProfile } from '../data/portal';
import { FAMILY_MEMBERS, FAMILY_PHOTO } from '../data/family';

interface HomePageProps {
  candidates: CandidateProfile[];
  paperCounts: Record<string, number>;
  onOpenCandidate: (candidateId: CandidateProfile['id']) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ candidates, paperCounts, onOpenCandidate }) => {
  const founder = FAMILY_MEMBERS.find((member) => member.id === 'samuyelu')!;
  const sonu = FAMILY_MEMBERS.find((member) => member.id === 'sonu')!;

  return (
    <div className="min-h-[100dvh] overflow-hidden bg-slate-50 text-slate-900">
      <header className="relative isolate overflow-hidden bg-[#091c4a] text-white safe-pt">
        <div className="absolute inset-0 opacity-50 [background-image:radial-gradient(circle_at_15%_10%,rgba(125,211,252,.35),transparent_30%),radial-gradient(circle_at_82%_0%,rgba(167,139,250,.35),transparent_28%)]" />
        <div className="relative mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <a href="#top" className="flex items-center gap-2 text-left" aria-label="DSC Exam Arena home">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-amber-300 to-amber-500 text-[#091c4a] shadow-lg">
              <GraduationCap className="h-6 w-6" />
            </span>
            <span>
              <span className="block text-sm font-black tracking-wide">DSC EXAM ARENA ❤️</span>
              <span className="block text-[10px] font-semibold tracking-wide text-blue-100">Your Practice. Your Preparation. Your Success.</span>
            </span>
          </a>
          <a href="#family" className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[11px] font-bold text-blue-50 hover:bg-white/15">Meet the family</a>
        </div>

        <section id="top" className="relative mx-auto max-w-6xl px-4 pb-8 pt-6 sm:px-6 sm:pb-16 sm:pt-14">
          <div className="max-w-2xl">
            <h1 className="text-3xl font-black leading-tight tracking-tight sm:text-5xl">Welcome to Your DSC Preparation Arena</h1>
            <div className="mt-4 max-w-xl rounded-3xl border border-sky-200/25 bg-gradient-to-br from-white/10 to-blue-200/5 p-3 text-center shadow-lg md:hidden">
              <img src={sonu.photo} alt="Brother Sonu, the DSC Exam Arena invigilator" className="mx-auto h-32 w-32 rounded-3xl border-4 border-amber-300 object-cover object-center shadow-[0_0_22px_rgba(251,191,36,.28)]" />
              <p className="mt-3 text-[10px] font-black uppercase tracking-[0.18em] text-amber-200">INVIGILATOR 👨‍✈️</p>
              <p className="mt-1 text-sm font-extrabold leading-5 text-white sm:text-base">I'm your Invigilator! Call me SIR, not Sonu Sathwik! 😄</p>
              <p className="mx-auto mt-3 inline-flex max-w-full rounded-full border border-amber-200/30 bg-amber-300 px-3 py-1.5 text-[10px] font-black leading-4 text-amber-950 sm:text-xs">Strict Invigilator – No Cheating Allowed!</p>
            </div>
            <p className="mt-4 max-w-xl text-sm leading-6 text-blue-100 sm:text-base">Choose your profile and continue your examination practice. Every paper, answer and result stays organised for its own candidate.</p>
          </div>
          <div className="mt-4 flex flex-wrap gap-3 text-xs font-semibold text-blue-50 sm:mt-8">
            <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-emerald-300" /> Private device storage</span>
            <span className="inline-flex items-center gap-1.5"><BookOpenCheck className="h-4 w-4 text-emerald-300" /> Mobile-first CBT practice</span>
          </div>
        </section>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <section aria-labelledby="candidates-heading">
          <div className="mb-5">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-cbt-blue">Candidate profiles</p>
            <h2 id="candidates-heading" className="mt-1 text-2xl font-black tracking-tight text-slate-900">Select your dashboard</h2>
          </div>

          <div className="grid gap-4 md:grid-cols-2 md:gap-6">
            {candidates.map((candidate) => {
              const isSyam = candidate.accent === 'blue';
              const papers = paperCounts[candidate.id] ?? 0;
              const familyMember = FAMILY_MEMBERS.find((member) => member.id === (candidate.id === 'suma' ? 'sumathi' : candidate.id))!;
              return (
                <article key={candidate.id} className={`overflow-hidden rounded-3xl border bg-white shadow-[0_16px_35px_rgba(15,23,42,.08)] ${isSyam ? 'border-blue-100' : 'border-violet-100'}`}>
                  <div className={`relative overflow-hidden px-5 pb-5 pt-6 ${isSyam ? 'bg-gradient-to-br from-[#0b3a82] via-[#1453b5] to-[#3874d1]' : 'bg-gradient-to-br from-[#4c1d95] via-[#6d28d9] to-[#8b5cf6]'}`}>
                    <div className="absolute -right-8 -top-8 h-36 w-36 rounded-full bg-white/10" />
                    <div className="absolute bottom-[-44px] right-7 h-28 w-28 rounded-full border-[14px] border-white/10" />
                    <div className="relative flex items-center justify-between gap-3">
                      <img src={familyMember.photo} alt={`${candidate.displayName}, ${candidate.candidateRole}`} className={`h-20 w-20 rounded-2xl border-2 border-white/75 object-cover shadow-lg sm:h-24 sm:w-24 ${candidate.id === 'suma' ? 'object-top' : 'object-center'}`} />
                      <span className="rounded-full bg-white/15 px-3 py-1.5 text-[11px] font-bold text-white ring-1 ring-white/20">{papers} available papers</span>
                    </div>
                    <p className="relative mt-4 text-xs font-bold tracking-[0.14em] text-blue-100">{candidate.shortName} · {candidate.candidateRole.toUpperCase()}</p>
                    <h3 className="relative mt-1 text-2xl font-black text-white">{candidate.displayName}</h3>
                    <p className="relative mt-1 text-sm font-medium text-blue-100">{candidate.subject}</p>
                  </div>
                  <div className="p-5">
                    <p className="min-h-12 text-sm leading-6 text-slate-600">{candidate.funnyDescription}</p>
                    <button type="button" onClick={() => onOpenCandidate(candidate.id)} className={`mt-4 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-extrabold text-white shadow-sm transition active:scale-[.99] ${isSyam ? 'bg-cbt-navy hover:bg-[#082d68]' : 'bg-violet-700 hover:bg-violet-800'}`}>
                      ENTER DASHBOARD <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section id="family" className="scroll-mt-6 pt-14" aria-labelledby="family-heading">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-violet-700">Our little DSC family ❤️</p>
              <h2 id="family-heading" className="mt-1 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">MEET OUR DSC SQUAD ❤️</h2>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-900"><Star className="h-3.5 w-3.5 fill-current" /> Exam prep, family edition</span>
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
            {FAMILY_MEMBERS.map((member) => (
              <article key={member.id} className={`overflow-hidden rounded-2xl border bg-white shadow-sm ${member.id === 'sonu' ? 'order-4 border-sky-300 ring-2 ring-sky-100 shadow-md md:order-3' : member.id === 'samuyelu' ? 'order-3 md:order-4' : ''} ${member.badge ? 'border-amber-300 ring-1 ring-amber-200' : member.id === 'sonu' ? '' : 'border-slate-200'}`}>
                <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                  <img src={member.photo} alt={member.name} loading="lazy" className={`h-full w-full object-cover ${member.id === 'sumathi' ? 'object-top' : 'object-center'}`} />
                  {member.badge && <span className="absolute left-2 top-2 rounded-full bg-amber-300 px-2 py-1 text-[9px] font-black tracking-wider text-amber-950">{member.badge}</span>}
                </div>
                <div className="p-3 sm:p-4">
                  {member.id === 'sonu' ? (
                    <>
                      <p className="text-[10px] font-black tracking-wide text-sky-800 sm:text-xs">{member.title}</p>
                      <h3 className="mt-1 text-sm font-black tracking-wide text-slate-900 sm:text-base">{member.name}</h3>
                    </>
                  ) : (
                    <>
                      <h3 className="text-sm font-black tracking-wide text-slate-900 sm:text-base">{member.name}</h3>
                      <p className="mt-1 min-h-10 text-[10px] leading-4 text-slate-600 sm:text-xs sm:leading-5">{member.title}</p>
                    </>
                  )}
                  <p className="mt-2 text-[10px] font-semibold leading-4 text-violet-800 sm:text-xs">{member.caption}</p>
                  {member.secondaryCaption && <p className={`mt-2 inline-flex rounded-full px-2 py-1 text-[9px] font-bold leading-4 sm:text-[10px] ${member.id === 'sonu' ? 'border border-sky-200 bg-sky-50 text-sky-900' : 'text-slate-600'}`}>{member.secondaryCaption}</p>}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="about" className="scroll-mt-6 pt-12" aria-labelledby="founder-heading">
          <article className="overflow-hidden rounded-3xl border border-amber-200 bg-gradient-to-br from-[#101f46] via-[#142d61] to-[#25447b] text-white shadow-[0_0_24px_rgba(96,165,250,.22)] ring-1 ring-sky-200/30">
            <div className="grid gap-0 lg:grid-cols-[1.08fr_0.92fr]">
              <div className="relative h-64 overflow-hidden bg-slate-800 sm:h-80 lg:h-[28rem]">
                <img src={founder.photo} alt="Samuyelu working on the DSC Exam Arena" loading="lazy" className="absolute inset-0 h-full w-full object-cover object-[60%_center]" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#091c4a]/65 via-transparent to-transparent" />
                <span className="absolute left-4 top-4 rounded-full border border-amber-200/70 bg-amber-300 px-3 py-1.5 text-[10px] font-black tracking-wider text-amber-950 shadow-lg">FOUNDER</span>
              </div>
              <div className="relative flex flex-col justify-center p-5 sm:p-8 lg:p-10">
                <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-sky-300/10 blur-2xl" />
                <p className="relative text-[10px] font-extrabold uppercase tracking-[0.16em] text-amber-300 sm:text-xs sm:tracking-[0.18em]">THE PERSON BEHIND DSC EXAM ARENA</p>
                <h2 id="founder-heading" className="relative mt-3 text-3xl font-black tracking-tight sm:text-4xl">SAMUYELU</h2>
                <p className="relative mt-2 text-xs font-extrabold text-blue-100 sm:text-sm">FOUNDER &amp; TECHNICAL DIRECTOR 😎</p>
                <p className="relative mt-5 text-sm font-semibold leading-6 text-blue-50">{founder.caption}</p>
                <p className="relative mt-3 text-sm leading-6 text-blue-100">Builds the website, creates the exams, fixes the bugs and keeps an eye on everyone! 😎</p>
                <p className="relative mt-5 text-xs font-bold text-amber-200 sm:text-sm">Designed &amp; Developed with ❤️ by Samuyelu.</p>
              </div>
            </div>
          </article>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 py-6 text-center sm:flex-row sm:text-left">
          <img src={FAMILY_PHOTO} alt="Family at a day out" loading="lazy" className="h-56 w-auto max-w-full rounded-3xl object-contain shadow-md ring-4 ring-violet-100 sm:h-72" />
          <div className="flex-1">
            <p className="text-sm font-black text-cbt-navy">DSC EXAM ARENA ❤️</p>
            <p className="mt-1 text-xs text-slate-600">Your Practice. Your Preparation. Your Success.</p>
            <p className="mt-1 text-[11px] text-slate-500">Built with Love, Powered by Family Support. · Designed &amp; Developed by Samuyelu.</p>
          </div>
          <a href="#about" className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50">About the Founder</a>
        </div>
      </footer>
    </div>
  );
};
