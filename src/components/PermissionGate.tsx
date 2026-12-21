import React from 'react';
import { ArrowRight, Banknote, CheckCircle2, ShieldCheck, XCircle } from 'lucide-react';
import { FAMILY_MEMBERS } from '../data/family';

export type PermissionStage = 'request' | 'approved' | 'rejected';

interface PermissionGateProps {
  stage: PermissionStage;
  onPay: () => void;
  onPayLater: () => void;
  onContinue: () => void;
  onGoBack: () => void;
}

export const PermissionGate: React.FC<PermissionGateProps> = ({ stage, onPay, onPayLater, onContinue, onGoBack }) => {
  const sonu = FAMILY_MEMBERS.find((member) => member.id === 'sonu')!;

  return (
    <main className="flex min-h-[100dvh] items-center justify-center bg-[radial-gradient(circle_at_top,#254a8d,#091c4a_60%)] px-4 py-8 text-slate-900 safe-pt safe-pb">
      <section className="w-full max-w-lg overflow-hidden rounded-[2rem] border border-white/20 bg-white shadow-2xl" aria-live="polite">
        <div className="bg-gradient-to-r from-amber-300 via-yellow-300 to-amber-400 px-5 py-3 text-center text-[10px] font-black uppercase tracking-[.16em] text-amber-950">
          Family simulation · No real payment is collected
        </div>

        <div className="px-5 pb-6 pt-6 text-center sm:px-8 sm:pb-8">
          <div className="relative mx-auto mb-4 h-28 w-28 sm:h-32 sm:w-32">
            <img src={sonu.photo} alt="Sonu, Chief of Examination Department" className="h-full w-full rounded-full border-4 border-amber-300 object-cover shadow-lg" />
            <span className="absolute -bottom-1 -right-2 rounded-full bg-[#102c67] px-2.5 py-1 text-[9px] font-black tracking-wide text-white shadow">CHIEF SONU</span>
          </div>

          {stage === 'request' && (
            <>
              <p className="text-xs font-extrabold uppercase tracking-[.17em] text-violet-700">Examination Permission Authority</p>
              <h1 className="mt-2 text-2xl font-black leading-tight text-slate-950 sm:text-3xl">STOP! ✋</h1>
              <p className="mt-3 text-base font-extrabold text-slate-800">Hold on! This examination is NOT FREE! 😄</p>
              <p className="mt-1 text-sm font-bold text-slate-800">First give money to the Chief, and then you can continue!</p>
              <div className="mt-5 grid gap-3">
                <button type="button" onClick={onPay} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-black text-white shadow-md transition hover:bg-emerald-700 active:scale-[.99]">
                  <Banknote className="h-5 w-5" /> PAY THE CHIEF
                </button>
                <button type="button" onClick={onPayLater} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-extrabold text-slate-700 transition hover:bg-slate-100 active:scale-[.99]">
                  😎 I WILL PAY LATER
                </button>
              </div>
            </>
          )}

          {stage === 'approved' && (
            <div className="permission-celebrate">
              <div className="payment-coins" aria-hidden="true"><span>🪙</span><span>💸</span><span>🪙</span></div>
              <span className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-emerald-100 text-emerald-700"><CheckCircle2 className="h-7 w-7" /></span>
              <p className="text-xs font-extrabold uppercase tracking-[.17em] text-emerald-700">Permission approved</p>
              <h1 className="mt-2 text-2xl font-black leading-tight text-slate-950">PAYMENT RECEIVED SUCCESSFULLY! 😄</h1>
              <p className="mt-2 text-sm text-slate-700">Chief Sonu is satisfied with your payment.</p>
              <p className="mt-1 text-sm font-bold text-slate-800">Your examination permission has been approved!</p>
              <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900"><ShieldCheck className="mr-1 inline h-4 w-4" /> Purely a family joke. No money was collected.</div>
              <button type="button" onClick={onContinue} className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-cbt-navy px-4 py-3 text-sm font-black text-white shadow-md transition hover:bg-[#082d68] active:scale-[.99]">
                CONTINUE TO EXAMINATION <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}

          {stage === 'rejected' && (
            <>
              <span className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-rose-100 text-rose-700"><XCircle className="h-7 w-7" /></span>
              <p className="text-xs font-extrabold uppercase tracking-[.17em] text-rose-700">Request rejected</p>
              <h1 className="mt-2 text-2xl font-black leading-tight text-slate-950">REQUEST REJECTED! 😄</h1>
              <p className="mt-2 text-sm font-semibold text-slate-700">The Chief says: No money, No examination!</p>
              <button type="button" onClick={onGoBack} className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-slate-900 px-4 py-3 text-sm font-black text-white shadow-md transition hover:bg-slate-700 active:scale-[.99]">GO BACK</button>
            </>
          )}
        </div>
      </section>
    </main>
  );
};
