from __future__ import annotations

import logging

from openai import AsyncOpenAI

from ..config import settings
from .ai_engine import AIEngine


logger = logging.getLogger(__name__)


class OpenAIService(AIEngine):
    def __init__(self) -> None:
        self.model_name = "gpt-4o-mini"
        self._client: AsyncOpenAI | None = None

    @property
    def client(self) -> AsyncOpenAI:
        if self._client is None:
            self._client = AsyncOpenAI(api_key=settings.openai_api_key)
        return self._client

    async def generate(self, prompt: str) -> str:
        if not settings.openai_api_key:
            raise RuntimeError("OpenAI API key is not configured.")

        logger.info("Calling OpenAI API with model '%s'.", self.model_name)
        try:
            response = await self.client.chat.completions.create(
                model=self.model_name,
                messages=[{"role": "user", "content": prompt}],
                temperature=0.3,
                max_tokens=3000,
            )
            text = (response.choices[0].message.content or "").strip()
            if not text:
                raise RuntimeError("OpenAI returned an empty response.")
            return text
        except Exception as exc:
            logger.error("OpenAI request failed: %s", str(exc))
            raise RuntimeError(f"OpenAI request failed: {exc}") from exc
