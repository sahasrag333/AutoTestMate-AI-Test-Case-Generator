from __future__ import annotations

import asyncio
import logging

from groq import Groq

from ..config import settings
from .ai_engine import AIEngine


logger = logging.getLogger(__name__)


class GroqService(AIEngine):
    def __init__(self) -> None:
        # "llama3-8b-8192" is decommissioned. Keep a fallback chain of active models.
        self.model_candidates = [
            "llama-3.1-8b-instant",
            "llama-3.3-70b-versatile",
            "llama3-70b-8192",
        ]
        self.model_name = self.model_candidates[0]

    async def generate(self, prompt: str) -> str:
        if not settings.groq_api_key:
            raise RuntimeError("Groq API key is not configured.")

        logger.info("Calling Groq API with model candidates: %s", ", ".join(self.model_candidates))
        return await asyncio.to_thread(self._generate_sync, prompt)

    def _generate_sync(self, prompt: str) -> str:
        client = Groq(api_key=settings.groq_api_key)
        last_exception: Exception | None = None

        for model_name in self.model_candidates:
            try:
                response = client.chat.completions.create(
                    model=model_name,
                    messages=[{"role": "user", "content": prompt}],
                    temperature=0.3,
                    max_tokens=4096,
                )
                text = (response.choices[0].message.content or "").strip()
                if not text:
                    raise RuntimeError(f"Groq returned an empty response for model '{model_name}'.")
                self.model_name = model_name
                return text
            except Exception as exc:
                last_exception = exc
                raw = str(exc).lower()
                if "model_decommissioned" in raw or "decommissioned" in raw:
                    logger.warning("Groq model '%s' decommissioned; trying next candidate.", model_name)
                    continue
                break

        exc = last_exception or RuntimeError("Unknown Groq error.")
        raw = str(exc).lower()
        if "model_decommissioned" in raw or "decommissioned" in raw:
            message = (
                "Groq model is decommissioned for all configured candidates. "
                "Update model_candidates in groq_service.py based on Groq deprecations docs."
            )
        else:
            message = f"Groq request failed: {exc}"

        logger.error("%s", message)
        raise RuntimeError(message) from exc
