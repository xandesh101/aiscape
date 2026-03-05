# AISCAPE

> **One headline. Five dimensions. The full picture.**

AISCAPE takes any trending AI or semiconductor news story and maps it across five structural industry dimensions — Market & Investment, Geopolitics & Trade, Manufacturing & Supply, Silicon & Architecture, and AI Models & Deployment — surfacing the real connections that explain *why* a headline matters.

![AISCAPE Constellation UI](docs/screenshot.png)

---

## What it does

1. **Curates** the top 20 signal-rich stories from 53 global sources (Reuters, WSJ, IEEE Spectrum, SemiAnalysis, Nikkei Asia, and more), scored by relevance and recency
2. **Analyzes** each story through 5 industry lenses using Claude Haiku — finding and reading real supporting articles for each dimension
3. **Visualizes** the connections as a radial constellation — the origin story at the center, five category nodes orbiting it, each backed by sourced articles and a full prose analysis

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14, React 18 |
| Visualization | Custom radial SVG constellation |
| Backend | FastAPI (Python) |
| LLM | Claude Haiku via Anthropic API |
| News ingestion | feedparser + requests + BeautifulSoup |
| Hosting (frontend) | Vercel |
| Hosting (backend) | Railway |

---

## Project structure

```
aiscape/
├── backend/
│   ├── main.py                    # FastAPI routes
│   ├── config.py                  # Anthropic client, CATEGORIES, shared constants
│   ├── requirements.txt
│   ├── .env.example
│   ├── agents/
│   │   ├── chain_generator.py     # Pipeline orchestrator
│   │   ├── connection_builder.py  # TLDR + prose analysis per category
│   │   └── summary_builder.py     # Editorial headline + body
│   ├── services/
│   │   ├── article_scraper.py     # HTTP fetch + BeautifulSoup extraction
│   │   └── news_search.py         # Google News RSS + Claude query generation
│   ├── news/
│   │   └── fetcher.py             # RSS ingestion, scoring, deduplication
│   ├── models/
│   │   └── schemas.py             # Pydantic request/response models
│   └── graph/
│       ├── neo4j_client.py        # Neo4j connection (optional, future use)
│       └── seed_data.py           # Graph seed data
│
├── frontend/
│   ├── app/
│   │   ├── page.jsx               # Root shell — wires all components
│   │   └── layout.jsx
│   ├── components/
│   │   ├── constellation/
│   │   │   ├── Constellation.jsx  # Main SVG radial graph
│   │   │   ├── GhostConstellation.jsx  # Empty state
│   │   │   └── CanvasLoader.jsx   # Skeleton + progress bar
│   │   ├── panel/
│   │   │   └── DetailPanel.jsx    # Right slide-in: TLDR, analysis, sources
│   │   ├── sidebar/
│   │   │   └── Sidebar.jsx        # Story list + StoryCard
│   │   └── ui/
│   │       ├── FullPageLoader.jsx
│   │       ├── SummaryBar.jsx
│   │       └── CoachOverlay.jsx
│   ├── hooks/
│   │   └── useStories.js          # API calls, deep-link, story state
│   ├── lib/
│   │   ├── constants.js           # CATEGORY_STYLES, COACH_STEPS, API_URL
│   │   └── utils.js               # getStoryBadge, wrapTitle
│   ├── .env.example
│   ├── next.config.js
│   └── package.json
│
└── docs/
    ├── ARCHITECTURE.md
    └── SETUP.md
```

---

## Getting started

### Prerequisites

- Python 3.11+
- Node.js 18+
- An [Anthropic API key](https://console.anthropic.com)

### Backend setup

```bash
cd backend

# Create and activate virtual environment
python -m venv venv
source venv/bin/activate        # Mac/Linux
venv\Scripts\activate           # Windows

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY

# Start the server
uvicorn main:app --reload --port 8000
```

Verify it's running:
```
http://localhost:8000/health       → {"status": "ok"}
http://localhost:8000/api/trending → JSON array of 20 stories
http://localhost:8000/docs         → Swagger UI
```

### Frontend setup

```bash
cd frontend

# Install dependencies
npm install

# Configure environment
cp .env.example .env.local
# .env.local already points to http://localhost:8000 by default

# Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## How the pipeline works

```
User clicks story
      │
      ▼
GET /api/chain/{story_id}
      │
      ├─ Scrape trigger article content (article_scraper.py)
      │
      ├─ Ask Claude: "give me one search query per category" (news_search.py)
      │
      ├─ For each of 5 categories:
      │     ├─ Search Google News RSS
      │     ├─ Scrape top article content
      │     └─ Ask Claude: "generate TLDR + prose analysis" (connection_builder.py)
      │
      ├─ Ask Claude: "write editorial headline + summary" (summary_builder.py)
      │
      └─ Return { nodes, edges, summary } → frontend renders constellation
```

Each chain generation makes approximately **7 Claude Haiku calls** (1 query generation + 5 connection analyses + 1 summary). At Haiku pricing this costs roughly **$0.002–0.004 per story**.

---

## Environment variables

### Backend (`backend/.env`)

| Variable | Required | Description |
|---|---|---|
| `ANTHROPIC_API_KEY` | Yes | From [console.anthropic.com](https://console.anthropic.com) |
| `NEO4J_URI` | No | Neo4j Aura URI (graph layer, not active in v1) |
| `NEO4J_USER` | No | Neo4j username |
| `NEO4J_PASSWORD` | No | Neo4j password |
| `FRONTEND_URL` | No | CORS origin (defaults to localhost:3000) |

### Frontend (`frontend/.env.local`)

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Yes | Backend URL (`http://localhost:8000` for local dev) |

---

## Deployment

### Frontend → Vercel

```bash
cd frontend
npx vercel
```

Set `NEXT_PUBLIC_API_URL` to your Railway backend URL in Vercel's environment variables dashboard.

### Backend → Railway

1. Push this repo to GitHub
2. Create a new Railway project → Deploy from GitHub repo
3. Set root directory to `backend/`
4. Add `ANTHROPIC_API_KEY` in Railway's environment variables
5. Railway auto-detects `requirements.txt` and runs `uvicorn main:app --host 0.0.0.0 --port $PORT`

Update `main.py` CORS origins to include your Vercel frontend URL before deploying.

---

## News sources

AISCAPE ingests from 53 sources across five tiers:

- **Tier 1** — Reuters, WSJ, FT, NYT, CNBC, Barrons
- **Tier 2** — SemiEngineering, IEEE Spectrum, EE Times, DigiTimes, SemiWiki, AnandTech
- **Tier 3** — VentureBeat AI, TechCrunch AI, Ars Technica, MIT Tech Review, Wired
- **Tier 4** — Yahoo Finance, MarketWatch, Seeking Alpha
- **Tier 5** — Nikkei Asia, Korea Economic Daily, Focus Taiwan, SCMP, Rest of World
- **Newsletters** — SemiAnalysis, Fabricated Knowledge, Asianometry, State of AI, Chip Letter

Stories are scored by source authority (weight 0.85–1.0), keyword relevance (AI + semiconductor terms), and recency. No single company appears more than 3 times in the top 20.

---

## License

MIT — see [LICENSE](LICENSE)
