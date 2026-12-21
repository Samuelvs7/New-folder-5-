import assert from 'node:assert/strict';
import { QUESTIONS_2019_PART_1 } from '../src/data/questions2019Part1.ts';
import { QUESTIONS_2019_PART_2 } from '../src/data/questions2019Part2.ts';
import { QUESTIONS_2019_PART_3 } from '../src/data/questions2019Part3.ts';
import { QUESTIONS_2019_PART_4 } from '../src/data/questions2019Part4.ts';
import { READING_PASSAGES_2019 } from '../src/data/readingPassages2019.ts';

const QUESTIONS_2019 = [
  ...QUESTIONS_2019_PART_1,
  ...QUESTIONS_2019_PART_2,
  ...QUESTIONS_2019_PART_3,
  ...QUESTIONS_2019_PART_4,
];

assert.equal(QUESTIONS_2019.length, 160, 'Expected exactly 160 extracted questions');
assert.deepEqual(
  QUESTIONS_2019.map((question) => question.id),
  Array.from({ length: 160 }, (_, index) => index + 1),
  'Question IDs must be sequential and unique'
);

for (const question of QUESTIONS_2019) {
  assert.equal(question.options.length, 4, `Q${question.id} must have four options`);
  assert.equal(question.officialAnswer, null, `Q${question.id} must not have an invented answer`);
  assert.equal(question.explanation, null, `Q${question.id} must not have an invented explanation`);
  assert.equal(question.marks, 0.5, `Q${question.id} must be worth 0.5 marks`);
}

const countBySection = (sectionId) =>
  QUESTIONS_2019.filter((question) => question.sectionId === sectionId).length;
assert.equal(countBySection('gk'), 20);
assert.equal(countBySection('perspectives'), 10);
assert.equal(countBySection('psychology'), 10);
assert.equal(countBySection('content'), 80);
assert.equal(countBySection('methodology'), 40);

assert.deepEqual(
  READING_PASSAGES_2019.passage_2019_115_117.questionNumbers,
  [115, 116, 117]
);
assert.deepEqual(
  READING_PASSAGES_2019.passage_2019_118_120.questionNumbers,
  [118, 119, 120]
);
assert.equal(QUESTIONS_2019[113].options[3].includes('Read the following passage'), false);

console.log('2019 PAPER VERIFIED: 160 questions, 4 options each, no invented answer key.');
