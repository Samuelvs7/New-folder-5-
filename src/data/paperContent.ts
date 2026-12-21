import type { Question, ReadingPassage, SectionDefinition } from '../types/exam';
import { ALL_QUESTIONS, AP_DSC_SECTIONS, PAPER_META, READING_PASSAGES } from './questions';
import { QUESTIONS_2019_PART_1 } from './questions2019Part1';
import { QUESTIONS_2019_PART_2 } from './questions2019Part2';
import { QUESTIONS_2019_PART_3 } from './questions2019Part3';
import { QUESTIONS_2019_PART_4 } from './questions2019Part4';
import { READING_PASSAGES_2019 } from './readingPassages2019';

export interface PaperMeta {
  examTitle: string;
  postTitle: string;
  sourceDocumentTitle: string;
  sourceFilePages: number;
  totalExtractedQuestions: number;
  officialDurationMinutes: number;
  marksPerQuestion: number;
  totalMarks: number;
  hasOfficialAnswerKeyInDocument: boolean;
  referenceKeyNote: string;
}

export interface ImportedPaperContent {
  id: string;
  questions: Question[];
  sections: SectionDefinition[];
  readingPassages: Record<string, ReadingPassage>;
  meta: PaperMeta;
}

export const QUESTIONS_2019: Question[] = [
  ...QUESTIONS_2019_PART_1,
  ...QUESTIONS_2019_PART_2,
  ...QUESTIONS_2019_PART_3,
  ...QUESTIONS_2019_PART_4,
];

export const PAPER_2018_CONTENT: ImportedPaperContent = {
  id: 'sa-english-2018',
  questions: ALL_QUESTIONS,
  sections: AP_DSC_SECTIONS,
  readingPassages: READING_PASSAGES,
  meta: PAPER_META,
};

export const PAPER_2019_CONTENT: ImportedPaperContent = {
  id: 'sa-english-2019',
  questions: QUESTIONS_2019,
  sections: AP_DSC_SECTIONS,
  readingPassages: READING_PASSAGES_2019,
  meta: {
    examTitle: 'ANDHRA PRADESH TEACHER RECRUITMENT TEST',
    postTitle: 'SA SPECIAL SCHOOLS - ENGLISH (2019)',
    sourceDocumentTitle: 'AP DSC SA (English) Official Paper (Held in 2019)',
    sourceFilePages: 48,
    totalExtractedQuestions: 160,
    officialDurationMinutes: 150,
    marksPerQuestion: 0.5,
    totalMarks: 80,
    hasOfficialAnswerKeyInDocument: false,
    referenceKeyNote:
      'The uploaded 48-page 2019 paper contains 160 questions without an official answer key or explanations. No answers have been invented. After submission, questions without an imported official key are clearly marked "Answer Key Not Available".',
  },
};

const IMPORTED_PAPERS: Record<string, ImportedPaperContent> = {
  [PAPER_2018_CONTENT.id]: PAPER_2018_CONTENT,
  [PAPER_2019_CONTENT.id]: PAPER_2019_CONTENT,
};

export function getImportedPaper(paperId: string): ImportedPaperContent | null {
  return IMPORTED_PAPERS[paperId] ?? null;
}
