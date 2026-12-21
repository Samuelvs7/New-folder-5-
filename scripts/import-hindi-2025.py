"""Extract the unmarked original JPEGs and a separate, private review key.

Usage: python scripts/import-hindi-2025.py path/to/paper.pdf [--check]
Requires pypdf. Resource IDs and font encoding are specific to this PDF.
"""

import argparse
import hashlib
import json
import re
from pathlib import Path

from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[1]
PAPER = "tgt-hindi-2025-s1"
DIGEST = "5cc09c9c2f7c2c1ae9c7d433cdb8af2360ca9e35c69167f5bd9b9cd5ed7d9a15"


def require(condition, reason):
    if not condition:
        raise ValueError(reason)


def extract(source):
    require(hashlib.sha256(source.read_bytes()).hexdigest() == DIGEST, "Unrecognized source PDF")
    pdf = PdfReader(source)
    text = "\n".join(page.extract_text() for page in pdf.pages)
    require(len(pdf.pages) == 85 and "TGT Hindi 11th June 2025 Shift 1" in text, "Unexpected paper")
    expected = [(str(i), str(3922665200 + i)) for i in range(1, 161)]
    require(re.findall(r"Question Number : (\d+) Question Id : (\d+)", text) == expected, "Question order")
    require(re.findall(r"Number of Questions : (\d+)", text) == ["20", "10", "10", "80", "40"], "Sections")
    require(text.count("Correct Marks : 0.5 Wrong Marks : 0") == 160, "Marking scheme")
    require(text.count("Option Shuffling : No") == 160, "Option order")

    # The cover identifies the green check followed by the red cross.
    icons = [args[0] for args, op in pdf.pages[0].get_contents().operations if op == b"Do"]
    require(icons == ["/X7", "/X11"], "Unexpected legend")
    images, checks, colors = [], [], []
    # A printed set of choices can continue onto the next PDF page.
    for page in pdf.pages[1:]:
        color = None
        for args, op in page.get_contents().operations:
            if op == b"rg":
                color = tuple(args)
            elif op == b"Tj" and color in [(0, 0.502, 0), (1, 0, 0)]:
                glyphs = args[0].original_bytes
                if glyphs.endswith(b"\x00\x11\x00\x03"):  # numbered option and period
                    number = int.from_bytes(glyphs[:2], "big") - 19
                    require(number == 1 + len(colors) % 4, "Option numbering")
                    colors.append(color[1] > 0)
            elif op == b"Do":
                ref = args[0]
                if ref in icons:
                    checks.append(ref == icons[0])
                    continue
                require(len(checks) == len(colors) == 4 * len(images), "Misaligned options")
                obj = page["/Resources"]["/XObject"][ref]
                require(obj["/Filter"] == "/DCTDecode" and obj["/Width"] > 100, "Unexpected image")
                images.append(obj.get_data())

    require(len(images) == len(set(images)) == 160, "Missing or duplicate images")
    require(len(checks) == 640 and colors == checks, "Check marks and colored labels disagree")
    answers = {}
    for i in range(160):
        group = checks[i * 4:i * 4 + 4]
        require(sum(group) == 1, f"Ambiguous key for question {i + 1}")
        answers[str(i + 1)] = group.index(True) + 1
    return images, answers


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("pdf", type=Path)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    images, answers = extract(args.pdf)
    folder = ROOT / "public" / "papers" / PAPER
    outputs = {folder / f"{i}.jpg": data for i, data in enumerate(images, 1)}
    outputs[ROOT / "private" / f"{PAPER}.json"] = (json.dumps(answers) + "\n").encode()
    for path, data in outputs.items():
        if args.check or path.exists():
            require(path.read_bytes() == data, f"Different data in {path}")
        else:
            path.parent.mkdir(exist_ok=True, parents=True)
            path.write_bytes(data)
    print("Verified 160 distinct JPEGs, 640 option labels, 160 matching checks and 5 sections.")


if __name__ == "__main__":
    main()
