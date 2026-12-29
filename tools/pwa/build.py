#!/usr/bin/env python3
"""Build the static GitHub Pages site with the Android card catalog bundled."""

import argparse
import json
import shutil
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
DOCS = ROOT / "docs"
CARD_DATA = ROOT / "app/src/main/assets/nfc/cards.json"


def build(output: Path) -> int:
    docs = DOCS.resolve()
    target = output.resolve()
    root = ROOT.resolve()
    if target == root or target in root.parents or docs == target or docs in target.parents:
        raise ValueError("Output must not overwrite the repository or docs source")

    catalog = json.loads(CARD_DATA.read_text(encoding="utf-8"))
    if not isinstance(catalog.get("cards"), list) or not catalog["cards"]:
        raise ValueError("Card catalog must contain a non-empty cards list")

    shutil.copytree(docs, target)
    data_dir = target / "pwa" / "data"
    data_dir.mkdir(parents=True, exist_ok=True)
    shutil.copy2(CARD_DATA, data_dir / "cards.json")
    return len(catalog["cards"])


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=ROOT / "_site")
    args = parser.parse_args()
    count = build(args.output)
    print(f"Built {args.output} with {count} NFC/RFID cards")


if __name__ == "__main__":
    main()
