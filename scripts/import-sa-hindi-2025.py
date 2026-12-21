"""Import the unmarked question crops and official answer key from the supplied SA Hindi 2025 PDF.

Usage: python scripts/import-sa-hindi-2025.py "path/to/SA Hindi 2025.pdf"
Requires pypdf and pypdfium2.
"""

import json
import re
import sys
from pathlib import Path

import pypdfium2 as pdfium
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[1]
PAPER = "sa-hindi-2025-s1"
EXPECTED_IDS = [question_id for question_id in range(1, 161) if question_id != 9]
MULTI_ANSWER_IDS = {20, 48, 49}


def require(condition, reason):
    if not condition:
        raise ValueError(reason)


def extract(source: Path):
    pdf = PdfReader(str(source))
    require(len(pdf.pages) == 20, "Unexpected page count; expected the 20-page 8 June 2025 Shift 1 paper.")
    cover = pdf.pages[0].extract_text() or ""
    require("SA Hindi" in cover and "8 June 2025" in cover and "Questions in this booklet: 159" in cover,
            "This does not appear to be the supplied SA Hindi 2025 Shift 1 PDF.")

    key_text = pdf.pages[7].extract_text() or ""
    require("School Education Department's final key" in key_text, "The official final-key page was not found.")
    key_rows = [
        (int(question_id), tuple(int(option) for option in options.split(",")))
        for question_id, options in re.findall(r"(?<!\d)(\d{1,3})\s*-\s*\(([^)]+)\)", key_text)
    ]
    require([question_id for question_id, _ in key_rows] == EXPECTED_IDS, "Answer-key question numbering does not match the booklet.")
    multiple = {question_id: options for question_id, options in key_rows if len(options) > 1}
    require(multiple == {20: (1, 4), 48: (1, 2), 49: (1, 2, 4)}, "Unexpected multi-answer entries in the final key.")

    document = pdfium.PdfDocument(str(source))
    question_ids = []
    image_jobs = []
    scale = 1.7
    for page_index in range(7):
        page = document[page_index]
        page_width, page_height = page.get_size()
        text_page = page.get_textpage()
        page_text = text_page.get_text_range()
        markers = []
        for match in re.finditer(r"(?<!\d)(\d{1,3})\.\s", page_text):
            question_id = int(match.group(1))
            x0, y0, x1, y1 = text_page.get_charbox(match.start())
            markers.append({
                "id": question_id,
                "column": 0 if x0 < page_width / 2 else 1,
                "top": max(0, page_height - y1),
            })
        require(markers, f"No question numbers found on page {page_index + 1}.")
        question_ids.extend(marker["id"] for marker in markers)

        rendered = page.render(scale=scale).to_pil().convert("RGB")
        for marker in markers:
            below = [
                candidate["top"] for candidate in markers
                if candidate["column"] == marker["column"] and candidate["top"] > marker["top"]
            ]
            top_px = max(0, round((marker["top"] - 5) * scale))
            bottom_px = round((min(below) - 3) * scale) if below else rendered.height - round(8 * scale)
            bottom_px = min(rendered.height, max(top_px + 60, bottom_px))
            if marker["column"] == 0:
                left_pt, right_pt = 14, page_width / 2 - 3
            else:
                left_pt, right_pt = page_width / 2 + 3, page_width - 14
            crop = rendered.crop((
                round(left_pt * scale), top_px,
                round(right_pt * scale), bottom_px,
            ))
            image_jobs.append((marker["id"], crop))

    require(sorted(question_ids) == EXPECTED_IDS, "Question images do not contain exactly questions 1–160 with question 9 deleted.")

    image_folder = ROOT / "public" / "papers" / PAPER
    image_folder.mkdir(parents=True, exist_ok=True)
    for question_id, image in image_jobs:
        image.save(image_folder / f"{question_id}.jpg", format="JPEG", quality=85, optimize=True)

    answer_ids = {question_id: options[0] for question_id, options in key_rows if len(options) == 1}
    private_key = {
        "sourceLabel": "School Education Department final key",
        "isProvisional": False,
        "notice": "The final key accepts multiple answers for questions 20 (1 or 4), 48 (1 or 2), and 49 (1, 2, or 4). They are not scored by this single-answer simulator.",
        "answers": {str(question_id): option for question_id, option in answer_ids.items()},
    }
    private_folder = ROOT / "private"
    private_folder.mkdir(parents=True, exist_ok=True)
    (private_folder / f"{PAPER}.json").write_text(json.dumps(private_key, ensure_ascii=False) + "\n", encoding="utf-8")

    def section_for(question_id):
        if question_id <= 20:
            return "gk"
        if question_id <= 30:
            return "perspectives"
        if question_id <= 40:
            return "psychology"
        if question_id <= 120:
            return "content"
        return "methodology"

    question_rows = "\n".join(
        f"  [{question_id}, '{section_for(question_id)}'],"
        for question_id in EXPECTED_IDS
    )
    source = f'''import type {{ Question, SectionDefinition, SectionId }} from '../types/exam';

export const SA_HINDI_2025_ID = '{PAPER}';

const questionIds: Array<[number, SectionId]> = [
{question_rows}
];

const ranges: Array<{{ id: SectionId; from: number; to: number; expectedQuestions: number; name: string; shortName: string }}> = [
  {{ id: 'gk', from: 1, to: 20, expectedQuestions: 19, name: 'General Knowledge & Current Affairs', shortName: 'GK & CA' }},
  {{ id: 'perspectives', from: 21, to: 30, expectedQuestions: 10, name: 'Perspectives in Education', shortName: 'Education' }},
  {{ id: 'psychology', from: 31, to: 40, expectedQuestions: 10, name: 'Classroom Implications of Educational Psychology', shortName: 'Psychology' }},
  {{ id: 'content', from: 41, to: 120, expectedQuestions: 80, name: 'Hindi Content', shortName: 'Content' }},
  {{ id: 'methodology', from: 121, to: 160, expectedQuestions: 40, name: 'Hindi Methodology', shortName: 'Methodology' }},
];

export const SA_HINDI_2025_SECTIONS: SectionDefinition[] = ranges.map((section) => ({{
  id: section.id,
  name: section.name,
  shortName: section.shortName,
  expectedQuestions: section.expectedQuestions,
  marksPerQuestion: 0.5,
  totalMarks: section.expectedQuestions * 0.5,
  questionRange: `${{section.from}} – ${{section.to}}`,
}}));

export const SA_HINDI_2025_QUESTIONS: Question[] = questionIds.map(([id, sectionId]) => ({{
  id,
  sectionId,
  text: 'Read the original printed question and all four choices in the paper image below.',
  options: ['Option 1', 'Option 2', 'Option 3', 'Option 4'],
  officialAnswer: null,
  explanation: null,
  marks: 0.5,
  originalImage: `/papers/${{SA_HINDI_2025_ID}}/${{id}}.jpg`,
  showOriginal: true,
}}));
'''
    (ROOT / "src" / "data" / "saHindi2025.ts").write_text(source, encoding="utf-8")
    return len(image_jobs), len(answer_ids)


def main():
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    image_count, answer_count = extract(Path(sys.argv[1]))
    print(f"Imported {image_count} original question crops; loaded {answer_count} single-answer entries from the final key.")
    print("Question 9 was deleted in the source paper; multiple-answer key entries 20, 48, and 49 remain unscored.")


if __name__ == "__main__":
    main()
