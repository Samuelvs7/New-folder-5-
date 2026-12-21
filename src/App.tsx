import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CANDIDATES, getCandidate, getPapersForCandidate, type CandidateId, type PaperDefinition } from './data/portal';
import { getImportedPaper, type ImportedPaperContent } from './data/paperContent';
import type { AnswerKeyOverrideStore, ExamMode, ExamSession, Question } from './types/exam';
import {
  clearActiveSession,
  clearCustomAnswerKey,
  loadActiveSession,
  loadHistoryEntries,
  saveActiveSession,
  saveCustomAnswerKey,
  saveHistoryEntry,
} from './services/storage';
import { CandidateDashboard } from './components/CandidateDashboard';
import { HomePage } from './components/HomePage';
import { InstructionsPage } from './components/InstructionsPage';
import { ExamInterface } from './components/ExamInterface';
import { ResultPage } from './components/ResultPage';
import { PermissionGate, type PermissionStage } from './components/PermissionGate';

type Screen = 'home' | 'dashboard' | 'permission' | 'instructions' | 'exam' | 'result';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function createInitialSession(
  candidateId: CandidateId,
  paper: PaperDefinition,
  questions: Question[],
  candidateName: string,
  mode: ExamMode,
  durationMinutes: number
): ExamSession {
  const now = Date.now();
  const firstQuestion = questions[0];
  return {
    id: `exam_${candidateId}_${paper.id}_${now}`,
    candidateId,
    paperId: paper.id,
    mode,
    candidateName,
    durationMinutes,
    startedAt: now,
    endTimestamp: now + durationMinutes * 60 * 1000,
    currentIndex: 0,
    responses: {
      [firstQuestion.id]: {
        selectedOption: null,
        markedForReview: false,
        visited: true,
        updatedAt: now,
      },
    },
    warned30: false,
    warned10: false,
    submitted: false,
  };
}

