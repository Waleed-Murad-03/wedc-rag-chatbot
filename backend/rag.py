"""Core RAG logic: ingest a document, find relevant chunks, answer from them."""
import re
from pathlib import Path

import chromadb
import ollama

EMBED_MODEL = "qwen3-embedding:0.6b"
CHAT_MODEL = "qwen3.5:4b"
DB_PATH = Path(__file__).parent / "chroma_db"
COLLECTION = "document"
TOP_K = 4

client = chromadb.PersistentClient(path=str(DB_PATH))

SYSTEM_PROMPT = (
    "You answer questions using ONLY the context provided. "
    "If the answer is not in the context, reply exactly: "
    "\"I can't find that in the uploaded document.\" "
    "Never use outside knowledge. Keep answers short and clear."
)


def chunk_text(text: str, max_chars: int = 1200) -> list[str]:
    """Split by markdown headings; split long pieces further by paragraph."""
    sections, current = [], []
    for line in text.splitlines():
        if re.match(r"^#{1,3} ", line) and current:
            sections.append("\n".join(current).strip())
            current = []
        if line.strip() != "---":
            current.append(line)
    sections.append("\n".join(current).strip())

    chunks = []
    for sec in sections:
        if len(sec) <= max_chars:
            chunks.append(sec)
            continue
        buf = ""
        for para in sec.split("\n\n"):
            if buf and len(buf) + len(para) > max_chars:
                chunks.append(buf.strip())
                buf = ""
            buf += para + "\n\n"
        if buf.strip():
            chunks.append(buf.strip())
    return [c for c in chunks if len(c) > 30]


def ingest_text(text: str) -> int:
    """Replace the stored document with this text. Returns number of chunks."""
    chunks = chunk_text(text)
    if not chunks:
        raise ValueError("No readable text found in the document.")
    embeddings = ollama.embed(model=EMBED_MODEL, input=chunks)["embeddings"]
    try:
        client.delete_collection(COLLECTION)
    except Exception:
        pass
    col = client.create_collection(COLLECTION)
    col.add(
        ids=[f"chunk-{i}" for i in range(len(chunks))],
        documents=chunks,
        embeddings=embeddings,
    )
    return len(chunks)


def has_document() -> bool:
    try:
        return client.get_collection(COLLECTION).count() > 0
    except Exception:
        return False


def retrieve(question: str) -> list[str]:
    col = client.get_collection(COLLECTION)
    q_emb = ollama.embed(model=EMBED_MODEL, input=[question])["embeddings"]
    res = col.query(query_embeddings=q_emb, n_results=TOP_K)
    return res["documents"][0]


def answer(question: str) -> dict:
    if not has_document():
        return {"answer": "Please upload a document first.", "sources": []}
    sources = retrieve(question)
    context = "\n\n---\n\n".join(sources)
    resp = ollama.chat(
        model=CHAT_MODEL,
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": f"Context:\n{context}\n\nQuestion: {question}"},
        ],
        think=False,
    )
    return {"answer": resp["message"]["content"], "sources": sources}
