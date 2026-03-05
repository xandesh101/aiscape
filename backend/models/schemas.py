"""
AISCAPE — Pydantic request/response schemas
"""

from pydantic import BaseModel
from typing import Optional


class TrendingStory(BaseModel):
    id: str
    title: str
    source: str
    url: str
    summary: Optional[str] = None
    published_at: str
    relevance_score: float


class ChainResponse(BaseModel):
    story_id: str
    story_title: str
    nodes: list
    edges: list
    summary: str
    chain_depth: int
