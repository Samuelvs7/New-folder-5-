import type {
  ExamResultSummary,
  ExamSession,
  Question,
  QuestionResponse,
  QuestionStatus,
  SectionDefinition,
  SectionResultSummary,
} from '../types/exam';

export function getQuestionStatus(response?: QuestionResponse): QuestionStatus {
  if (!response || !response.visited) return 'not-visited';
  const hasAnswer = response.selectedOption !== null;
  if (hasAnswer && response.markedForReview) return 'answered-marked';
  if (response.markedForReview) return 'marked';
  if (hasAnswer) return 'answered';
  return 'not-answered';
}

export function getStatusCounts(
  questions: Question[],
  responses: Record<number, QuestionResponse>
) {
  let notVisited = 0;
  let notAnswered = 0;
  let answered = 0;
  let marked = 0;
  let answeredMarked = 0;

  for (const q of questions) {
    const status = getQuestionStatus(responses[q.id]);
    if (status === 'not-visited') notVisited++;
    else if (status === 'not-answered') notAnswered++;
    else if (status === 'answered') answered++;
    else if (status === 'marked') marked++;
    else if (status === 'answered-marked') answeredMarked++;
  }

  return {
    total: questions.length,
    notVisited,
    notAnswered,
    answered,
    marked,
    answeredMarked,
    totalAnswered: answered + answeredMarked,
    totalUnanswered: notVisited + notAnswered + marked,
    totalMarked: marked + answeredMarked,
  };
}

/**
 * Returns the verified correct option (1..4) from either a user-imported official key
 * or the uploaded document itself. Returns null when no answer key is available.
 * Never fabricates or guesses an answer.
 */
export function getEffectiveCorrectAnswer(
  question: Question,
  customKey?: Record<number, 1 | 2 | 3 | 4>
): 1 | 2 | 3 | 4 | null {
  if (customKey && customKey[question.id]) {
    return customKey[question.id];
  }
  return question.officialAnswer ?? null;
}

export function computeExamResults(
  questions: Question[],
  sections: SectionDefinition[],
  session: ExamSession,
  customKey?: Record<number, 1 | 2 | 3 | 4>
): ExamResultSummary {
  const effectiveKey = customKey ?? session.customAnswerKey;
  let answeredCount = 0;
  let unansweredCount = 0;
  let markedCount = 0;
  let scoredAttemptedCount = 0;
  let keyAvailableCount = 0;
  let keyMissingCount = 0;
  let correctCount = 0;
  let incorrectCount = 0;
  let marksObtained = 0;
  let maxMarks = 0;
  let scorableMaxMarks = 0;

  const sectionBuckets = new Map<string, SectionResultSummary>();
  for (const sec of sections) {
    sectionBuckets.set(sec.id, {
      section: sec,
      total: 0,
      attempted: 0,
      scoredAttempted: 0,
      correct: 0,
      incorrect: 0,
      unanswered: 0,
      keyAvailableCount: 0,
      keyMissingCount: 0,
      marksObtained: 0,
      maxMarks: 0,
      scorableMaxMarks: 0,
      accuracy: 0,
    });
  }

  for (const q of questions) {
    const resp = session.responses[q.id];
    const bucket = sectionBuckets.get(q.sectionId);
    const qMarks = q.marks;
    const correctOpt = getEffectiveCorrectAnswer(q, effectiveKey);
    const hasKey = correctOpt !== null;

    maxMarks += qMarks;
    if (hasKey) {
      keyAvailableCount += 1;
      scorableMaxMarks += qMarks;
    } else {
      keyMissingCount += 1;
    }

    if (bucket) {
      bucket.total += 1;
      bucket.maxMarks += qMarks;
      if (hasKey) {
        bucket.keyAvailableCount += 1;
        bucket.scorableMaxMarks += qMarks;
      } else {
        bucket.keyMissingCount += 1;
      }
    }

    if (resp?.markedForReview) {
      markedCount += 1;
    }

    if (!resp || resp.selectedOption === null) {
      unansweredCount += 1;
      if (bucket) bucket.unanswered += 1;
      continue;
    }

    answeredCount += 1;
    if (bucket) bucket.attempted += 1;

    if (!hasKey) {
      // Cannot mark correct or incorrect without an official answer key
      continue;
    }

    scoredAttemptedCount += 1;
    if (bucket) bucket.scoredAttempted += 1;

    if (resp.selectedOption === correctOpt) {
      correctCount += 1;
      marksObtained += qMarks;
      if (bucket) {
        bucket.correct += 1;
        bucket.marksObtained += qMarks;
      }
    } else {
      incorrectCount += 1;
      if (bucket) bucket.incorrect += 1;
    }
  }

  const sectionResults: SectionResultSummary[] = [];
  for (const sec of sections) {
    const bucket = sectionBuckets.get(sec.id);
    if (bucket && bucket.total > 0) {
      bucket.accuracy =
        bucket.scoredAttempted > 0 ? (bucket.correct / bucket.scoredAttempted) * 100 : 0;
      bucket.marksObtained = roundMarks(bucket.marksObtained);
      bucket.maxMarks = roundMarks(bucket.maxMarks);
      bucket.scorableMaxMarks = roundMarks(bucket.scorableMaxMarks);
      sectionResults.push(bucket);
    }
  }

  const accuracy =
    scoredAttemptedCount > 0 ? (correctCount / scoredAttemptedCount) * 100 : 0;
  const attemptRate = questions.length > 0 ? (answeredCount / questions.length) * 100 : 0;

  return {
    totalQuestions: questions.length,
    answeredCount,
    unansweredCount,
    markedCount,
    scoredAttemptedCount,
    keyAvailableCount,
    keyMissingCount,
    correctCount,
    incorrectCount,
    marksObtained: roundMarks(marksObtained),
    maxMarks: roundMarks(maxMarks),
    scorableMaxMarks: roundMarks(scorableMaxMarks),
    accuracy,
    attemptRate,
    timeTakenSeconds: session.timeTakenSeconds ?? 0,
    sections: sectionResults,
  };
}

