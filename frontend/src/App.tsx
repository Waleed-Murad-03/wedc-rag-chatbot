import { useEffect, useRef, useState } from 'react';

const API = 'http://localhost:8000';

type Message = { role: 'user' | 'bot'; text: string; sources?: string[] };

export function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [docName, setDocName] = useState<string | null>(null);
  const [error, setError] = useState('');
  const endRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  async function uploadFile(file: File) {
    setError('');
    setUploading(true);
    const form = new FormData();
    form.append('file', file);
    try {
      const res = await fetch(`${API}/upload`, { method: 'POST', body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Upload failed');
      setDocName(file.name);
      setMessages([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not reach the backend.');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  async function send() {
    const question = input.trim();
    if (!question || loading || !docName) return;
    setInput('');
    setMessages((m) => [...m, { role: 'user', text: question }]);
    setLoading(true);
    try {
      const res = await fetch(`${API}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question }),
      });
      const data = await res.json();
      setMessages((m) => [...m, { role: 'bot', text: data.answer, sources: data.sources }]);
    } catch {
      setMessages((m) => [
        ...m,
        { role: 'bot', text: 'Could not reach the backend. Is it running?' },
      ]);
    } finally {
      setLoading(false);
    }
  }

  const fileInput = (
    <input
      ref={fileRef}
      type="file"
      accept=".pdf,.md,.txt"
      className="hidden"
      onChange={(e) => e.target.files?.[0] && uploadFile(e.target.files[0])}
    />
  );

  return (
    <div className="flex h-screen flex-col bg-canvas font-sans text-ink">
      {/* Top bar */}
      <header className="flex items-center justify-between border-b border-ink/10 bg-white px-6 py-3">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-white">
            ⚡
          </span>
          <span className="font-semibold">WEDC Assistant</span>
        </div>
        {docName && (
          <div className="flex items-center gap-3">
            <span className="max-w-[240px] truncate rounded-full bg-brand-soft px-3 py-1 font-mono text-xs text-brand-dark">
              📄 {docName}
            </span>
            <button
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="rounded-lg border border-ink/15 px-3 py-1.5 text-sm font-medium hover:bg-canvas"
            >
              {uploading ? 'Processing…' : 'New document'}
            </button>
          </div>
        )}
        {fileInput}
      </header>

      {error && <div className="bg-red-50 px-6 py-2 text-center text-sm text-red-700">{error}</div>}

      {/* Conversation */}
      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto flex min-h-full max-w-3xl flex-col px-4 py-8">
          {!docName ? (
            <div className="my-auto text-center">
              <h1 className="text-3xl font-semibold">Chat with your document</h1>
              <p className="mt-3 text-muted">
                Upload a file and I will answer only from what is inside it.
              </p>
              <button
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="mx-auto mt-8 flex w-full max-w-md flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-brand/40 bg-white px-6 py-10 transition hover:border-brand hover:bg-brand-soft"
              >
                <span className="text-3xl">📄</span>
                <span className="font-semibold text-brand-dark">
                  {uploading ? 'Processing your document…' : 'Click to upload a document'}
                </span>
                <span className="font-mono text-xs text-muted">PDF · MD · TXT</span>
              </button>
            </div>
          ) : messages.length === 0 ? (
            <div className="my-auto text-center">
              <h1 className="text-2xl font-semibold">Document ready</h1>
              <p className="mt-2 text-muted">Ask anything about {docName}.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {messages.map((m, i) =>
                m.role === 'user' ? (
                  <div key={i} className="flex justify-end">
                    <div className="max-w-[80%] whitespace-pre-wrap rounded-3xl bg-white px-5 py-3 shadow-sm ring-1 ring-ink/10">
                      {m.text}
                    </div>
                  </div>
                ) : (
                  <div key={i} className="flex gap-3">
                    <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand text-sm text-white">
                      ⚡
                    </span>
                    <div className="min-w-0 flex-1 pt-1">
                      <p className="whitespace-pre-wrap leading-relaxed">{m.text}</p>
                      {m.sources && m.sources.length > 0 && (
                        <details className="mt-3 text-sm">
                          <summary className="cursor-pointer font-mono text-xs text-muted hover:text-brand">
                            SOURCES ({m.sources.length})
                          </summary>
                          {m.sources.map((s, j) => (
                            <pre
                              key={j}
                              className="mt-2 whitespace-pre-wrap rounded-xl bg-white p-3 font-mono text-xs text-ink/70 ring-1 ring-ink/10"
                            >
                              {s}
                            </pre>
                          ))}
                        </details>
                      )}
                    </div>
                  </div>
                ),
              )}
              {loading && (
                <div className="flex gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand text-sm text-white">
                    ⚡
                  </span>
                  <div className="flex items-center gap-1 pt-3">
                    {[0, 150, 300].map((d) => (
                      <span
                        key={d}
                        className="h-2 w-2 animate-bounce rounded-full bg-brand"
                        style={{ animationDelay: `${d}ms` }}
                      />
                    ))}
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>
          )}
        </div>
      </main>

      {/* Composer */}
      <footer className="px-4 pb-5 pt-2">
        <div className="mx-auto flex max-w-3xl items-end gap-2 rounded-3xl bg-white p-2 pl-5 shadow-md ring-1 ring-ink/10 focus-within:ring-brand">
          <textarea
            rows={1}
            className="max-h-40 flex-1 resize-none bg-transparent py-2.5 outline-none placeholder:text-muted disabled:cursor-not-allowed"
            placeholder={docName ? 'Ask about your document…' : 'Upload a document to start'}
            value={input}
            disabled={!docName}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
          />
          <button
            onClick={send}
            disabled={!docName || loading || !input.trim()}
            aria-label="Send"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-brand text-white transition hover:bg-brand-dark disabled:bg-ink/15"
          >
            ↑
          </button>
        </div>
        <p className="mt-2 text-center font-mono text-[11px] text-muted">
          Answers come only from your uploaded document.
        </p>
      </footer>
    </div>
  );
}
