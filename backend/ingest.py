"""Quick test: load the sample handbook and ask a question (no server needed)."""
from pathlib import Path

import rag

text = (Path(__file__).parent.parent / "data" / "wedc_handbook.md").read_text(encoding="utf-8")
print("Chunks:", rag.ingest_text(text))
for q in ["What is the name of the WEDC mascot?", "Who won the 2022 World Cup?"]:
    r = rag.answer(q)
    print("\nQ:", q, "\nA:", r["answer"])
