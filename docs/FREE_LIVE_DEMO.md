# HADOTA public demo and local runtime

**Live app:** [https://hadota-ai.vercel.app/](https://hadota-ai.vercel.app/)

HADOTA keeps its original local Ollama workflow and also has a public Vercel deployment. The two modes share the FastAPI application and typed runtime boundary, but use different inference providers and output budgets.

| | Local development | Public demo |
|---|---|---|
| Host | User's computer | Vercel Hobby project |
| Inference | Ollama on `127.0.0.1:11434` | Groq hosted API |
| Model name | `qwen3.8:27b` | `qwen/qwen3.8-27b` |
| Output budget | `MAX_NEW_TOKENS=512` by default | `MAX_NEW_TOKENS=2048` in Vercel Production |
| Continuation action | Available when a generation ends at its token limit | Hidden; public chat presents one completed response |
| Conversation state | Temporary in-memory session per tab | Temporary in-memory state per Vercel function instance |

The generation schemas accept output budgets up to 4096 tokens. The hosted demo uses 2048; unusually long responses may still reach that limit. Local Ollama keeps its continuation workflow because local inference has different resource and latency constraints.

## Public runtime configuration

Vercel holds provider configuration as project environment variables. The live project uses these names:

- `RUNTIME_PROVIDER=groq`
- `MODEL_NAME=qwen/qwen3.8-27b`
- `GROQ_BASE_URL` for the OpenAI-compatible Groq endpoint
- `GROQ_API_KEY` stored as a secret
- `PUBLIC_MODE=true`
- `COOKIE_SECURE=true`
- `ALLOWED_ORIGINS` set to the exact public HADOTA origin
- `MAX_NEW_TOKENS=2048`

Never put `GROQ_API_KEY` in frontend code, `.env.example`, screenshots, logs, or source control. The browser makes requests to HADOTA; the backend calls Groq.

The demo uses the Vercel Hobby and Groq free-tier configuration. Free quotas, model access, and hosting limits can change. Do not enable a paid plan if the requirement is to avoid spending; check each provider's current account limits before relying on sustained traffic.

## Local Ollama setup

For the local runtime, keep the default provider settings, install Ollama, and make `qwen3.8:27b` available locally. Follow the [`Run locally`](../README.md#run-locally) section in the root README. Never expose Ollama's port `11434` directly to the public internet.

## Conversation, output, and speech behavior

- Each page load starts a fresh anonymous session. Conversation history is temporary and isolated by the session identifier.
- Vercel serverless instances can have separate in-memory session and rate-limit state. This deployment is a low-traffic portfolio demo; reliable multi-instance use needs shared storage and shared rate limiting.
- The browser chat uses completed request/response calls rather than streamed tokens.
- The public UI hides the continuation action and uses the larger hosted output budget. Local Ollama retains continuation when generation stops at its limit.
- The microphone uses browser speech recognition when available. Its language follows the Arabic/English interface selection; the recognized text is placed in the composer and sent. Browser support, language availability, and microphone permissions vary. HADOTA's backend receives the resulting text rather than an audio recording; speech recognition may be handled by the browser's provider.
- The regular text composer remains available when speech recognition is unsupported or microphone permission is denied.

## Readiness checks

The web app exposes:

- `GET /api/health` for application liveness.
- `GET /api/ready` for configured runtime/model readiness.

Readiness confirms the configured runtime can be reached; it is not a guarantee of free-tier capacity, response quality, uptime, or production readiness.
