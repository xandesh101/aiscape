# Contributing to AISCAPE

Thanks for your interest. This doc explains how the codebase is organized so you can find the right file quickly and make changes confidently.

---

## Where things live — quick reference

### Frontend

| What you want to change | File |
|---|---|
| Category colors, emojis, coach step copy | `frontend/lib/constants.js` |
| Story badge logic (EARNINGS, DEAL, etc.) | `frontend/lib/utils.js` |
| API calls, story fetch, deep-link handling | `frontend/hooks/useStories.js` |
| SVG constellation — nodes, edges, tooltips, legend | `frontend/components/constellation/Constellation.jsx` |
| Empty state before story is selected | `frontend/components/constellation/GhostConstellation.jsx` |
| Skeleton loader while chain generates | `frontend/components/constellation/CanvasLoader.jsx` |
| Right panel — TLDR, analysis, sources | `frontend/components/panel/DetailPanel.jsx` |
| Left sidebar and story cards | `frontend/components/sidebar/Sidebar.jsx` |
| First-run walkthrough | `frontend/components/ui/CoachOverlay.jsx` |
| Initial app spinner | `frontend/components/ui/FullPageLoader.jsx` |
| Editorial summary bar above canvas | `frontend/components/ui/SummaryBar.jsx` |
| Page layout / component wiring only | `frontend/app/page.jsx` |

### Backend

| What you want to change | File |
|---|---|
| Anthropic client, category definitions | `backend/config.py` |
| HTML article scraping | `backend/services/article_scraper.py` |
| Google News search, Claude query generation | `backend/services/news_search.py` |
| TLDR bullets + prose analysis prompt | `backend/agents/connection_builder.py` |
| Summary bar headline + body prompt | `backend/agents/summary_builder.py` |
| Pipeline orchestration | `backend/agents/chain_generator.py` |
| RSS sources, relevance scoring, entity cap | `backend/news/fetcher.py` |
| API routes | `backend/main.py` |
| Pydantic models | `backend/models/schemas.py` |

---

## Development setup

See [docs/SETUP.md](docs/SETUP.md) for full local dev instructions.

---

## Making changes

1. **Fork** the repo and create a branch: `git checkout -b feature/your-feature-name`
2. Make your changes in the appropriate module (see table above)
3. Test locally — backend at `localhost:8000`, frontend at `localhost:3000`
4. Commit with a clear message: `git commit -m "feat: add X"` or `fix: correct Y"`
5. Open a pull request with a short description of what changed and why

---

## Conventions

- **No secrets in commits** — `backend/.env` and `frontend/.env.local` are gitignored. Never hardcode API keys.
- **One concern per file** — if a file is doing two jobs, split it before adding a third
- **Constants in `lib/constants.js`** — any value used in more than one frontend component belongs there, not inline
- **Backend imports from `config.py`** — never re-declare the Anthropic client or CATEGORIES dict in a module; import from `config`
- **Prompts stay in their agent file** — connection prompts live in `connection_builder.py`, summary prompts in `summary_builder.py`. Don't move them to `chain_generator.py`

---

## Adding a new news source

Open `backend/news/fetcher.py` and add an entry to the `SOURCES` list:

```python
{"url": "https://example.com/rss", "name": "Source Name", "weight": 0.90},
```

Weight guide:
- `1.0` — Tier 1 financial / major wire (Reuters, WSJ, FT)
- `0.95` — Semiconductor specialist (SemiEngineering, IEEE Spectrum)
- `0.90` — Reputable tech / market (MIT Tech Review, MarketWatch)
- `0.85` — Broader tech (The Verge, Ars Technica)

---

## Adjusting the entity cap

To change how many times one company can appear in the trending list, edit `backend/news/fetcher.py`:

```python
MAX_PER_ENTITY = 3   # increase or decrease as needed
```

To add a new company to the cap list, add it to `ENTITY_KEYWORDS` in the same file.

---

## Questions

Open an issue on GitHub.
