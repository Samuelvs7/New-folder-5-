# AP DSC School Assistant – English CBT Exam Simulator

A lightweight, **mobile-first** Computer-Based Test (CBT) web application and installable PWA simulating the **Andhra Pradesh Government AP DSC School Assistant (SA) – English** examination.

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
