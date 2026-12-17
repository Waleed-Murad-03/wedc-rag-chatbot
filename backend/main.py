"""FastAPI server: upload a document, then chat about it."""
import io

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from pypdf import PdfReader

import rag

app = FastAPI(title="WEDC RAG Chatbot")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # fine for local development
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatRequest(BaseModel):
    question: str


@app.get("/status")
def status():
    return {"has_document": rag.has_document()}


@app.post("/upload")
async def upload(file: UploadFile = File(...)):
    data = await file.read()
    name = (file.filename or "").lower()
    try:
        if name.endswith(".pdf"):
            text = "\n\n".join(p.extract_text() or "" for p in PdfReader(io.BytesIO(data)).pages)
        elif name.endswith((".md", ".txt")):
            text = data.decode("utf-8", errors="ignore")
        else:
            raise HTTPException(400, "Please upload a .pdf, .md or .txt file.")
        n = rag.ingest_text(text)
    except ValueError as e:
        raise HTTPException(400, str(e))
    return {"filename": file.filename, "chunks": n}


@app.post("/chat")
def chat(req: ChatRequest):
    if not req.question.strip():
        raise HTTPException(400, "Question is empty.")
    return rag.answer(req.question)
