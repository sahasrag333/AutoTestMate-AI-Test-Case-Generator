# AutoTestMate

AutoTestMate is a full-stack AI-powered test case generator.

- Backend: FastAPI (Python)
- Frontend: React (Vite + Tailwind CSS)
- AI engines: Gemini Flash/Pro, Groq, Cohere, OpenAI
- Automatic generation fallback: selected engine -> Gemini Flash
- Optional mock mode for local end-to-end testing without external AI quota

## Prerequisites

- Python 3.11+
- Node.js 20+
- npm 9+
- Optional: Docker + Docker Compose

## Project Structure

- `backend/` FastAPI backend
- `frontend/` React frontend
- `docker-compose.yml` full-stack local orchestration

## Setup

### 1. Backend setup

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env` and configure one mode:

- Real AI mode:
  - add valid API key(s)
  - keep `MOCK_AI_ENABLED=false`
- Mock mode (recommended for local verification):
  - set `MOCK_AI_ENABLED=true`
  - API keys can remain empty

Then run backend:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python -m uvicorn app.main:app --host 0.0.0.0 --port 8001 --reload
```

### 2. Frontend setup

```bash
cd frontend
npm install
VITE_API_BASE_URL=http://localhost:8001 npm run dev
```

Frontend URL: `http://localhost:5173`

## Docker Setup

```bash
docker compose up --build
```

Services:

- Backend: `http://localhost:5000`
- Frontend: `http://localhost:5173`

## Environment Variables

Backend (`backend/.env`):

- `GEMINI_API_KEY`
- `GROQ_API_KEY`
- `COHERE_API_KEY`
- `OPENAI_API_KEY`
- `CORS_ORIGIN` (default: `http://localhost:5173`)
- `FRONTEND_URL` (optional)
- `PORT` (default: `5000`)
- `MOCK_AI_ENABLED` (`true`/`false`)

Frontend:

- `VITE_API_BASE_URL` (optional; default `http://localhost:5000`)

## API Endpoints

### `GET /api/health`

Returns status, timestamp, endpoint list, and configured engine availability.

### `POST /api/improve`

Request:

```json
{ "prompt": "As a user, I can reset my password" }
```

Response:

```json
{ "improvedPrompt": "..." }
```

### `POST /api/ai/improve-prompt`

Request:

```json
{ "rawPrompt": "As a user...", "engine": "groq" }
```

Response:

```json
{ "improvedPrompt": "..." }
```

Note: this endpoint intentionally uses Gemini Flash (or mock mode) regardless of selected engine.

### `POST /api/ai/generate-testcases`

Request:

```json
{ "improvedPrompt": "...", "engine": "gemini", "testCaseCount": 5 }
```

Response:

```json
{
  "testCases": [
    {
      "name": "...",
      "description": "...",
      "precondition": "...",
      "steps": ["1 | step description | expected result"]
    }
  ],
  "raw": "...",
  "requestedCount": 5,
  "actualCount": 5,
  "engine": "gemini"
}
```

In mock mode, `engine` is `"mock"`.

## Error Shape

All backend errors return:

```json
{ "error": "Human-readable message", "details": "Technical detail (optional)" }
```

## Testing Steps (Recommended)

### A. Backend smoke tests (Mock mode)

Set `MOCK_AI_ENABLED=true` in `backend/.env`, run backend, then:

```bash
curl -sS http://localhost:5000/api/health
curl -sS -X POST http://localhost:5000/api/improve -H 'Content-Type: application/json' -d '{"prompt":"User can login"}'
curl -sS -X POST http://localhost:5000/api/ai/improve-prompt -H 'Content-Type: application/json' -d '{"rawPrompt":"User can checkout cart"}'
curl -sS -X POST http://localhost:5000/api/ai/generate-testcases -H 'Content-Type: application/json' -d '{"improvedPrompt":"User can login","engine":"groq","testCaseCount":3}'
```

Expected:

- Health returns `status: ok`
- Improve endpoints return `improvedPrompt`
- Generate returns `testCases`, `raw`, `actualCount`, `engine`

### B. Frontend end-to-end

1. Open `http://localhost:5173`
2. Enter prompt on input screen
3. Generate improved prompt
4. Edit improved prompt and confirm generation
5. Verify result screen:
   - edit test case fields
   - reorder steps by drag-and-drop
   - undo/redo shortcuts (`Ctrl/Cmd+Z`, `Ctrl/Cmd+Y` or `Shift+Cmd/Ctrl+Z`)
   - export CSV/PDF/Excel
6. Verify sidebar behavior:
   - collapse/expand
   - load previous chat
   - rename chat

### C. Real AI mode verification

Set `MOCK_AI_ENABLED=false`, provide valid provider keys, and repeat backend/frontend tests.

## Security Note

Do not hardcode API keys in source files. Keep them only in `backend/.env`.
If API keys were exposed in logs, screenshots, commits, or chat history, rotate/revoke them immediately.
Never share terminal output containing live keys.
