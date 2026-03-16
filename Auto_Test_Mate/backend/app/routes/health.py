from __future__ import annotations

from datetime import datetime, timezone

from fastapi import APIRouter

from ..config import settings


router = APIRouter(prefix="/api", tags=["health"])


@router.get("/health")
async def health_check() -> dict:
    return {
        "status": "ok",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "endpoints": [
            "GET /api/health",
            "POST /api/improve",
            "POST /api/ai/improve-prompt",
            "POST /api/ai/generate-testcases",
        ],
        "engines": {
            "gemini": bool(settings.gemini_api_key),
            "groq": bool(settings.groq_api_key),
            "cohere": bool(settings.cohere_api_key),
            "openai": bool(settings.openai_api_key),
            "mock_mode": settings.mock_ai_enabled,
        },
    }
