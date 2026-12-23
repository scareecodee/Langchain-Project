# Talk to your PDF

A lightweight Retrieval-Augmented Generation (RAG) web application that lets you upload any PDF and ask natural-language questions about its contents. Answers are grounded in the document, with page-level source citations.

Built with **FastAPI**, **LangChain**, **Gemini embeddings**, and **Groq LLM** — no local models, no GPU required.

## Features

- Upload any PDF via drag-and-drop or file picker
- Automatic text extraction, chunking, and vector indexing
- Natural-language Q&A grounded strictly in the uploaded document
- Page-level source citations for every answer
- Clean, responsive HTML frontend served by FastAPI
- Runs on Render's free tier (API-based embeddings + LLM)

## Architecture

```
PDF Upload → PyPDFLoader → RecursiveCharacterTextSplitter
         → Gemini Embeddings → FAISS Vector Store
         → Retriever → Groq LLM → Answer + Sources
```

| Layer | Technology |
|---|---|
| Backend | FastAPI + Uvicorn |
| Frontend | Vanilla HTML / CSS / JS |
| PDF Loading | `PyPDFLoader` (pypdf) |
| Chunking | `RecursiveCharacterTextSplitter` (tiktoken) |
| Embeddings | Google `gemini-embedding-001` |
| Vector Store | FAISS (in-memory) |
| LLM | Groq `openai/gpt-oss-120b` |
| Chain | `RetrievalQA` (langchain-classic) |

## Project Structure

```
.
├── app/
│   ├── main.py                  # FastAPI entry point
│   ├── config.py                # env vars, constants
│   ├── models.py                # Pydantic schemas
│   ├── routes/
│   │   ├── upload_router.py     # POST /api/upload
│   │   └── query_router.py      # POST /api/query
│   └── services/
│       ├── loader.py            # PDF loading
│       ├── splitter.py          # text splitting
│       ├── embeddings.py        # Gemini embeddings
│       ├── vectorstore.py       # FAISS build/retrieve
│       └── chain.py             # RAG chain construction
├── static/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── data/uploads/                # uploaded PDFs (ephemeral)
├── requirements.txt
├── render.yaml
└── README.md
```

## Requirements

- Python 3.11+
- Google AI Studio API key (for Gemini embeddings)
- Groq API key (for LLM inference)

Both keys are free to obtain:
- Gemini: https://aistudio.google.com/apikey
- Groq: https://console.groq.com/keys

## Local Setup

```bash
# 1. Clone
git clone https://github.com/<your-username>/pdf-rag-app.git
cd pdf-rag-app

# 2. Create virtual environment
python -m venv .venv
source .venv/bin/activate        # Linux/macOS
# .venv\Scripts\activate         # Windows

# 3. Install dependencies
pip install -r requirements.txt

# 4. Configure environment
cp .env.example .env
# Edit .env and fill in:
#   GEMINI_API_KEY=your_key
#   GROQ_API_KEY=your_key

# 5. Run
uvicorn app.main:app --reload --port 8000
```

Open http://localhost:8000, upload a PDF, and start asking questions.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | Serves the frontend |
| `POST` | `/api/upload` | Upload and index a PDF (`multipart/form-data`, field `file`) |
| `POST` | `/api/query` | Ask a question (`{"question": "..."}`) |
| `GET` | `/health` | Health check |

### Example

```bash
# Upload
curl -X POST http://localhost:8000/api/upload \
  -F "file=@report.pdf"

# Query
curl -X POST http://localhost:8000/api/query \
  -H "Content-Type: application/json" \
  -d '{"question": "What is an inverted index?"}'
```

Response:

```json
{
  "answer": "An inverted index maps vocabulary terms directly to document IDs and frequencies...",
  "sources": [
    {"page": 5, "content": "An inverted index maps vocabulary terms directly to document IDs..."}
  ]
}
```

## Deployment on Render

1. Push this repository to GitHub.
2. In Render Dashboard → **New +** → **Web Service**, connect the repo.
3. Set:
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
4. Add environment variables in **Environment**:
   - `GEMINI_API_KEY`
   - `GROQ_API_KEY`
5. Deploy.

Alternatively, commit the included `render.yaml` and Render will pick it up automatically.

### Free Tier Notes

- **512 MB RAM** — sufficient, since embeddings and LLM are API-based
- **Cold start** — service sleeps after 15 min inactivity; first request takes ~1 min
- **Ephemeral filesystem** — uploaded PDFs and the FAISS index are lost on restart. Users must re-upload after a cold start.
- **Keep-alive** — optionally ping `/health` every 10–14 minutes from an uptime monitor (e.g. UptimeRobot) to prevent sleeping

## Configuration

Environment variables (see `app/config.py`):

| Variable | Required | Purpose |
|---|---|---|
| `GEMINI_API_KEY` | Yes | Gemini embeddings |
| `GROQ_API_KEY` | Yes | Groq LLM |

Tunable constants in `app/config.py`:

| Constant | Default | Meaning |
|---|---|---|
| `CHUNK_SIZE` | `256` | Tokens per chunk |
| `CHUNK_OVERLAP` | `32` | Overlap between chunks |
| `RETRIEVER_K` | `2` | Number of chunks retrieved per query |

## Limitations

- Single-document at a time — uploading a new PDF replaces the previous index
- In-memory FAISS — no persistence across restarts
- No authentication — intended for personal/demo use
- Retrieval is top-2 chunks — increase `RETRIEVER_K` for broader context

## License

MIT