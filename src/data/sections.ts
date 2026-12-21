import type { ReadingPassage, SectionDefinition } from '../types/exam';

export const PAPER_META = {
  examTitle: 'ANDHRA PRADESH TEACHER RECRUITMENT TEST',
  postTitle: 'SCHOOL ASSISTANT – ENGLISH',
  sourceDocumentTitle: 'TET cum TRT - 2018 · SA – English Language (AP DSC SA Previous Year Paper)',
  sourceFilePages: 46,
  totalExtractedQuestions: 160,
  officialDurationMinutes: 150,
  marksPerQuestion: 0.5,
  totalMarks: 80,
  hasOfficialAnswerKeyInDocument: false,
  referenceKeyNote:
    'The uploaded 46-page PDF contains all 160 questions without an official answer key or explanations. No answers have been invented. After submitting, every question without a key is clearly marked "Answer Key Not Available". You can optionally import the official AP DSC Final Key on the Result page to unlock automated scoring.',
};

export const AP_DSC_SECTIONS: SectionDefinition[] = [
  {
    id: 'gk',
    name: 'General Knowledge & Current Affairs',
    shortName: 'GK & CA',
    expectedQuestions: 20,
    marksPerQuestion: 0.5,
    totalMarks: 10,
    questionRange: '1 – 20',
  },
  {
    id: 'perspectives',
    name: 'Perspectives in Education',
    shortName: 'PIE',
    expectedQuestions: 10,
    marksPerQuestion: 0.5,
    totalMarks: 5,
    questionRange: '21 – 30',
  },
  {
    id: 'psychology',
    name: 'Classroom Implications of Educational Psychology',
    shortName: 'Psychology',
    expectedQuestions: 10,
    marksPerQuestion: 0.5,
    totalMarks: 5,
    questionRange: '31 – 40',
  },
  {
    id: 'content',
    name: 'English Content',
    shortName: 'Content',
    expectedQuestions: 80,
    marksPerQuestion: 0.5,
    totalMarks: 40,
    questionRange: '41 – 120',
  },
  {
    id: 'methodology',
    name: 'English Methodology',
    shortName: 'Methodology',
    expectedQuestions: 40,
    marksPerQuestion: 0.5,
    totalMarks: 20,
    questionRange: '121 – 160',
  },
];

export const READING_PASSAGES: Record<string, ReadingPassage> = {
  passage_115_117: {
    id: 'passage_115_117',
    title: '[115 – 117] Read the following passage and choose the correct answers.',
    text: 'The Rajputs occupy an honoured place in the history of India. They were a war-like people. They were proud and patriotic. They were jealous of their honour, and would lay down their lives to uphold it. They loved their homes and fought bravely to defend the honour of their women-folk. Nothing would tame their spirits. None can fight like them.',
    questionNumbers: [115, 116, 117],
  },
  passage_118_120: {
    id: 'passage_118_120',
    title: '[118 – 120] Read the following passage and choose the correct answers.',
    text: 'The world of today has achieved much, but for all its declared love for humanity it has based itself far more on hatred and violence than on the virtues that make man human. War is the negation of truth and humanity. Sometimes, war may be unavoidable but its progeny are terrible to contemplate. Not mere killing, for man must die, but the deliberate and persistent propagation of hatred and falsehood, which gradually become the normal habits of the people.',
    questionNumbers: [118, 119, 120],
  },
};
