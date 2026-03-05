# AISCAPE — Setup Guide

## Prerequisites

| Tool | Version | Check |
|---|---|---|
| Python | 3.11+ | `python --version` |
| Node.js | 18+ | `node --version` |
| npm | 9+ | `npm --version` |
| Git | any | `git --version` |

You also need an **Anthropic API key** from [console.anthropic.com](https://console.anthropic.com).

---

## Local development

### 1. Clone the repo

```bash
git clone https://github.com/YOUR_USERNAME/aiscape.git
cd aiscape
```

### 2. Backend

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate it
source venv/bin/activate        # Mac / Linux
venv\Scripts\activate           # Windows (Command Prompt)
.\venv\Scripts\Activate.ps1     # Windows (PowerShell)

# Install dependencies
pip install -r requirements.txt

# Set up environment variables
cp .env.example .env
```

Open `backend/.env` and fill in:
```
ANTHROPIC_API_KEY=sk-ant-...
```

Start the server:
```bash
uvicorn main:app --reload --port 8000
```

Verify:
```
http://localhost:8000/health        → {"status":"ok"}
http://localhost:8000/docs          → Swagger UI
http://localhost:8000/api/trending  → JSON array of stories (takes ~10s first time)
```

---

### 3. Frontend

Open a second terminal (keep the backend running):

```bash
cd frontend

npm install

cp .env.example .env.local
# .env.local defaults to http://localhost:8000 — no changes needed for local dev

npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Common issues

### `ModuleNotFoundError: No module named 'config'`
Python can't find sibling modules. Run the server from the `backend/` directory with:
```bash
cd backend
uvicorn main:app --reload --port 8000
```
Or set the Python path explicitly:
```bash
set PYTHONPATH=.     # Windows
export PYTHONPATH=.  # Mac/Linux
```

### Trending stories returns `[]`
The RSS feeds returned no stories matching the relevance threshold. This occasionally happens if the feeds are slow. Wait 30 seconds and refresh. If it persists, check your internet connection — the backend needs to reach external RSS URLs.

### Chain generation hangs forever
Check the backend terminal for error output. Most common causes:
- `ANTHROPIC_API_KEY` is missing or invalid in `backend/.env`
- A Google News RSS request timed out — the pipeline retries automatically but may take longer

### CORS error in browser console
Your `NEXT_PUBLIC_API_URL` in `frontend/.env.local` doesn't match where the backend is running. Make sure both point to `http://localhost:8000`.

### Grammarly hydration error in console
Not a real error. The Grammarly browser extension injects attributes into the DOM after server render, causing a React hydration mismatch warning. Disable Grammarly on localhost or ignore it — it has no effect on functionality.

---

## Production deployment

### Frontend → Vercel

```bash
cd frontend
npx vercel --prod
```

In Vercel dashboard → Settings → Environment Variables, add:
```
NEXT_PUBLIC_API_URL=https://your-railway-backend.up.railway.app
```

### Backend → Railway

1. Push repo to GitHub
2. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
3. Select your repo, set **Root Directory** to `backend`
4. Railway auto-detects `requirements.txt`
5. Add environment variable: `ANTHROPIC_API_KEY=sk-ant-...`
6. Add start command (if not auto-detected):
   ```
   uvicorn main:app --host 0.0.0.0 --port $PORT
   ```

Before deploying, update `main.py` CORS origins to include your Vercel URL:
```python
allow_origins=[
    "http://localhost:3000",
    "https://aiscape.vercel.app",       # your Vercel domain
    "https://your-custom-domain.com",   # if using custom domain
]
```

---

## Environment variable reference

### `backend/.env`

```bash
# Required
ANTHROPIC_API_KEY=sk-ant-...

# Optional — Neo4j graph layer (not active in v1)
NEO4J_URI=neo4j+s://xxxxxxxx.databases.neo4j.io
NEO4J_USER=neo4j
NEO4J_PASSWORD=your_password

# Optional — CORS (defaults to localhost:3000)
FRONTEND_URL=http://localhost:3000
```

### `frontend/.env.local`

```bash
# Local dev
NEXT_PUBLIC_API_URL=http://localhost:8000

# Production (uncomment and update)
# NEXT_PUBLIC_API_URL=https://your-railway-backend.up.railway.app
```
