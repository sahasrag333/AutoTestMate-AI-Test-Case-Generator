from __future__ import annotations

import logging

from fastapi import APIRouter
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from ..config import settings
from ..services.ai_engine import get_engine
from ..services.gemini_service import GeminiService, GeminiServiceError


logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api", tags=["improve"])


class ImproveRequest(BaseModel):
    prompt: str


class AIImproveRequest(BaseModel):
    rawPrompt: str
    engine: str | None = None


def _mock_improved_prompt(raw: str) -> str:
    text = raw.strip()
    return (
        "Improved Requirement:\n"
        f"- Feature Scope: {text}\n"
        "- Functional Expectations: Validate happy path, boundary input handling, and user-facing errors.\n"
        "- Assumptions: User has valid access and required preconditions are met.\n"
        "- Acceptance: System responses are deterministic and observable."
    )


def _engine_label(engine_instance) -> str:
    class_name = engine_instance.__class__.__name__
    if class_name == "GeminiService":
        variant = getattr(engine_instance, "model_variant", "flash")
        return "gemini-pro" if variant == "pro" else "gemini"
    if class_name == "GroqService":
        return "groq"
    if class_name == "CohereService":
        return "cohere"
    if class_name == "OpenAIService":
        return "openai"
    return "gemini"


@router.post("/improve")
async def improve_prompt_legacy(payload: ImproveRequest):
    if not payload.prompt or not payload.prompt.strip():
        return JSONResponse(
            status_code=400,
            content={"error": "Missing required field: prompt", "details": "Field 'prompt' must be a non-empty string."},
        )

    prompt = f'Please improve this user story or requirement:\n\n"{payload.prompt.strip()}"'
    if settings.mock_ai_enabled:
        return {"improvedPrompt": _mock_improved_prompt(payload.prompt)}

    try:
        improved = await GeminiService(model_variant="flash").generate(prompt)
        return {"improvedPrompt": improved}
    except GeminiServiceError as exc:
        logger.error("Prompt improvement failed: %s", exc.details)
        return JSONResponse(
            status_code=500,
            content={"error": exc.message, "details": exc.details},
        )
    except Exception as exc:
        logger.error("Prompt improvement failed: %s", str(exc))
        return JSONResponse(
            status_code=500,
            content={"error": "Failed to improve prompt", "details": "Unexpected server error during Gemini call."},
        )


@router.post("/ai/improve-prompt")
async def improve_prompt(payload: AIImproveRequest):
    if not payload.rawPrompt or not payload.rawPrompt.strip():
        return JSONResponse(
            status_code=400,
            content={
                "error": "Missing required field: rawPrompt",
                "details": "Field 'rawPrompt' must be a non-empty string.",
            },
        )

    prompt = f'Please improve this user story or requirement:\n\n"{payload.rawPrompt.strip()}"'
    if settings.mock_ai_enabled:
        return {"improvedPrompt": _mock_improved_prompt(payload.rawPrompt)}

    selected_engine = (payload.engine or "gemini").strip()
    try:
        engine_instance = get_engine(selected_engine)
        improved = await engine_instance.generate(prompt)
        return {"improvedPrompt": improved, "engine": _engine_label(engine_instance)}
    except GeminiServiceError as exc:
        logger.error("AI improve-prompt request failed: %s", exc.details)
        return JSONResponse(
            status_code=500,
            content={"error": exc.message, "details": exc.details},
        )
    except Exception as exc:
        logger.error("AI improve-prompt request failed: %s", str(exc))
        return JSONResponse(
            status_code=500,
            content={
                "error": f"Failed to improve prompt using {selected_engine.lower()}",
                "details": str(exc),
            },
        )