export function roundMarks(value: number): number {
  return Math.round(value * 100) / 100;
}

export function formatMarks(value: number): string {
  const rounded = roundMarks(value);
  return Number.isInteger(rounded) ? `${rounded}.0` : `${rounded}`;
}

export function formatDurationHMS(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  return [hours, minutes, seconds].map((n) => String(n).padStart(2, '0')).join(':');
}

export function parseAnswerKeyText(raw: string): Record<number, 1 | 2 | 3 | 4> {
  const trimmed = raw.trim();
  if (!trimmed) return {};

  // JSON support: {"1": 1, "2": 4}
  if (trimmed.startsWith('{')) {
    const parsed = JSON.parse(trimmed) as Record<string, unknown>;
    const out: Record<number, 1 | 2 | 3 | 4> = {};
    for (const [k, v] of Object.entries(parsed)) {
      const qNum = Number(k);
      const ans = normalizeOption(v);
      if (qNum >= 1 && qNum <= 160 && ans) out[qNum] = ans;
    }
    return out;
  }

  // Line / comma-separated support: "1-1, 2:4, 3 D, 4. B"
  const out: Record<number, 1 | 2 | 3 | 4> = {};
  const matches = trimmed.matchAll(/(\d{1,3})\s*[:=\-.)\s]\s*([1-4A-Da-d])\b/g);
  for (const m of matches) {
    const qNum = Number(m[1]);
    const ans = normalizeOption(m[2]);
    if (qNum >= 1 && qNum <= 160 && ans) out[qNum] = ans;
  }
  return out;
}

function normalizeOption(value: unknown): 1 | 2 | 3 | 4 | null {
  if (typeof value === 'number') {
    return value >= 1 && value <= 4 ? (value as 1 | 2 | 3 | 4) : null;
  }
  const s = String(value).trim().toUpperCase();
  if (s === '1' || s === 'A') return 1;
  if (s === '2' || s === 'B') return 2;
  if (s === '3' || s === 'C') return 3;
  if (s === '4' || s === 'D') return 4;
  return null;
}
