# HADOTA free live demo setup

This setup uses a free Python web host and Groq's hosted `qwen/qwen3.8-27b`
inference API. Free tiers have usage limits and may sleep while idle. This is a
portfolio demo configuration, not a production deployment.

## Runtime changes

The web application selects its runtime using `RUNTIME_PROVIDER`. The default
remains local Ollama. Set it to `groq` to use the new HTTPX adapter. The API key
must be stored as a server-side secret and must never be placed in frontend
JavaScript or committed to the repository.

## Deploy

1. Create a free Groq account and generate an API key. Confirm that the free
   account can access `qwen/qwen3.8-27b` and note its current quota.
2. Import this GitHub repository into Vercel on its free Hobby plan. The root
   `main.py` exports the FastAPI app for Vercel's Python runtime.
3. Add `RUNTIME_PROVIDER=groq`, `MODEL_NAME=qwen/qwen3.8-27b`,
   `GROQ_BASE_URL=https://api.groq.com/openai/v1`, and `GROQ_API_KEY` in the
   Vercel project environment variables. Store the API key as a secret.
4. After Vercel assigns the project its HTTPS URL, set `PUBLIC_MODE=true`,
   `COOKIE_SECURE=true`, and `ALLOWED_ORIGINS` to that exact origin (no path or
   trailing slash).
5. Deploy and check `/api/health`, then `/api/ready`, then send a short Arabic
   and English chat prompt.

Vercel Hobby is serverless. HADOTA's current session and rate-limit state lives
in process memory, so multiple concurrent function instances can have separate
session state. Treat this as a low-traffic portfolio demo; reliable multi-user
use needs shared session storage and rate limiting.

Do not enable a paid plan if the requirement is zero spending. Verify the
provider's current free-tier quota in its account console; availability and
quotas can change. Do not expose Ollama's port 11434.

## Local smoke check with the hosted runtime

Set `RUNTIME_PROVIDER=groq`, `MODEL_NAME=qwen/qwen3.8-27b`, and `GROQ_API_KEY`
in the process environment, then launch the web app as usual. Keep the key out
of `.env.example`, source control, screenshots, and browser requests.

The initial Groq adapter supports non-streaming chat completions, JSON object
mode, JSON Schema mode, temperature, top-p, output-token limits, and stop
sequences. Browser streaming remains unavailable. Provider-specific tool-use,
vision, seed, top-k, and Ollama keep-alive controls are not mapped by this
adapter.
