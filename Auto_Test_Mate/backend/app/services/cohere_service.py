from __future__ import annotations

import asyncio
import logging

import cohere

from ..config import settings
from .ai_engine import AIEngine


logger = logging.getLogger(__name__)


class CohereService(AIEngine):
    def __init__(self) -> None:
        # Use active, versioned model IDs; aliases like "command"/"command-r" were retired.
        self.model_candidates = [
            "command-r7b-12-2024",
            "command-r-08-2024",
            "command-r-plus-08-2024",
            "command-a-03-2025",
        ]
        self.model_name = self.model_candidates[0]

    async def generate(self, prompt: str) -> str:
        if not settings.cohere_api_key:
            raise RuntimeError("Cohere API key is not configured.")

        logger.info("Calling Cohere API with model candidates: %s", ", ".join(self.model_candidates))
        return await asyncio.to_thread(self._generate_sync, prompt)

    def _generate_sync(self, prompt: str) -> str:
        last_exception: Exception | None = None

        for model_name in self.model_candidates:
            try:
                if hasattr(cohere, "ClientV2"):
                    client = cohere.ClientV2(api_key=settings.cohere_api_key)
                    response = client.chat(
                        model=model_name,
                        messages=[{"role": "user", "content": prompt}],
                        temperature=0.3,
                        max_tokens=3000,
                    )
                    text = (
                        getattr(response, "text", None)
                        or getattr(getattr(response, "message", None), "content", None)
                        or ""
                    )
                    text = str(text).strip()
                else:
                    client = cohere.Client(api_key=settings.cohere_api_key)
                    response = client.chat(
                        model=model_name,
                        message=prompt,
                        temperature=0.3,
                        max_tokens=3000,
                    )
                    text = str(getattr(response, "text", "")).strip()

                if not text:
                    raise RuntimeError(f"Cohere returned an empty response for model '{model_name}'.")
                self.model_name = model_name
                return text
            except Exception as exc:
                last_exception = exc
                status_code = getattr(exc, "status_code", None) or getattr(exc, "http_status", None)
                raw_error = str(exc).lower()
                retired_or_missing = status_code == 404 and ("was removed" in raw_error or "not found" in raw_error)
                if retired_or_missing:
                    logger.warning("Cohere model '%s' unavailable; trying next candidate.", model_name)
                    continue
                break

        exc = last_exception or RuntimeError("Unknown Cohere error.")
        status_code = getattr(exc, "status_code", None) or getattr(exc, "http_status", None)
        raw_error = str(exc).lower()
        if status_code == 429:
            message = "Cohere rate limit reached (429)."
        elif status_code == 401:
            message = "Cohere authentication failed (401): invalid API key."
        elif status_code == 402:
            message = "Cohere quota exhausted (402): free tier credits may be depleted."
        elif status_code == 404 and ("was removed" in raw_error or "not found" in raw_error):
            message = (
                "Cohere model unavailable (404) for all configured candidates. "
                "Update model_candidates in cohere_service.py to active /v2/chat models."
            )
        else:
            message = f"Cohere request failed: {exc}"

        logger.error("%s", message)
        raise RuntimeError(message) from exc
