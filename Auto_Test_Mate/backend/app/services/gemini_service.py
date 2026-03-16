from __future__ import annotations

import asyncio
import logging
from dataclasses import dataclass

try:
    from google import genai
except ImportError:  # pragma: no cover - environment-dependent import
    genai = None

from ..config import settings
from .ai_engine import AIEngine


logger = logging.getLogger(__name__)


@dataclass
class GeminiServiceError(Exception):
    message: str
    details: str

    def __str__(self) -> str:
        return self.message


class GeminiService(AIEngine):
    def __init__(self, model_variant: str = "flash") -> None:
        self.model_variant = (model_variant or "flash").strip().lower()
        if self.model_variant == "pro":
            self.model_name = "gemini-2.0-flash-thinking-exp"
        else:
            self.model_name = "gemini-2.0-flash"

    async def generate(self, prompt: str) -> str:
        if not settings.gemini_api_key:
            raise GeminiServiceError(
                "Gemini API key is not configured.",
                "Set GEMINI_API_KEY in backend/.env and restart backend.",
            )
        if genai is None:
            raise GeminiServiceError(
                "Gemini SDK is not installed.",
                "Install backend dependencies again: pip install -r requirements.txt",
            )

        logger.info("Calling Gemini API with model '%s'.", self.model_name)
        return await asyncio.to_thread(self._generate_sync, prompt)

    def _generate_sync(self, prompt: str) -> str:
        try:
            client = genai.Client(api_key=settings.gemini_api_key)
            response = client.models.generate_content(
                model=self.model_name,
                contents=prompt,
            )
            text = (getattr(response, "text", None) or "").strip()
            if text:
                return text
            raise GeminiServiceError(
                "Gemini returned an empty response.",
                "The provider call succeeded but did not include generated text.",
            )
        except GeminiServiceError:
            raise
        except Exception as exc:
            message, details = self._translate_error(exc)
            logger.error("Gemini request failed: %s", details)
            raise GeminiServiceError(message, details) from exc

    @staticmethod
    def _translate_error(exc: Exception) -> tuple[str, str]:
        raw = str(exc)
        lowered = raw.lower()

        if "429" in raw or "quota exceeded" in lowered or "rate" in lowered:
            return (
                "Gemini quota/rate limit reached.",
                (
                    "Gemini rejected the request due to quota or rate limit. "
                    "Verify billing/usage limits for model gemini-2.0-flash and retry."
                ),
            )
        if "401" in raw or "403" in raw or "permission" in lowered or "unauthorized" in lowered:
            return (
                "Gemini authentication failed.",
                "Check GEMINI_API_KEY value and project permissions, then retry.",
            )
        if "timeout" in lowered or "timed out" in lowered:
            return (
                "Gemini request timed out.",
                "Provider call timed out. Retry once, then verify network stability.",
            )
        return (
            "Gemini request failed.",
            raw,
        )
