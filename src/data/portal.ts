export type CandidateId = 'syam-manoj' | 'suma';
export type PaperAvailability = 'ready' | 'import-pending';

export interface CandidateProfile {
  id: CandidateId;
  shortName: string;
  displayName: string;
  profileName: string;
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
    shortName: 'SYAM BABU',
    displayName: 'Syam Manoj',
    profileName: 'Syam Manoj',
    subject: 'School Assistant - English',
    category: 'School Assistant',
    accent: 'blue',
  },
  {
    id: 'suma',
    shortName: 'SUMATHI',
    displayName: 'Suma',
    profileName: 'Suma',
    subject: 'School Assistant - Hindi',
    category: 'School Assistant',
    accent: 'violet',
  },
];

export const PAPERS: PaperDefinition[] = [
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
    sourceStatus: 'Questions imported and verified',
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
    sourceStatus: 'Questions imported and verified',
  },
  {
    id: 'sa-english-2012',
    candidateId: 'syam-manoj',
    year: 2012,
    title: 'English PYQ - 2012',
    examinationLabel: 'AP DSC School Assistant - English',
    subject: 'English',
    questionCount: null,
    maximumMarks: null,
    durationMinutes: null,
    availability: 'import-pending',
    sourceStatus: 'Scanned source received; extraction is pending',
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
