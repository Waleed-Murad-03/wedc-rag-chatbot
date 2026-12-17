"""Step 3: read the handbook, cut it into chunks, embed them, store in ChromaDB."""
import re
from pathlib import Path

import chromadb
import ollama

EMBED_MODEL = "qwen3-embedding:0.6b"
HANDBOOK = Path(__file__).parent.parent / "data" / "wedc_handbook.md"
DB_PATH = Path(__file__).parent / "chroma_db"
COLLECTION = "wedc_handbook"


def chunk_handbook(text: str) -> list[str]:
    """Cut the text into one chunk per '##' or '###' heading."""
    chunks, current = [], []
    for line in text.splitlines():
        if re.match(r"^#{2,3} ", line) and current:
            chunks.append("\n".join(current).strip())
            current = []
        if line.strip() != "---":  # skip divider lines
            current.append(line)
    chunks.append("\n".join(current).strip())
    return [c for c in chunks if len(c) > 30]


def main():
    chunks = chunk_handbook(HANDBOOK.read_text(encoding="utf-8"))
    print(f"Cut the handbook into {len(chunks)} chunks.")

    # Ask Ollama to turn every chunk into numbers (one list per chunk)
    embeddings = ollama.embed(model=EMBED_MODEL, input=chunks)["embeddings"]

    # Start fresh each time so running the script twice never makes duplicates
    client = chromadb.PersistentClient(path=str(DB_PATH))
    try:
        client.delete_collection(COLLECTION)
    except Exception:
        pass
    collection = client.create_collection(COLLECTION)
    collection.add(
        ids=[f"chunk-{i}" for i in range(len(chunks))],
        documents=chunks,
        embeddings=embeddings,
    )
    print(f"Stored {collection.count()} chunks in {DB_PATH}")


if __name__ == "__main__":
    main()
