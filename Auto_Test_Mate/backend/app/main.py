from __future__ import annotations

import logging

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError

from .config import settings
from .routes.generate import router as generate_router
from .routes.health import router as health_router
from .routes.improve import router as improve_router


logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger(__name__)


def _build_allowed_origins() -> list[str]:
    candidates = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        settings.cors_origin,
        settings.frontend_url,
    ]
    deduped: list[str] = []
    seen: set[str] = set()
    for origin in candidates:
        value = (origin or "").strip()
        if not value or value in seen:
            continue
        seen.add(value)
        deduped.append(value)
    return deduped


app = FastAPI(title="AutoTestMate API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=_build_allowed_origins(),
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Content-Type", "Authorization"],
)

app.include_router(health_router)
app.include_router(improve_router)
app.include_router(generate_router)


@app.get("/")
async def root() -> dict[str, str]:
    return {"message": "AutoTestMate backend is running."}


@app.exception_handler(RequestValidationError)
async def request_validation_exception_handler(_: Request, exc: RequestValidationError) -> JSONResponse:
    return JSONResponse(
        status_code=400,
        content={
            "error": "Invalid request payload",
            "details": str(exc),
        },
    )


@app.exception_handler(Exception)
async def unhandled_exception_handler(_: Request, exc: Exception) -> JSONResponse:
    logger.exception("Unhandled server error: %s", str(exc))
    return JSONResponse(
        status_code=500,
        content={
            "error": "Internal server error",
            "details": str(exc),
        },
    )


@app.api_route("/{path_name:path}", methods=["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS", "HEAD"])
async def not_found_handler(request: Request, path_name: str) -> JSONResponse:
    return JSONResponse(
        status_code=404,
        content={
            "error": "Endpoint not found",
            "details": f"No route for {request.method} /{path_name}",
        },
    )