export const App: React.FC = () => {
  const [hydrated, setHydrated] = useState(false);
  const [screen, setScreen] = useState<Screen>('home');
  const [permissionStage, setPermissionStage] = useState<PermissionStage>('request');
  const [permissionBackTo, setPermissionBackTo] = useState<Screen>('dashboard');
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [selectedCandidateId, setSelectedCandidateId] = useState<CandidateId>('syam-manoj');
  const [selectedPaper, setSelectedPaper] = useState<PaperDefinition | null>(null);
  const [activeSession, setActiveSession] = useState<ExamSession | null>(null);
  const [resultSession, setResultSession] = useState<ExamSession | null>(null);
  const [history, setHistory] = useState<ExamSession[]>([]);
  const [customAnswerKey, setCustomAnswerKey] = useState<AnswerKeyOverrideStore | null>(null);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  const selectedCandidate = useMemo(() => getCandidate(selectedCandidateId), [selectedCandidateId]);
  const selectedPaperContent = useMemo<ImportedPaperContent | null>(
    () => (selectedPaper ? getImportedPaper(selectedPaper.id) : null),
    [selectedPaper]
  );
  const selectedPaperHistory = useMemo(
    () => history.filter((entry) => entry.candidateId === selectedCandidateId && entry.paperId === selectedPaper?.id),
    [history, selectedCandidateId, selectedPaper?.id]
  );
  const selectedCandidateHistory = useMemo(
    () => history.filter((entry) => entry.candidateId === selectedCandidateId),
    [history, selectedCandidateId]
  );
  const paperCounts = useMemo(
    () => Object.fromEntries(CANDIDATES.map((candidate) => [candidate.id, getPapersForCandidate(candidate.id).length])),
    []
  );

  useEffect(() => {
    let mounted = true;
    (async () => {
      const savedHistory = await loadHistoryEntries();
      if (!mounted) return;
      const normalizedHistory = savedHistory.map((entry) => {
        const currentName = CANDIDATES.find((candidate) => candidate.id === entry.candidateId)?.displayName;
        return currentName && entry.candidateName !== currentName
          ? { ...entry, candidateName: currentName }
          : entry;
      });
      setHistory(normalizedHistory);
      setHydrated(true);
    })();
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    const handler = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallPwa = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
  };

  const handleContinueWithPermission = () => {
    setPermissionGranted(true);
    setScreen('instructions');
  };

  const handlePermissionBack = () => {
    setPermissionStage('request');
    setPermissionGranted(false);
    setScreen(permissionBackTo);
  };

  const handleOpenCandidate = (candidateId: CandidateId) => {
    setSelectedCandidateId(candidateId);
    setSelectedPaper(null);
    setActiveSession(null);
    setResultSession(null);
    setCustomAnswerKey(null);
    setPermissionGranted(false);
    setScreen('dashboard');
  };

  const handleOpenPaper = async (paper: PaperDefinition) => {
    if (paper.availability !== 'ready' || !getImportedPaper(paper.id)) return;
    setSelectedCandidateId(paper.candidateId);
    setSelectedPaper(paper);

    const storedActive = await loadActiveSession(paper.candidateId, paper.id);
    const displayName = getCandidate(paper.candidateId).displayName;
    const savedActive = storedActive && storedActive.candidateName !== displayName
      ? { ...storedActive, candidateName: displayName }
      : storedActive;
    if (savedActive && savedActive !== storedActive) void saveActiveSession(savedActive);

    if (savedActive && !savedActive.submitted && Date.now() >= savedActive.endTimestamp) {
      const finalized: ExamSession = {
        ...savedActive,
        submitted: true,
        autoSubmitted: true,
        submittedAt: savedActive.endTimestamp,
        timeTakenSeconds: savedActive.durationMinutes * 60,
      };
      await saveHistoryEntry(finalized);
      await clearActiveSession(paper.candidateId, paper.id);
      setHistory((previous) => [finalized, ...previous.filter((item) => item.id !== finalized.id)]);
      setActiveSession(null);
      setResultSession(finalized);
      setPermissionGranted(false);
      setScreen('result');
      return;
    }

    const resumableSession = savedActive && !savedActive.submitted ? savedActive : null;
    setActiveSession(resumableSession);
    setResultSession(null);
    setCustomAnswerKey(null);
    setPermissionGranted(false);
    if (resumableSession) {
      // Reopening an active attempt should go straight to its resume controls.
      setScreen('instructions');
      return;
    }

    setPermissionStage('request');
    setPermissionBackTo('dashboard');
    setScreen('permission');
  };

  const handleStartExam = (mode: ExamMode, durationMinutes: number) => {
    if (!selectedPaper || selectedPaper.availability !== 'ready' || !selectedPaperContent) return;
    if (!permissionGranted) {
      setPermissionStage('request');
      setPermissionBackTo('instructions');
      setScreen('permission');
      return;
    }
    setPermissionGranted(false);
    const newSession = createInitialSession(
      selectedCandidateId,
      selectedPaper,
      selectedPaperContent.questions,
      selectedCandidate.displayName,
      mode,
      durationMinutes
    );
    setCustomAnswerKey(null);
    setActiveSession(newSession);
    void saveActiveSession(newSession);
    setScreen('exam');
  };

  const handleResumeExam = () => {
    if (activeSession) setScreen('exam');
  };

  const handleDiscardActiveSession = () => {
    if (activeSession) void clearActiveSession(activeSession.candidateId, activeSession.paperId);
    setActiveSession(null);
  };

  const handleUpdateSession = useCallback((updater: (previous: ExamSession) => ExamSession) => {
    setActiveSession((previous) => {
      if (!previous || previous.submitted) return previous;
      const next = updater(previous);
      void saveActiveSession(next);
      return next;
    });
  }, []);

  const handleSubmitExam = useCallback((autoSubmitted = false) => {
    setActiveSession((previous) => {
      if (!previous || previous.submitted) return previous;
      const now = Date.now();
      const maximumSeconds = previous.durationMinutes * 60;
      const elapsedSeconds = Math.min(maximumSeconds, Math.max(0, Math.floor((now - previous.startedAt) / 1000)));
      const finalized: ExamSession = {
        ...previous,
        submitted: true,
        autoSubmitted,
        submittedAt: now,
        timeTakenSeconds: autoSubmitted ? maximumSeconds : elapsedSeconds,
      };
      void saveHistoryEntry(finalized);
      void clearActiveSession(finalized.candidateId, finalized.paperId);
      setResultSession(finalized);
      setHistory((previousHistory) => [finalized, ...previousHistory.filter((item) => item.id !== finalized.id)]);
      setScreen('result');
      return null;
    });
  }, []);

  const handleApplyCustomKey = (store: AnswerKeyOverrideStore) => {
    if (!selectedPaper) return;
    setCustomAnswerKey(store);
    void saveCustomAnswerKey(store, selectedCandidateId, selectedPaper.id);
    setResultSession((previous) => (previous ? { ...previous, customAnswerKey: store.answers } : previous));
  };

  const handleResetCustomKey = () => {
    if (!selectedPaper) return;
    setCustomAnswerKey(null);
    void clearCustomAnswerKey(selectedCandidateId, selectedPaper.id);
    setResultSession((previous) => (previous ? { ...previous, customAnswerKey: undefined } : previous));
  };

  if (!hydrated) {
    return <div className="flex min-h-[100dvh] items-center justify-center bg-slate-50 text-cbt-navy"><div className="space-y-2 text-center"><div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-cbt-blue border-t-transparent" /><p className="text-sm font-bold">Opening DSC Exam Arena...</p></div></div>;
  }

  if (screen === 'permission' && selectedPaper) {
    return <PermissionGate stage={permissionStage} onPay={() => setPermissionStage('approved')} onPayLater={() => setPermissionStage('rejected')} onContinue={handleContinueWithPermission} onGoBack={handlePermissionBack} />;
  }

  if (screen === 'exam' && activeSession && selectedPaperContent) {
    return <ExamInterface questions={selectedPaperContent.questions} sections={selectedPaperContent.sections} readingPassages={selectedPaperContent.readingPassages} paperTitle={selectedPaperContent.meta.shortTitle} session={activeSession} onUpdateSession={handleUpdateSession} onSubmitExam={handleSubmitExam} />;
  }

  if (screen === 'result' && resultSession && selectedPaperContent) {
    return <ResultPage key={resultSession.id} questions={selectedPaperContent.questions} sections={selectedPaperContent.sections} readingPassages={selectedPaperContent.readingPassages} paperMeta={selectedPaperContent.meta} session={resultSession} customAnswerKey={customAnswerKey} onApplyCustomKey={handleApplyCustomKey} onResetCustomKey={handleResetCustomKey} onRetake={() => { setPermissionGranted(false); setPermissionStage('request'); setPermissionBackTo('result'); setScreen('permission'); }} onBackHome={() => { setResultSession(null); setScreen('dashboard'); }} />;
  }

  if (screen === 'instructions' && selectedPaper && selectedPaperContent) {
    return <InstructionsPage questions={selectedPaperContent.questions} sections={selectedPaperContent.sections} paperMeta={selectedPaperContent.meta} candidateName={selectedCandidate.displayName} activeSession={activeSession} history={selectedPaperHistory} onStartExam={handleStartExam} onResumeExam={handleResumeExam} onDiscardActiveSession={handleDiscardActiveSession} onOpenHistoryResult={(entry) => { setCustomAnswerKey(null); setResultSession(entry); setScreen('result'); }} onBackToDashboard={() => setScreen('dashboard')} canInstallPwa={Boolean(deferredPrompt)} onInstallPwa={handleInstallPwa} />;
  }

  if (screen === 'dashboard') {
    return <CandidateDashboard candidate={selectedCandidate} papers={getPapersForCandidate(selectedCandidateId)} history={selectedCandidateHistory} onBack={() => setScreen('home')} onOpenPaper={(paper) => { void handleOpenPaper(paper); }} />;
  }

  return <HomePage candidates={CANDIDATES} paperCounts={paperCounts} onOpenCandidate={handleOpenCandidate} />;
};

export default App;
