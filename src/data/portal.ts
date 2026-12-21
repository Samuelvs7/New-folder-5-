import { SA_HINDI_2012_ID } from './saHindi2012';
import { SA_HINDI_2025_ID } from './saHindi2025';
import { HINDI_PAPER_ID } from './tgtHindi2025';

export type CandidateId = 'syam-manoj' | 'suma';
export type PaperAvailability = 'ready' | 'import-pending';

export interface CandidateProfile {
  id: CandidateId;
  shortName: string;
  displayName: string;
  profileName: string;
  candidateRole: string;
  funnyDescription: string;
  subject: string;
  category: string;
  accent: 'blue' | 'violet';
}

export interface PaperDefinition {
  id: string;
  candidateId: CandidateId;
  year: number;
  title: string;
  examinationLabel: string;
  subject: string;
  questionCount: number | null;
  maximumMarks: number | null;
  durationMinutes: number | null;
  availability: PaperAvailability;
  sourceStatus: string;
}

export const CANDIDATES: CandidateProfile[] = [
  {
    id: 'syam-manoj',
    shortName: 'BABAI',
    displayName: 'Syam Manoj',
    profileName: 'Syam Manoj',
    candidateRole: 'English Candidate',
    funnyDescription: 'English Department — Grammar is his responsibility! 😄',
    subject: 'School Assistant - English',
    category: 'School Assistant',
    accent: 'blue',
  },
  {
    id: 'suma',
    shortName: 'AUNTY',
    displayName: 'Sumathi',
    profileName: 'Sumathi',
    candidateRole: 'Hindi Candidate',
    funnyDescription: 'Hindi Department Queen — व्याकरण की रानी! 👑',
    subject: 'School Assistant - Hindi',
    category: 'School Assistant',
    accent: 'violet',
  },
];

export const PAPERS: PaperDefinition[] = [
  {
    id: HINDI_PAPER_ID,
    candidateId: 'suma',
    year: 2025,
    title: 'TGT Hindi · Shift 1',
    examinationLabel: 'AP DSC TGT Hindi · 11 June 2025',
    subject: 'Hindi',
    questionCount: 160,
    maximumMarks: 80,
    durationMinutes: 150,
    availability: 'ready',
    sourceStatus: 'Answer key loaded · uploaded PDF',
  },
  {
    id: SA_HINDI_2025_ID,
    candidateId: 'suma',
    year: 2025,
    title: 'SA Hindi · Shift 1',
    examinationLabel: 'AP Mega DSC · 8 June 2025',
    subject: 'Hindi',
    questionCount: 159,
    maximumMarks: 80,
    durationMinutes: 150,
    availability: 'ready',
    sourceStatus: 'Final key loaded · 3 multi-answer items unscored',
  },
  {
    id: SA_HINDI_2012_ID,
    candidateId: 'suma',
    year: 2012,
    title: 'SA Hindi PYQ · 2012',
    examinationLabel: 'AP DSC School Assistant · Hindi Pandit',
    subject: 'Hindi',
    questionCount: 160,
    maximumMarks: 160,
    durationMinutes: 150,
    availability: 'ready',
    sourceStatus: 'Paper imported · no key in booklet',
  },
  {
    id: 'sa-english-2018',
    candidateId: 'syam-manoj',
    year: 2018,
    title: 'English PYQ - 2018',
    examinationLabel: 'TET cum TRT - SA English Language',
    subject: 'English',
    questionCount: 160,
    maximumMarks: 80,
    durationMinutes: 150,
    availability: 'ready',
    sourceStatus: 'Questions and supplied provisional key imported',
  },
  {
    id: 'sa-english-2019',
    candidateId: 'syam-manoj',
    year: 2019,
    title: 'English PYQ - 2019',
    examinationLabel: 'TET cum TRT - SA Special Schools - English (S1)',
    subject: 'English',
    questionCount: 160,
    maximumMarks: 80,
    durationMinutes: 150,
    availability: 'ready',
    sourceStatus: 'Questions and supplied provisional key imported',
  },
  {
    id: 'sa-english-2012',
    candidateId: 'syam-manoj',
    year: 2012,
    title: 'English PYQ - 2012',
    examinationLabel: 'AP DSC School Assistant - English',
    subject: 'English',
    questionCount: 160,
    maximumMarks: 160,
    durationMinutes: 150,
    availability: 'ready',
    sourceStatus: 'Questions and supplied provisional key imported',
  },
];

export function getCandidate(candidateId: CandidateId): CandidateProfile {
  const candidate = CANDIDATES.find((item) => item.id === candidateId);
  if (!candidate) throw new Error(`Unknown candidate: ${candidateId}`);
  return candidate;
}

export function getPapersForCandidate(candidateId: CandidateId): PaperDefinition[] {
  return PAPERS.filter((paper) => paper.candidateId === candidateId).sort((a, b) => b.year - a.year);
}
