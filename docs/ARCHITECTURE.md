# AISCAPE — Architecture

## Overview

AISCAPE is a full-stack web application that takes a trending AI or semiconductor news story and generates a five-dimension analysis constellation — surfacing how that headline connects to markets, geopolitics, manufacturing, silicon design, and AI deployment, each backed by real sourced articles.

---

## High-level data flow

```
[53 RSS Sources]
      │
      ▼
news/fetcher.py          Score + deduplicate → top 20 trending stories
      │
      ▼
GET /api/trending         Served to sidebar on page load
      │
User clicks story
      │
      ▼
GET /api/chain/{id}
      │
      ├── services/article_scraper.py     Scrape trigger article full text
      │
      ├── services/news_search.py         Claude: generate 1 search query per category
      │                                   Google News RSS: fetch 5 candidate articles per category
      │                                   Scrape top article content per category
      │
      ├── agents/connection_builder.py    Claude: TLDR bullets + prose analysis (×5 categories)
      │
      ├── agents/summary_builder.py       Claude: editorial headline + 3-sentence body
      │
      └── Return { nodes, edges, summary }
                │
                ▼
        frontend/components/constellation/
        Constellation.jsx renders the radial SVG graph
```

---

## Backend modules

### `main.py`
FastAPI application. Route handlers only — no business logic. Two active endpoints:
- `GET /api/trending` — returns scored + deduplicated story list
- `GET /api/chain/{story_id}` — runs the full analysis pipeline for one story

### `config.py`
Single source of truth for shared backend constants:
- Anthropic client instance
- `CATEGORIES` dict (5 analysis dimensions with labels, emojis, search hints)
- `SEARCH_FEED` URL template
- `SCRAPER_HEADERS` for article fetching

### `news/fetcher.py`
RSS ingestion pipeline:
- 53 sources across 5 tiers (financial, semiconductor specialist, AI/tech, market, Asia)
- Per-story scoring: `(source_weight × 0.25) + (keyword_score × 0.55) + (recency × 0.20)`
- Hard gate: must contain at least 1 HIGH_RELEVANCE keyword to pass
- Entity cap: no single company (Nvidia, TSMC, Broadcom, etc.) appears more than 3 times in top 20
- Returns top 20 by blended sort score

### `services/article_scraper.py`
Fetches a URL and returns up to 2,500 characters of main body text. Strips scripts, nav, footers. Tries semantic containers (`<article>`, `<main>`) before falling back to all `<p>` tags.

### `services/news_search.py`
Two functions:
- `get_search_queries()` — single Claude Haiku call, returns one optimal Google News search query per category
- `search_articles()` — parses Google News RSS, returns up to 5 article dicts per query

### `agents/connection_builder.py`
Single Claude Haiku call per category. Given the trigger article content and the top related article content, returns:
- `tldr` — 5 punchy analyst-style bullets
- `connection_reason` — 5-6 sentence prose analysis (WSJ/NYT editorial voice)

### `agents/summary_builder.py`
Single Claude Haiku call after all 5 categories are built. Returns `"headline||body"` — a 6-10 word editorial headline and a 3-sentence cross-dimensional summary. Frontend splits on `||`.

### `agents/chain_generator.py`
Orchestrator. Calls the above in sequence, assembles the final graph:
```python
{
  "story_id": str,
  "story_title": str,
  "nodes": [trigger_node, ...5 category_nodes],
  "edges": [...5 edges from trigger to each category],
  "summary": "headline||body",
  "chain_depth": 1
}
```

### `models/schemas.py`
Pydantic models: `TrendingStory`, `ChainResponse`.

---

## Frontend modules

### `app/page.jsx`
Thin shell (~100 lines). Wires the `useStories` hook to all components. Owns `selectedNode`, `panelWidth`, and `showCoach` state. Contains global CSS keyframes and scrollbar styles.

### `hooks/useStories.js`
All data-fetching logic in one place:
- Fetches trending stories on mount
- Handles deep-link restoration (`?story=&node=` query params)
- Exposes `handleStoryClick` for story selection

### `lib/constants.js`
Single source of truth for all shared frontend constants:
- `CATEGORY_STYLES` — color, bg, border, emoji per category
- `COACH_STEPS` — first-run walkthrough step definitions
- `API_URL` — reads from `NEXT_PUBLIC_API_URL` env var

### `lib/utils.js`
Pure utility functions:
- `getStoryBadge()` — regex-based classifier returns EARNINGS / DEAL / POLICY / LAUNCH / ANALYSIS / SUPPLY / HARDWARE badge
- `wrapTitle()` — wraps a title string into fixed-width lines for SVG text rendering

### `components/constellation/Constellation.jsx`
The main radial SVG. Renders:
- Dot grid background with radial fade mask
- Dual orbit rings (inner at R, outer at R×1.65)
- Edges with thickness scaled by article count (1.0–2.5px)
- 5 category nodes with scale, tint, article count pill, hover tooltip
- Center trigger node with title wrap
- "How it works" legend card (HTML overlay, `position: absolute`)
- Staggered entrance animation (nodes pop in one by one, edges fade after)

### `components/constellation/GhostConstellation.jsx`
Empty state rendered before any story is selected. Blurred, desaturated SVG of the 5 nodes with a centered CTA overlay.

### `components/constellation/CanvasLoader.jsx`
Skeleton shown while the chain is generating (~30-60s). Animated placeholder cards at correct positions, progress bar with step labels and percentage, user expectation message.

### `components/panel/DetailPanel.jsx`
Right slide-in panel (340–780px, draggable). Shows:
- Category header with emoji and label
- Share button (copies deep-link URL to clipboard)
- TL;DR — 5 numbered bullets
- "Why This Is Connected" — full prose analysis
- Sources list — article cards with title, source, date, read link

### `components/sidebar/Sidebar.jsx`
Left panel (290px fixed). Contains:
- Logo + mini constellation SVG in header
- Scrollable story list using `StoryCard` sub-component
- Each card shows: story number, badge, date, title, source pill, signal bar

### `components/ui/`
- `FullPageLoader` — initial app load spinner with rotating orbit animation
- `SummaryBar` — editorial headline + body above the canvas, shown after chain loads
- `CoachOverlay` — 3-step first-run walkthrough with spotlight + tooltip card

---

## Claude API usage per chain generation

| Call | Model | Purpose | Approx tokens |
|---|---|---|---|
| Query generation | Haiku | 5 search queries | ~400 in / ~100 out |
| Connection × 5 | Haiku | TLDR + prose per category | ~600 in / ~300 out each |
| Summary | Haiku | Headline + 3-sentence body | ~500 in / ~150 out |

**Total per chain: ~5,000 input tokens + ~1,850 output tokens ≈ $0.002–0.004**

---

## Deployment targets

| Component | Platform | Notes |
|---|---|---|
| Frontend | Vercel | `npm run build`, auto-deploy from GitHub |
| Backend | Railway | Set root to `backend/`, add env vars, auto-detects `requirements.txt` |
