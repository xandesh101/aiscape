"""
AISCAPE Backend — FastAPI application
Route handlers only. All business logic lives in agents/ and services/.
"""

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from typing import Optional
from dotenv import load_dotenv

from models.schemas import TrendingStory, ChainResponse

load_dotenv()

# ── Rate limiter — keyed by IP address ───────────────────────────────────────
limiter = Limiter(key_func=get_remote_address, default_limits=["60/minute"])

app = FastAPI(
    title="AISCAPE API",
    description="News-triggered AI/semiconductor connection map",
    version="0.1.0",
)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "https://aiscape.vercel.app"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root():
    return {"message": "AISCAPE API is running", "version": "0.1.0"}


@app.get("/health")
async def health():
    return {"status": "ok"}


@app.get("/api/trending", response_model=list[TrendingStory])
@limiter.limit("30/minute")
async def get_trending_stories(request: Request):
    from news.fetcher import fetch_trending_stories
    return await fetch_trending_stories()


@app.get("/api/chain/{story_id}")
@limiter.limit("10/minute")        # max 10 chain generations per IP per minute
async def get_chain(
    request: Request,
    story_id: str,
    story_title:   Optional[str] = None,
    story_summary: Optional[str] = None,
    story_url:     Optional[str] = None,
):
    from services.article_scraper import fetch_article_content
    from agents.chain_generator import generate_chain

    # Scrape trigger article for richer context
    trigger_content = fetch_article_content(story_url) if story_url else ""
    content = trigger_content or story_summary or ""

    chain = await generate_chain(story_id, story_title, content)
    if not chain:
        raise HTTPException(status_code=404, detail="Could not generate chain for this story")

    # Inject trigger article URL into trigger node
    if story_url:
        for node in chain["nodes"]:
            if node["id"] == "trigger":
                node["data"]["url"] = story_url

    return chain