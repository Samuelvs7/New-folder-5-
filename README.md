# DSC Exam Arena · AP DSC CBT Exam Simulator

A lightweight, **mobile-first** Computer-Based Test (CBT) web application and installable PWA for previous-year Andhra Pradesh DSC papers. Syam Manoj has the English papers, and Sumathi has the Hindi papers. Sonu is the simulated examination permission chief, and Samuyelu is the founder and technical director.

## Hindi Papers for Sumathi

- **TGT Hindi · 11 June 2025 · Shift 1:** 160 questions, 150 minutes, 80 maximum marks. Answers marked in the uploaded PDF are loaded after submission.
- **SA Hindi · 8 June 2025 · Shift 1:** 159 questions, 150 minutes, 80 maximum marks. The source says AP DSC deleted Q9; each displayed prompt and its four printed options are preserved in a question crop. The School Education Department final key loads after submission in local development, preview, and static deployments. Q20, Q48 and Q49 have multiple accepted options in the key, so the current single-answer scorer leaves those three unscored.
- **SA Hindi Pandit · 2012:** 160 questions, one mark each, 160 total, 150 minutes. The scanned booklet has handwritten marks but no answer-key section, so no answer is loaded or inferred.

The TGT Hindi paper is available alongside the School Assistant Hindi papers in Sumathi's Hindi dashboard.

Static deployments load the answer-key JSON files in `public/answer-keys/` after submission. As with any client-side static app, a determined user can download these files directly. The local development and preview servers continue to serve their validated keys from `private/`.

## English Answer Keys for Syam Manoj

The supplied 2018 and 2019 DOCX files each contain answers for all 160 questions and confidence ratings. Both files explicitly say their keys were independently prepared and are not official. The result screen labels the scores as provisional and shows the confidence rating per question. The 2018 file has 7 Low-confidence items and says High does not mean externally verified. The 2019 file has 9 Low-confidence items and flags 32 for verification. These keys load automatically after submission in local development, preview, and static deployments.

## English Paper for Syam Manoj

The 2012 Booklet A paper is imported with 160 questions, two reading passages, one mark per question, and a 150-minute timer. Its supplied DOCX key is independently prepared and nonofficial, with High, Medium and Low confidence ratings. The result screen labels scoring as provisional and shows the confidence rating for each answer. The DOCX says the handwritten ticks on the scanned paper were not used as the answer key. This key loads automatically after submission in local development, preview, and static deployments.

## Importing SA Hindi 2025

To recreate the per-question source images and private final key from the supplied PDF, run:

```bash
python scripts/import-sa-hindi-2025.py "path/to/LearnWithAnil AP DSC SA Hindi 2025 PDF.pdf"
```

The import checks the source identity, question numbering, deleted Q9, and the three multiple-answer key entries before writing files.

## Extracted Paper Summary

- **Source Document:** `TET cum TRT - 2018 · SA – English Language` (46-page PDF)
- **Total Questions Extracted:** **160** (preserved verbatim, including reading passages `[115–117]` & `[118–120]`, underlined words, and phonetic transcriptions)
- **Maximum Marks:** **80.0** (0.5 marks per question)
- **Official Duration:** **150 Minutes** (02:30:00)
- **Answer Key Note:** The uploaded PDF does **not** include an answer key sheet or explanations. No answers or explanations have been invented. After submission, every question without a key is clearly marked **"Answer Key Not Available"**. You can import an official AP DSC Final Key anytime from the Result screen to unlock automated Green/Red/Grey scoring.

| Section | Questions | Marks | Question Numbers |
|---|---:|---:|---:|
| General Knowledge & Current Affairs | 20 | 10.0 | 1 – 20 |
| Perspectives in Education | 10 | 5.0 | 21 – 30 |
| Classroom Implications of Educational Psychology | 10 | 5.0 | 31 – 40 |
| English Content | 80 | 40.0 | 41 – 120 |
| English Methodology | 40 | 20.0 | 121 – 160 |
| **TOTAL** | **160** | **80.0** | **1 – 160** |

## Key Features

- **Android Mobile-First CBT Design:** `100dvh` viewport layout, thumb-zone `SAVE & NEXT` action bar, collapsible bottom-sheet question palette, portrait & landscape support, fullscreen toggle, and haptic feedback on option selection.
- **Official CBT Palette Status Colours:** Grey (Not Visited), Red (Not Answered), Green (Answered), Purple (Marked for Review), Blue (Answered & Marked for Review).
- **Resilient Countdown Timer:** Driven by wall-clock deadline timestamp (`endTimestamp`) persisted in IndexedDB — continues accurately across accidental refreshes or browser closures, warns at **30 minutes** and **10 minutes** remaining, and auto-submits at `00:00:00`.
- **Auto-Save & Resume:** Every answer, visit, and review mark is stored automatically in **IndexedDB** (with `localStorage` fallback).
- **Accidental Exit Protection:** `beforeunload` warning and Android back-button guard during active examinations.
- **Two Exam Modes:**
  - **Mode 1:** Uploaded Paper Exam (original order Q1–Q160 with configurable timer)
  - **Mode 2:** Full AP DSC-2026 Pattern Mock (official 5-section 160Q / 80M / 150-min structure)
- **Comprehensive Result Page:** Marks, correct/incorrect/unanswered, accuracy %, time taken, section-wise breakdown bars, CSV export, detailed question review with filters, and editable/importable Official Answer Key modal.
- **Offline PWA Support:** Includes web app manifest, real PNG icons (`192×192`, `512×512`), and service worker for Add to Home Screen on Android Chrome.

## Run Locally

```bash
npm install
npm run dev
```

To build for production and preview:

```bash
npm run build
npm run preview
```

To test on an Android phone on the same Wi-Fi, run `npm run dev -- --host` (or `npm run preview -- --host`) and open the shown LAN URL in Android Chrome. Tap **Install App** (or Chrome menu → **Add to Home screen**) to install it as a standalone app.
