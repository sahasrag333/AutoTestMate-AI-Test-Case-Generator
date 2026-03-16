from __future__ import annotations

import logging

from fastapi import APIRouter
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from ..config import settings
from ..parsers.markdown_parser import parse_markdown_to_test_cases
from ..prompts.templates import build_structured_prompt
from ..services.ai_engine import get_engine
from ..services.gemini_service import GeminiService


logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/ai", tags=["generate"])


class GenerateRequest(BaseModel):
    improvedPrompt: str
    engine: str | None = None
    testCaseCount: int | None = None


def _mock_markdown(requirement: str, count: int) -> str:
    blocks = []
    for idx in range(1, count + 1):
        blocks.append(
            f"""**Test Case {idx}: Functional Scenario {idx}**
**Objective:** Verify requirement behavior for scenario {idx}
**Preconditions:** User is authenticated and test data exists
**Test Steps:**
1. **Action:** Open the target feature workflow for "{requirement[:60]}"
   **Expected Result:** The workflow loads successfully with required controls visible
2. **Action:** Execute scenario {idx} with valid and invalid input variants
   **Expected Result:** Valid input succeeds and invalid input shows clear validation feedback"""
        )
    body = "\n\n".join(blocks)
    return f"""## Requirement Overview
This is a mock response for local testing without external AI calls.
The requirement under test is: {requirement}

## Test Case Plan
{body}

**Test Coverage Summary**
- Core feature behavior
- Validation and error handling
- User-visible outcomes"""


def _engine_label(engine_instance) -> str:
    class_name = engine_instance.__class__.__name__
    if class_name == "GeminiService":
        variant = getattr(engine_instance, "model_variant", "flash")
        if variant == "pro":
            return "gemini-pro"
        return "gemini"
    if class_name == "GroqService":
        return "groq"
    if class_name == "CohereService":
        return "cohere"
    if class_name == "OpenAIService":
        return "openai"
    return "gemini"


@router.post("/generate-testcases")
async def generate_testcases(payload: GenerateRequest):
    if not payload.improvedPrompt or not payload.improvedPrompt.strip():
        return JSONResponse(
            status_code=400,
            content={
                "error": "Missing required field: improvedPrompt",
                "details": "Field 'improvedPrompt' must be a non-empty string.",
            },
        )

    if payload.testCaseCount is not None and payload.testCaseCount < 1:
        return JSONResponse(
            status_code=400,
            content={
                "error": "Invalid testCaseCount",
                "details": "testCaseCount must be a positive integer.",
            },
        )

    structured_prompt = build_structured_prompt(
        raw_prompt=payload.improvedPrompt.strip(),
        test_case_count=payload.testCaseCount,
    )

    if settings.mock_ai_enabled:
        requested = payload.testCaseCount if payload.testCaseCount is not None else 3
        requested = max(1, min(requested, 25))
        raw_response = _mock_markdown(payload.improvedPrompt.strip(), requested)
        test_cases = parse_markdown_to_test_cases(raw_response)
        return {
            "testCases": test_cases,
            "raw": raw_response,
            "requestedCount": payload.testCaseCount,
            "actualCount": len(test_cases),
            "engine": "mock",
        }

    selected_engine = (payload.engine or "gemini").strip()
    selected_engine_label = selected_engine.lower() or "gemini"
    engine_used = "gemini"

    raw_response = ""
    try:
        engine_instance = get_engine(selected_engine)
        engine_used = _engine_label(engine_instance)
        raw_response = await engine_instance.generate(structured_prompt)
    except Exception as primary_error:
        logger.warning(
            "Engine '%s' failed; falling back to Gemini Flash: %s",
            selected_engine,
            str(primary_error),
        )
        try:
            raw_response = await GeminiService(model_variant="flash").generate(structured_prompt)
            engine_used = f"gemini ({selected_engine_label} fallback)"
        except Exception as fallback_error:
            logger.error("Generation failed after fallback: %s", str(fallback_error))
            return JSONResponse(
                status_code=500,
                content={
                    "error": "Failed to generate test cases",
                    "details": str(fallback_error),
                },
            )

    test_cases = parse_markdown_to_test_cases(raw_response)

    return {
        "testCases": test_cases,
        "raw": raw_response,
        "requestedCount": payload.testCaseCount,
        "actualCount": len(test_cases),
        "engine": engine_used,
    }
