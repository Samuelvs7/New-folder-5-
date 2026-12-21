import type { Question, ReadingPassage, SectionDefinition } from '../types/exam';
import { ALL_QUESTIONS, AP_DSC_SECTIONS, PAPER_META, READING_PASSAGES } from './questions';
import { QUESTIONS_2019_PART_1 } from './questions2019Part1';
import { QUESTIONS_2019_PART_2 } from './questions2019Part2';
import { QUESTIONS_2019_PART_3 } from './questions2019Part3';
import { QUESTIONS_2019_PART_4 } from './questions2019Part4';
import { READING_PASSAGES_2019 } from './readingPassages2019';
import { QUESTIONS_2012, READING_PASSAGES_2012 } from './saEnglish2012';
import { HINDI_PAPER_ID, HINDI_QUESTIONS, HINDI_SECTIONS } from './tgtHindi2025';
import { SA_HINDI_2012_ID, SA_HINDI_2012_PASSAGES, SA_HINDI_2012_QUESTIONS, SA_HINDI_2012_SECTIONS } from './saHindi2012';
import { SA_HINDI_2025_ID, SA_HINDI_2025_QUESTIONS, SA_HINDI_2025_SECTIONS } from './saHindi2025';

export interface PaperMeta {
  shortTitle: string;
  examTitle: string;
  postTitle: string;
  sourceDocumentTitle: string;
  sourceFilePages: number;
  totalExtractedQuestions: number;
  officialDurationMinutes: number;
  marksPerQuestion: number;
  totalMarks: number;
  answerKeySourceLabel: string | null;
  answerKeyIsProvisional: boolean;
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

const SECTIONS_2012: SectionDefinition[] = AP_DSC_SECTIONS.map((section) => ({
  ...section,
  marksPerQuestion: 1,
  totalMarks: section.expectedQuestions,
}));

export const PAPER_2012_CONTENT: ImportedPaperContent = {
  id: 'sa-english-2012',
  questions: QUESTIONS_2012,
  sections: SECTIONS_2012,
  readingPassages: READING_PASSAGES_2012,
  meta: {
    shortTitle: 'SA English · 2012',
    examTitle: 'AP DSC · ANDHRA PRADESH',
    postTitle: 'School Assistant English · Booklet A (2012)',
    sourceDocumentTitle: 'AP DSC School Assistant English · Booklet A · TRT-4119-EM',
    sourceFilePages: 24,
    totalExtractedQuestions: 160,
    officialDurationMinutes: 150,
    marksPerQuestion: 1,
    totalMarks: 160,
    answerKeySourceLabel: 'Supplied 2012 solved key · nonofficial',
    answerKeyIsProvisional: true,
    referenceKeyNote:
      'The supplied 2012 DOCX identifies this as an independently prepared, nonofficial key. It rates 119 answers High, 31 Medium and 10 Low. The DOCX says handwritten ticks in the paper scan were not used as answers. Scores are provisional.',
  },
};

export const PAPER_2018_CONTENT: ImportedPaperContent = {
  id: 'sa-english-2018',
  questions: ALL_QUESTIONS,
  sections: AP_DSC_SECTIONS,
  readingPassages: READING_PASSAGES,
  meta: {
    ...PAPER_META,
    shortTitle: 'SA English · 2018',
    answerKeySourceLabel: 'Supplied 2018 solved key · nonofficial',
    answerKeyIsProvisional: true,
    referenceKeyNote:
      'The supplied 2018 DOCX identifies this as an independently prepared, nonofficial key. It rates 126 answers High, 27 Medium and 7 Low. The document says High does not mean externally verified, so scores are provisional.',
  },
};

export const PAPER_2019_CONTENT: ImportedPaperContent = {
  id: 'sa-english-2019',
  questions: QUESTIONS_2019,
  sections: AP_DSC_SECTIONS,
  readingPassages: READING_PASSAGES_2019,
  meta: {
    shortTitle: 'SA English · 2019',
    examTitle: 'ANDHRA PRADESH TEACHER RECRUITMENT TEST',
    postTitle: 'SA SPECIAL SCHOOLS - ENGLISH (2019)',
    sourceDocumentTitle: 'AP DSC SA (English) Official Paper (Held in 2019)',
    sourceFilePages: 48,
    totalExtractedQuestions: 160,
    officialDurationMinutes: 150,
    marksPerQuestion: 0.5,
    totalMarks: 80,
    answerKeySourceLabel: 'Supplied 2019 solved key · nonofficial',
    answerKeyIsProvisional: true,
    referenceKeyNote:
      'The supplied 2019 DOCX identifies this as an independently solved, nonofficial key. It rates 94 answers High, 57 Medium and 9 Low, and flags 32 for verification. Scores are provisional.',
  },
};

export const PAPER_HINDI_2025: ImportedPaperContent = {
  id: HINDI_PAPER_ID,
  questions: HINDI_QUESTIONS,
  sections: HINDI_SECTIONS,
  readingPassages: {},
  meta: {
    shortTitle: 'TGT Hindi · 2025 S1',
    examTitle: 'AP DSC · ANDHRA PRADESH',
    postTitle: 'TGT Hindi · 11 June 2025 · Shift 1',
    sourceDocumentTitle: 'TGT Hindi 11th June 2025 Shift 1',
    sourceFilePages: 85,
    totalExtractedQuestions: 160,
    officialDurationMinutes: 150,
    marksPerQuestion: 0.5,
    totalMarks: 80,
    answerKeySourceLabel: 'Answers marked in uploaded PDF',
    answerKeyIsProvisional: false,
    referenceKeyNote: 'The uploaded PDF marks one answer for each question. Review the answer and score after submission. Each keyed question is worth 0.5 marks.',
  },
};

export const PAPER_SA_HINDI_2012: ImportedPaperContent = {
  id: SA_HINDI_2012_ID,
  questions: SA_HINDI_2012_QUESTIONS,
  sections: SA_HINDI_2012_SECTIONS,
  readingPassages: SA_HINDI_2012_PASSAGES,
  meta: {
    shortTitle: 'SA Hindi · 2012',
    examTitle: 'AP DSC · ANDHRA PRADESH',
    postTitle: 'School Assistant Hindi Pandit · 2012',
    sourceDocumentTitle: 'DSC SA Hindi 2012 · Booklet C',
    sourceFilePages: 23,
    totalExtractedQuestions: 160,
    officialDurationMinutes: 150,
    marksPerQuestion: 1,
    totalMarks: 160,
    answerKeySourceLabel: null,
    answerKeyIsProvisional: false,
    referenceKeyNote: 'The uploaded 23-page scanned booklet contains questions and handwritten marks, but no official answer-key section. No answers or explanations are set; import an answer key after submission to score the attempt.',
  },
};

export const PAPER_SA_HINDI_2025: ImportedPaperContent = {
  id: SA_HINDI_2025_ID,
  questions: SA_HINDI_2025_QUESTIONS,
  sections: SA_HINDI_2025_SECTIONS,
  readingPassages: {},
  meta: {
    shortTitle: 'SA Hindi · 2025 S1',
    examTitle: 'AP Mega DSC · ANDHRA PRADESH',
    postTitle: 'School Assistant Hindi · 8 June 2025 · Shift 1',
    sourceDocumentTitle: 'LearnWithAnil AP DSC SA Hindi 2025 · 8 June Shift 1',
    sourceFilePages: 20,
    totalExtractedQuestions: 159,
    officialDurationMinutes: 150,
    marksPerQuestion: 0.5,
    totalMarks: 80,
    answerKeySourceLabel: 'School Education Department final key',
    answerKeyIsProvisional: false,
    referenceKeyNote: 'The uploaded paper says AP DSC deleted question 9. Its final key accepts multiple options for questions 20, 48 and 49; those three questions are left unscored because this simulator currently accepts one correct option per question.',
  },
};

const IMPORTED_PAPERS: Record<string, ImportedPaperContent> = {
  [PAPER_2012_CONTENT.id]: PAPER_2012_CONTENT,
  [PAPER_HINDI_2025.id]: PAPER_HINDI_2025,
  [PAPER_SA_HINDI_2012.id]: PAPER_SA_HINDI_2012,
  [PAPER_SA_HINDI_2025.id]: PAPER_SA_HINDI_2025,
  [PAPER_2018_CONTENT.id]: PAPER_2018_CONTENT,
  [PAPER_2019_CONTENT.id]: PAPER_2019_CONTENT,
};

export function getImportedPaper(paperId: string): ImportedPaperContent | null {
  return IMPORTED_PAPERS[paperId] ?? null;
}
