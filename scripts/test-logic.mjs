import assert from 'node:assert/strict';
import {
  getQuestionStatus,
  getStatusCounts,
  computeExamResults,
  formatDurationHMS,
  formatMarks,
  parseAnswerKeyText,
} from '../src/utils/examLogic.ts';
import { AP_DSC_SECTIONS } from '../src/data/sections.ts';

assert.equal(getQuestionStatus(undefined), 'not-visited');
assert.equal(
  getQuestionStatus({ selectedOption: null, markedForReview: false, visited: true, updatedAt: 1 }),
  'not-answered'
);
assert.equal(
  getQuestionStatus({ selectedOption: 2, markedForReview: false, visited: true, updatedAt: 1 }),
  'answered'
);
assert.equal(
  getQuestionStatus({ selectedOption: null, markedForReview: true, visited: true, updatedAt: 1 }),
  'marked'
);
assert.equal(
  getQuestionStatus({ selectedOption: 3, markedForReview: true, visited: true, updatedAt: 1 }),
  'answered-marked'
);

assert.equal(formatDurationHMS(9000), '02:30:00');
assert.equal(formatDurationHMS(599), '00:09:59');
assert.equal(formatDurationHMS(0), '00:00:00');
assert.equal(formatMarks(0.5), '0.5');
assert.equal(formatMarks(80), '80.0');

assert.deepEqual(parseAnswerKeyText('1-1, 2:4, 3 D, 4. b'), { 1: 1, 2: 4, 3: 4, 4: 2 });
assert.deepEqual(parseAnswerKeyText(JSON.stringify({ 1: 1, 160: 'D' })), { 1: 1, 160: 4 });

const mockQs = [
  { id: 1, sectionId: 'gk', text: 'Q1', options: ['a', 'b', 'c', 'd'], officialAnswer: null, explanation: null, marks: 0.5 },
  { id: 2, sectionId: 'gk', text: 'Q2', options: ['a', 'b', 'c', 'd'], officialAnswer: null, explanation: null, marks: 0.5 },
  { id: 3, sectionId: 'perspectives', text: 'Q3', options: ['a', 'b', 'c', 'd'], officialAnswer: null, explanation: null, marks: 0.5 },
  { id: 4, sectionId: 'content', text: 'Q4', options: ['a', 'b', 'c', 'd'], officialAnswer: null, explanation: null, marks: 0.5 },
];

const mockSession = {
  id: 's1',
  mode: 'full-mock-2026',
  candidateName: 'Tester',
  durationMinutes: 150,
  startedAt: 0,
  endTimestamp: 9000000,
  currentIndex: 0,
  warned30: false,
  warned10: false,
  submitted: true,
  timeTakenSeconds: 120,
  responses: {
    1: { selectedOption: 1, markedForReview: false, visited: true, updatedAt: 1 },
    2: { selectedOption: 2, markedForReview: true, visited: true, updatedAt: 1 },
    3: { selectedOption: null, markedForReview: true, visited: true, updatedAt: 1 },
  },
};

const counts = getStatusCounts(mockQs, mockSession.responses);
assert.deepEqual(counts, {
  total: 4,
  notVisited: 1,
  notAnswered: 0,
  answered: 1,
  marked: 1,
  answeredMarked: 1,
  totalAnswered: 2,
  totalUnanswered: 2,
  totalMarked: 2,
});

// Case 1: No answer key available in uploaded document -> MUST NOT score as correct or wrong
const noKeyRes = computeExamResults(mockQs, AP_DSC_SECTIONS, mockSession);
assert.equal(noKeyRes.keyAvailableCount, 0);
assert.equal(noKeyRes.keyMissingCount, 4);
assert.equal(noKeyRes.correctCount, 0);
assert.equal(noKeyRes.incorrectCount, 0);
assert.equal(noKeyRes.unansweredCount, 2);
assert.equal(noKeyRes.answeredCount, 2);
assert.equal(noKeyRes.marksObtained, 0);
assert.equal(noKeyRes.scorableMaxMarks, 0);
assert.equal(noKeyRes.maxMarks, 2.0);
assert.equal(noKeyRes.accuracy, 0);

// Case 2: Partial official key imported (only Q1 and Q2)
const partialRes = computeExamResults(mockQs, AP_DSC_SECTIONS, mockSession, { 1: 1, 2: 4 });
assert.equal(partialRes.keyAvailableCount, 2);
assert.equal(partialRes.keyMissingCount, 2);
assert.equal(partialRes.scoredAttemptedCount, 2);
assert.equal(partialRes.correctCount, 1);
assert.equal(partialRes.incorrectCount, 1);
assert.equal(partialRes.marksObtained, 0.5);
assert.equal(partialRes.scorableMaxMarks, 1.0);
assert.equal(partialRes.accuracy, 50);

// Case 3: Imported official key marks both Q1 & Q2 correct
const allRightRes = computeExamResults(mockQs, AP_DSC_SECTIONS, mockSession, { 1: 1, 2: 2 });
assert.equal(allRightRes.correctCount, 2);
assert.equal(allRightRes.incorrectCount, 0);
assert.equal(allRightRes.marksObtained, 1.0);
assert.equal(allRightRes.accuracy, 100);

console.log('ALL EXAM LOGIC & MISSING-KEY TESTS PASSED!');
