# AI Policy & Product Helper

A local-first **Policy & Product Helper** built with RAG (Retrieval-Augmented Generation). Ingest company policy documents, ask natural language questions, and get cited answers grounded in your actual policies.

Built with **FastAPI** · **Next.js** · **Qdrant** · **OpenRouter (GPT-4o-mini)**

---

## Setup & Installation

### Prerequisites
Make sure you have these installed on your machine:
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) — required
- [Git](https://git-scm.com/) — to clone the repo
- No Python or Node.js needed — Docker handles everything!

### Step 1 - Clone the repository
```bash
git clone https://github.com/devyang97/ai-policy-helper-starter-pack.git
cd ai-policy-helper-starter-pack
```

### Step 2 — Set up environment
```bash
# Copy environment file
cp .env.example .env
```
The `.env.example` already contains all required variables with sensible defaults.
For development, keep `LLM_PROVIDER=stub` (no API key needed).
For demo with real AI answers, set `LLM_PROVIDER=openrouter` and add your `OPENROUTER_API_KEY`.


### Step 3 - Start Docker Desktop
Open Docker Desktop and wait for **"Engine running"** to appear in the bottom left.


### Step 4 - Build and run
```bash
# Start all services
docker compose up --build
```
First build takes 3–5 minutes.


### Step 5 - Open the app
```bash
# Open browser
open http://localhost:3000
```
Then click **"Ingest docs"** in the Admin panel, and start asking questions.

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000/docs |
| Qdrant UI | http://localhost:6333/dashboard |


### Step 6 - Ingest documents
Click **"Ingest docs"** in the Admin panel to load all policy documents into Qdrant.
Result should show: `✓ 6 docs · 12 chunks indexed`


### Step 7 — Ask questions!(Acceptance Checks)
Try these in the chat:
- *"Can a customer return a damaged blender after 20 days?"*
- *"What's the shipping SLA to East Malaysia for bulky items?"*

---

## How to Run Without Docker (optional)

**Backend:**
```bash
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000 --app-dir backend
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
# open http://localhost:3000
```
---

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     Browser                             │
│              http://localhost:3000                      │
└──────────────────────┬──────────────────────────────────┘
                       │ HTTP (same origin)
                       ▼
┌─────────────────────────────────────────────────────────┐
│              Next.js Frontend (port 3000)               │
│                                                         │
│  ┌─────────────────┐    ┌──────────────────────────┐    │
│  │   AdminPanel    │    │         Chat             │    │
│  │  - Ingest docs  │    │  - Send questions        │    │
│  │  - Metrics grid │    │  - Show AI answers       │    │
│  │  - Stack info   │    │  - Citation chips        │    │
│  └─────────────────┘    └──────────────────────────┘    │
│                                                         │
│  next.config.js rewrites: /api/* → backend:8000/api/*   │
└──────────────────────┬──────────────────────────────────┘
                       │ REST API (Docker network)
                       ▼
┌─────────────────────────────────────────────────────────┐
│              FastAPI Backend (port 8000)                │
│                                                         │
│  POST /api/ingest    POST /api/ask                      │
│  GET  /api/metrics   GET  /api/health                   │
│                                                         │
│  ┌──────────────────────────────────────────────────┐   │
│  │                  RAG Pipeline                    │   │
│  │                                                  │   │
│  │  Documents → Chunker → LocalEmbedder → Qdrant    │   │
│  │                                                  │   │
│  │  Query → Embed → Retrieve → LLM → Answer+Cites   │   │
│  └──────────────────────────────────────────────────┘   │
│                                                         │
└────────────┬──────────────────────────┬─────────────────┘
             │ qdrant-client SDK        │ OpenRouter API
             ▼                          ▼
┌────────────────────┐    ┌─────────────────────────────┐
│   Qdrant (6333)    │    │   GPT-4o-mini via           │
│   Vector DB        │    │   OpenRouter                │
│   - policy_helper  │    │   (demo mode only)          │
│     collection     │    │   (LLM_PROVIDER=openrouter) │
└────────────────────┘    └─────────────────────────────┘

```

### RAG Flow

```
1. INGEST
   /data/*.md files
        │
        ▼
   Section splitter (by markdown headings)
        │
        ▼
   Chunk text (700 tokens, 80 overlap)
        │
        ▼
   LocalEmbedder (hash-based, 384-dim, deterministic)
        │
        ▼
   Qdrant upsert (UUID point IDs)

2. QUERY
   User question
        │
        ▼
   Embed query → 384-dim vector
        │
        ▼
   Qdrant cosine similarity search (top-k=4)
        │
        ▼
   Retrieved chunks + metadata (title, section)
        │
        ▼
   LLM prompt (question + context chunks)
        │
        ▼
   Answer + citations (title + section)
```

---

## Project Structure

```
ai-policy-helper-starter-pack/
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI app + 4 endpoints
│   │   ├── settings.py      # Pydantic settings from env
│   │   ├── rag.py           # Embedder, vector stores, LLMs, RAG engine
│   │   ├── models.py        # Pydantic request/response models
│   │   ├── ingest.py        # Doc loader, section splitter, chunker
│   │   ├── __init__.py      # makes "app" importable 
│   │   └── tests/
│   │       ├── conftest.py  # pytest fixtures
│   │       ├── test_api.py  # 5 integration tests
│   │       └── __init__.py  # makes "app.tests" importable
│   ├── requirements.txt
│   ├── pytest.ini
│   └── Dockerfile
├── frontend/
│   ├── app/
│   │   ├── page.tsx         # Sidebar + chat layout
│   │   ├── layout.tsx       # Root layout + metadata
│   │   ├── globals.css      # Full design system
│   │   └── api/[...path]/
│   │       └── route.ts     # API proxy (CORS bypass)
│   ├── components/
│   │   ├── Chat.tsx         # Chat UI + citation chips
│   │   └── AdminPanel.tsx   # Ingest + metrics + stack info
│   ├── lib/api.ts           # Typed fetch wrappers
│   ├── next.config.js       # Rewrites to backend
│   ├── package-lock.json
│   ├── package.json         # devDependencies add-on
│   ├── node-modules/        # remain unchange
│   └── Dockerfile
├── data/                    # 6 policy markdown docs
├── docker-compose.yml       # backend: qdrant: condition: service_healthy changed to service_started because Docker image doesnt have curl or wget installed, it cause healthcheck fail always.
├── .env.example             # The actual API key is in real .env file
└── Makefile
```

---

## Switching LLMs

### Default — Stub (offline, no key needed)
```env
LLM_PROVIDER=stub
```
Deterministic responses for development and testing.

### OpenRouter (GPT-4o-mini)
```env
LLM_PROVIDER=openrouter
OPENROUTER_API_KEY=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
LLM_MODEL=openai/gpt-4o-mini
```

### Vector Store
```env
VECTOR_STORE=qdrant   # default — persistent
VECTOR_STORE=memory   # in-memory fallback
```

---

## API Reference

### `POST /api/ingest`
Loads all `.md` files from `/data`, chunks them, embeds and stores in Qdrant.

**Response:**
```json
{ "indexed_docs": 6, "indexed_chunks": 12 }
```

### `POST /api/ask`
```json
{ "query": "Can a customer return a damaged blender after 20 days?", "k": 4 }
```

**Response:**
```json
{
  "query": "...",
  "answer": "...",
  "citations": [{ "title": "Returns_and_Refunds.md", "section": "Conditions" }],
  "chunks": [{ "title": "...", "section": "...", "text": "..." }],
  "metrics": { "retrieval_ms": 12.4, "generation_ms": 840 }
}
```

### `GET /api/metrics`
Returns latency averages, doc/chunk counts, model info.

### `GET /api/health`
```json
{ "status": "ok" }
```

---

## Tests

```bash
# Run inside Docker
docker compose run --rm backend pytest -q

# Expected output
# 5 passed in 1.35s
```

Tests cover:
- Health endpoint
- Ingest returns correct doc/chunk counts
- Ask returns answer + citations + chunks
- Blender question cites Returns and Warranty docs
- Metrics endpoint returns all expected fields

---

## Trade-offs

### Decisions Made

**Local hash-based embeddings** — Used a deterministic pseudo-embedding (`LocalEmbedder`) for zero external dependencies in dev/test mode. Retrieval works correctly for stub mode but won't match semantic meaning like a real model (e.g. `sentence-transformers`) would. Chosen to keep the app fully offline by default.

**In-memory fallback** — If Qdrant is unreachable, the app falls back to an in-memory vector store. Data is lost on restart. Acceptable for a demo; not for production.

**No streaming** — The `/api/ask` endpoint waits for the full LLM response before returning. Streaming would reduce perceived latency significantly for longer answers.

**Single-turn chat** — Each question is answered independently with no conversation history passed to the LLM. Multi-turn context would improve answer quality for follow-up questions.

**Next.js proxy for CORS** — Rather than configuring CORS headers on the backend (which had issues with `allow_credentials + wildcard origin`), a Next.js rewrite rule proxies all `/api/*` requests to the backend via Docker's internal network. Clean, zero-config, and avoids browser CORS entirely.

**UUID point IDs for Qdrant** — Qdrant requires integer or UUID point IDs. The original SHA256 hex hash was converted to a deterministic UUID5, preserving deduplication while satisfying Qdrant's format requirements.

---

## What I'd Ship Next

- **Real embeddings** — Replace `LocalEmbedder` with `sentence-transformers` (`all-MiniLM-L6-v2`) for accurate semantic search. This would significantly improve retrieval relevance.

- **Streaming responses** — Use Server-Sent Events (SSE) from FastAPI and stream token-by-token to the frontend for better perceived performance.

- **Reranking (MMR)** — Add Maximal Marginal Relevance reranking to reduce redundant chunks and improve answer diversity.

- **File upload** — Extend the Admin panel to let users upload their own `.md` or `.pdf` policy documents via drag-and-drop.

- **PDPA/PII masking** — Add a guardrail layer that strips Malaysian IC numbers, phone numbers, and email addresses from LLM context before sending, ensuring compliance with Malaysia's Personal Data Protection Act.

- **Persistent metrics** — Move in-memory counters to Redis or PostgreSQL so metrics survive container restarts.

- **Conversation memory** — Pass recent chat history to the LLM so follow-up questions get contextually relevant answers.

- **Eval script** — Add a small offline evaluation script that scores retrieval precision against a golden Q&A set from the policy docs.

---

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `LLM_PROVIDER` | `stub` | `stub` or `openrouter` |
| `OPENROUTER_API_KEY` | — | Required for OpenRouter mode |
| `LLM_MODEL` | `openai/gpt-4o-mini` | Model string for OpenRouter |
| `VECTOR_STORE` | `qdrant` | `qdrant` or `memory` |
| `COLLECTION_NAME` | `policy_helper` | Qdrant collection name |
| `EMBEDDING_MODEL` | `local-384` | Embedding model identifier |
| `CHUNK_SIZE` | `700` | Token chunk size |
| `CHUNK_OVERLAP` | `80` | Token overlap between chunks |
| `DATA_DIR` | `/app/data` | Path to policy documents |
