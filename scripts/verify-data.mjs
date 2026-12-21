// Automated integrity check on extracted 160-question dataset
import fs from 'node:fs';
import path from 'node:path';

const files = [
  'src/data/questionsPart1.ts',
  'src/data/questionsPart2.ts',
  'src/data/questionsPart3.ts',
  'src/data/questionsPart4.ts',
];

const ids = [];
const sectionCounts = { gk: 0, perspectives: 0, psychology: 0, content: 0, methodology: 0 };
let marksCount = 0;
let nullOfficialAnswers = 0;
let inventedAnswers = 0;
let nullExplanations = 0;
let inventedExplanations = 0;

for (const rel of files) {
  const src = fs.readFileSync(path.resolve(rel), 'utf8');
  for (const m of src.matchAll(/\bid:\s*(\d+),/g)) {
    ids.push(Number(m[1]));
  }
  for (const m of src.matchAll(/sectionId:\s*'([a-z]+)',/g)) {
    if (m[1] in sectionCounts) sectionCounts[m[1]]++;
    else throw new Error(`Unknown sectionId: ${m[1]}`);
  }
  for (const m of src.matchAll(/marks:\s*([\d.]+),/g)) {
    if (Number(m[1]) === 0.5) marksCount++;
  }
  for (const m of src.matchAll(/officialAnswer:\s*(null|\d+),/g)) {
    if (m[1] === 'null') nullOfficialAnswers++;
    else inventedAnswers++;
  }
  for (const m of src.matchAll(/explanation:\s*(null|'[^']*'),/g)) {
    if (m[1] === 'null') nullExplanations++;
    else inventedExplanations++;
  }
  if (/referenceAnswer/.test(src)) {
    throw new Error(`Unexpected referenceAnswer field in ${rel}`);
  }
}

ids.sort((a, b) => a - b);
const missing = [];
for (let i = 1; i <= 160; i++) {
  if (!ids.includes(i)) missing.push(i);
}
const dupes = ids.filter((id, idx) => idx > 0 && id === ids[idx - 1]);

console.log('Total questions:', ids.length);
console.log('Missing IDs:', missing.length ? missing : 'NONE');
console.log('Duplicate IDs:', dupes.length ? dupes : 'NONE');
console.log('Section counts:', sectionCounts);
console.log('Total marks (at 0.5 each):', marksCount * 0.5);
console.log('officialAnswer null:', nullOfficialAnswers, '| non-null:', inventedAnswers);
console.log('explanation null:', nullExplanations, '| non-null:', inventedExplanations);

const expected = { gk: 20, perspectives: 10, psychology: 10, content: 80, methodology: 40 };
const ok =
  ids.length === 160 &&
  missing.length === 0 &&
  dupes.length === 0 &&
  marksCount === 160 &&
  nullOfficialAnswers === 160 &&
  inventedAnswers === 0 &&
  nullExplanations === 160 &&
  inventedExplanations === 0 &&
  Object.entries(expected).every(([k, v]) => sectionCounts[k] === v);

if (!ok) {
  console.error('VERIFICATION FAILED');
  process.exit(1);
}
console.log('ALL 160 QUESTIONS VERIFIED (ZERO INVENTED ANSWERS)!');
