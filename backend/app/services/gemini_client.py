import json
import time
from typing import TypeVar

from google import genai
from google.genai import types
from pydantic import BaseModel

T = TypeVar("T", bound=BaseModel)

FALLBACK_MODELS = (
    "gemini-flash-latest",
    "gemini-3-flash-preview",
    "gemini-3.1-flash-lite",
)


def generate_structured_json(
    api_key: str,
    model_name: str,
    prompt: str,
    schema: type[T],
    temperature: float = 0.2,
) -> T:
    """Call Gemini structured JSON generation with transient 503/429 retry and model fallback."""
    client = genai.Client(api_key=api_key)

    attempts: list[tuple[str, float]] = [(model_name, 0.8), (model_name, 1.2)]
    for fb in FALLBACK_MODELS:
        if fb != model_name:
            attempts.append((fb, 1.0))

    last_exc: Exception | None = None
    for idx, (candidate, delay) in enumerate(attempts):
        try:
            response = client.models.generate_content(
                model=candidate,
                contents=prompt,
                config=types.GenerateContentConfig(
                    temperature=temperature,
                    response_mime_type="application/json",
                    response_schema=schema,
                ),
            )
            return schema.model_validate(json.loads(response.text or "{}"))
        except Exception as exc:
            last_exc = exc
            err_str = str(exc)
            is_transient = any(code in err_str for code in ("503", "UNAVAILABLE", "429", "404"))
            if is_transient and idx < len(attempts) - 1:
                time.sleep(delay)
                continue
            raise

    if last_exc is not None:
        raise last_exc
    raise RuntimeError("Gemini generation failed without an exception.")
