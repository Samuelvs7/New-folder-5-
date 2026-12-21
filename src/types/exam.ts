export type SectionId =
  | 'gk'
  | 'perspectives'
  | 'psychology'
  | 'content'
  | 'methodology';

export interface SectionDefinition {
  id: SectionId;
  name: string;
  shortName: string;
  expectedQuestions: number;
  marksPerQuestion: number;
  totalMarks: number;
  questionRange: string;
}

export interface ReadingPassage {
  id: string;
  title: string;
  text: string;
  questionNumbers: number[];
}

export interface Question {
  id: number; // Original question number (1..160)
  sectionId: SectionId;
  /** Question text supporting simple <u>...</u> underline markup preserved from the PDF */
  text: string;
  /** Optional sub-prompt line (e.g., "Choose the correct synonym...") */
  subText?: string;
  /** Original unmarked question and options for checking typography and layout. */
  originalImage?: string;
  showOriginal?: boolean;
  options: [string, string, string, string];
  /**
   * 1-based option index (1..4) ONLY when provided in the uploaded document.
   * Also null for keys held separately until the result screen.
   */
  officialAnswer: 1 | 2 | 3 | 4 | null;
  /**
   * Detailed explanation ONLY when provided in the uploaded document.
   * null when unavailable in the uploaded document.
   */
  explanation: string | null;
  passageId?: string;
  marks: number;
}

export type QuestionStatus =
  | 'not-visited'
  | 'not-answered'
  | 'answered'
  | 'marked'
  | 'answered-marked';

export interface QuestionResponse {
  selectedOption: 1 | 2 | 3 | 4 | null;
  markedForReview: boolean;
  visited: boolean;
  updatedAt: number;
}

export type ExamMode = 'uploaded-paper' | 'full-mock-2026';

export interface ExamSession {
  id: string;
  /** Separates saved sessions, history and answer keys across candidate dashboards. */
  candidateId: string;
  /** Identifies the exact previous-year paper within a candidate dashboard. */
  paperId: string;
  mode: ExamMode;
  candidateName: string;
  durationMinutes: number;
  startedAt: number;
  /** Wall-clock deadline timestamp in ms; survives refreshes & browser closure */
  endTimestamp: number;
  currentIndex: number;
  responses: Record<number, QuestionResponse>;
  warned30: boolean;
  warned10: boolean;
  submitted: boolean;
  submittedAt?: number;
  timeTakenSeconds?: number;
  autoSubmitted?: boolean;
  /** Optional user-imported official answer key overrides (questionId -> 1..4) */
  customAnswerKey?: Record<number, 1 | 2 | 3 | 4>;
}

export interface SectionResultSummary {
  section: SectionDefinition;
  total: number;
  attempted: number;
  scoredAttempted: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  keyAvailableCount: number;
  keyMissingCount: number;
  marksObtained: number;
  maxMarks: number;
  scorableMaxMarks: number;
  accuracy: number;
}

export interface ExamResultSummary {
  totalQuestions: number;
  answeredCount: number;
  unansweredCount: number;
  markedCount: number;
  scoredAttemptedCount: number;
  keyAvailableCount: number;
  keyMissingCount: number;
  correctCount: number;
  incorrectCount: number;
  marksObtained: number;
  maxMarks: number;
  scorableMaxMarks: number;
  accuracy: number;
  attemptRate: number;
  timeTakenSeconds: number;
  sections: SectionResultSummary[];
}

export interface AnswerKeyOverrideStore {
  updatedAt: number;
  sourceLabel: string;
  answers: Record<number, 1 | 2 | 3 | 4>;
  confidence?: Record<number, 'High' | 'Medium' | 'Low'>;
  isProvisional?: boolean;
}
