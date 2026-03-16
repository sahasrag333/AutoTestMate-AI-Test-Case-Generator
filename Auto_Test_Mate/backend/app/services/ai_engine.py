from __future__ import annotations

import logging
from abc import ABC, abstractmethod


logger = logging.getLogger(__name__)


class AIEngine(ABC):
    @abstractmethod
    async def generate(self, prompt: str) -> str:
        raise NotImplementedError


def get_engine(engine_name: str | None) -> AIEngine:
    normalized = (engine_name or "gemini").strip().lower()

    if normalized in {"gemini", "gemini-flash", "flash", "gemini flash"}:
        from .gemini_service import GeminiService

        return GeminiService(model_variant="flash")

    if normalized in {"gemini-pro", "pro", "gemini pro"}:
        from .gemini_service import GeminiService

        return GeminiService(model_variant="pro")

    if normalized in {"groq", "llama3", "llama3-8b-8192"}:
        from .groq_service import GroqService

        return GroqService()

    if normalized in {"cohere", "command"}:
        from .cohere_service import CohereService

        return CohereService()

    if normalized in {"openai", "gpt"}:
        from .openai_service import OpenAIService

        return OpenAIService()

    logger.warning("Unknown engine '%s'; defaulting to Gemini Flash.", engine_name)
    from .gemini_service import GeminiService

    return GeminiService(model_variant="flash")
