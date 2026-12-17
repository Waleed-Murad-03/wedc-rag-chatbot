# HANDOVER — WEDC Local RAG Chatbot

Read this file first. It is the full context from the planning chat, so nothing needs to be re-explained.

## 1. Who I am working with
- Waleed, a graduate engineer who just started at Esyasoft (first real task).
- Treat him as a **complete beginner**. Explain every step and every new word in plain, simple language before or while doing it.
- He wants the finished work to look clean and professional ("beautiful"): tidy structure, good README, polished UI.
- The task is assigned by his mentor/boss, who asked that everything be finished **using Claude Code (Sonnet, low effort to save tokens)**. Keep responses short and avoid wasteful exploration.

## 2. The task (from the mentor)
1. Install Ollama and download a few models the laptop can handle. **DONE**
2. Build a RAG chatbot that runs on the local LLM.
3. Connect the RAG chatbot to a UI. Waleed wants the UI in **React**.

## 3. Machine and tools (verified)
- Windows 11, VS Code, terminal is PowerShell.
- 32 GB RAM, **no dedicated GPU** (Intel integrated graphics only), about 239 GB free disk. Models run on CPU, so expect modest speed. Prefer the 4b model for development.
- Ollama 0.40.23, running locally. Waleed skipped Ollama sign-in (local use only, no account needed).
- Python 3.12.10, Node v24.13.1, npm 11.8.0, git 2.54.0.windows.1.

### Models already pulled (all show `success`)
| Model | Role |
|---|---|
| `qwen3.5:4b` | fast chat model (default for development) |
| `qwen3.5:9b` | smarter, slower chat model |
| `qwen3-embedding:0.6b` | embedding model for RAG search (not a chat model) |

Note: Qwen 3.5 "thinks" before answering. For API calls consider turning thinking off for speed and clean output.
The coding model was deliberately NOT downloaded.

## 4. Repo and project state
- Local folder: `Documents\wedc-rag-chatbot` (open in VS Code).
- GitHub: https://github.com/Waleed-Murad-03/wedc-rag-chatbot
- Currently contains only `.gitignore` and `README.md` (1 commit). Empty `backend/`, `frontend/`, `data/` folders may exist locally but are not on GitHub yet.
- **The repo is currently PUBLIC**, but Waleed intended it to be **private** (company task). Remind him to switch it to private in GitHub: Settings → General → Danger Zone → Change visibility.
- `.gitignore` already ignores: `__pycache__/`, `venv/`, `.venv/`, `node_modules/`, `dist/`, `.env`, `backend/chroma_db/`.

Planned structure:
```
wedc-rag-chatbot/
├── backend/    Python RAG logic and API
├── frontend/   React chat UI
├── data/       WEDC handbook (the knowledge the bot reads)
├── HANDOVER.md
└── README.md
```

## 5. Architecture (simple version)
```
[React UI]  <->  [Python backend: RAG logic + API]  <->  [Ollama: qwen3.5 + qwen3-embedding]
```
RAG in one line: find the document pieces that match the question, give them to the model with the question, and the model answers from them.

Proposed stack (suggestions, confirm with Waleed in simple terms before locking in):
- Backend: Python, FastAPI + uvicorn, `ollama` Python package, ChromaDB (stores to `backend/chroma_db/`, already git-ignored).
- Frontend: React with Vite.
- Use a virtual environment in `backend/` and a `requirements.txt`.

## 6. The knowledge document (to be written)
- Waleed chose a **fictional** company so the model cannot know the answers from training, which proves RAG is working.
- Company: **Waleed Electricity & Distribution Company (WEDC)**, a made-up UAE-style electricity distribution utility.
- File: `data/wedc_handbook.md` (Markdown, clear headings).
- Planned sections: About WEDC (story, mission, mascot), products (smart meter models with specs and prices), tariffs (price tiers, peak hours, a night discount plan), how smart metering works (meter, comms network, head-end system, billing), customer FAQ, outage and emergency procedures (fake numbers), employee policies, team directory.
- Add deliberately quirky, unguessable facts as test questions (example ideas: a falcon mascot named "Watt", a "Green Thursday" no-elevator rule, a "Night Owl" tariff plan). Keep a short list of test questions with expected answers in `data/test_questions.md`.
- Waleed paused this to do setup first. Do it as the first build step.

## 7. Working rules (important)
1. **Waleed makes every git push himself.** Claude Code must NOT run `git commit` or `git push`. Instead, after each small milestone, give him the exact commands to copy (`git add`, `git commit -m "..."`, `git push`) and explain what each does.
2. Work in **small steps**. After each step: say what was done and why, how to test it, then the git commands. Wait for him before moving on.
3. Beginner-friendly language. No unexplained jargon.
4. Do not install anything or create accounts without telling him first. Never put secrets in the repo.
5. Keep the README polished as the project grows (screenshots, setup steps, how to run).

## 8. Suggested build plan
1. Write `data/wedc_handbook.md` and `data/test_questions.md`. → commit
2. Backend setup: venv, `requirements.txt`, simple script that proves Ollama answers from Python. → commit
3. Ingestion: read the handbook, cut into chunks, embed with `qwen3-embedding:0.6b`, store in ChromaDB. → commit
4. Retrieval and answer: question in, top chunks found, `qwen3.5:4b` answers from them, show sources. Test with the quirky questions. → commit
5. Wrap as a FastAPI endpoint (e.g. `POST /chat`) with CORS enabled for the React dev server. → commit
6. React UI with Vite: clean chat screen, message bubbles, loading state, source display, WEDC branding. → commit
7. Connect UI to backend, test end to end. → commit
8. Final README polish, run instructions, tidy code. Remind about private repo. → commit

## 9. Where we stopped
Setup is finished (Ollama, models, VS Code, GitHub repo). No application code written yet. Next action: step 1 of the build plan.
