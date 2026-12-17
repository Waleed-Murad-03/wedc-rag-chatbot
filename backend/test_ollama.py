"""Step 2: prove that Python can talk to Ollama."""
import ollama

MODEL = "qwen3.5:4b"

response = ollama.chat(
    model=MODEL,
    messages=[{"role": "user", "content": "Say hello in one short sentence."}],
    think=False,  # skip the "thinking" phase so the answer is fast and clean
)

print(response["message"]["content"])