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

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    const form = new FormData();
    form.append('file', file);
    try {
      const res = await fetch(`${API}/upload`, { method: 'POST', body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Upload failed');
      setDocName(file.name);
      setMessages([
        { role: 'bot', text: `"${file.name}" is ready (${data.chunks} sections). Ask me anything about it.` },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not reach the backend.');
    } finally {
      setUploading(false);
      e.target.value = '';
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
      setMessages((m) => [...m, { role: 'bot', text: 'Could not reach the backend. Is it running?' }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex h-screen flex-col bg-slate-100">
      <header className="flex items-center justify-between bg-gradient-to-r from-indigo-700 to-sky-600 px-6 py-4 text-white shadow">
        <div>
          <h1 className="text-xl font-bold">⚡ WEDC Document Assistant</h1>
          <p className="text-sm text-sky-100">
            {docName ? `Answering only from: ${docName}` : 'Upload a document to begin'}
          </p>
        </div>
        <label className="cursor-pointer rounded-lg bg-white px-4 py-2 text-sm font-semibold text-indigo-700 hover:bg-sky-50">
          {uploading ? 'Processing…' : 'Upload document'}
          <input type="file" accept=".pdf,.md,.txt" className="hidden" onChange={handleUpload} disabled={uploading} />
        </label>
      </header>

      {error && <div className="bg-red-100 px-6 py-2 text-sm text-red-700">{error}</div>}

      <main className="flex-1 space-y-4 overflow-y-auto p-6">
        {messages.length === 0 && (
          <p className="mt-20 text-center text-slate-500">
            Upload a PDF, Markdown or text file. I will answer only from it.
          </p>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-2xl rounded-2xl px-4 py-3 shadow-sm ${
                m.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-800'
              }`}
            >
              <p className="whitespace-pre-wrap">{m.text}</p>
              {m.sources && m.sources.length > 0 && (
                <details className="mt-2 text-xs text-slate-500">
                  <summary className="cursor-pointer">Sources ({m.sources.length})</summary>
                  {m.sources.map((s, j) => (
                    <pre key={j} className="mt-2 whitespace-pre-wrap rounded bg-slate-50 p-2">
                      {s}
                    </pre>
                  ))}
                </details>
              )}
            </div>
          </div>
        ))}
        {loading && <p className="animate-pulse text-slate-500">Thinking…</p>}
        <div ref={endRef} />
      </main>

      <footer className="flex gap-2 border-t bg-white p-4">
        <input
          className="flex-1 rounded-lg border border-slate-300 px-4 py-2 outline-none focus:border-indigo-500 disabled:bg-slate-100"
          placeholder={docName ? 'Ask a question about your document…' : 'Upload a document first'}
          value={input}
          disabled={!docName}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}
        />
        <button
          onClick={send}
          disabled={!docName || loading}
          className="rounded-lg bg-indigo-600 px-6 py-2 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          Send
        </button>
      </footer>
    </div>
  );
}
