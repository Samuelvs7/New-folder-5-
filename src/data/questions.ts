import type { Question, SectionId } from '../types/exam';
import { QUESTIONS_PART_1 } from './questionsPart1';
import { QUESTIONS_PART_2 } from './questionsPart2';
import { QUESTIONS_PART_3 } from './questionsPart3';
import { QUESTIONS_PART_4 } from './questionsPart4';
import { AP_DSC_SECTIONS, READING_PASSAGES, PAPER_META } from './sections';

export const ALL_QUESTIONS: Question[] = [
  ...QUESTIONS_PART_1,
  ...QUESTIONS_PART_2,
  ...QUESTIONS_PART_3,
  ...QUESTIONS_PART_4,
];

export const SECTION_MAP = Object.fromEntries(
  AP_DSC_SECTIONS.map((sec) => [sec.id, sec])
) as Record<SectionId, (typeof AP_DSC_SECTIONS)[number]>;

export { AP_DSC_SECTIONS, READING_PASSAGES, PAPER_META };
