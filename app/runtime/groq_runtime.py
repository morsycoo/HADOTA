"""Groq OpenAI-compatible runtime adapter for hosted inference."""

from __future__ import annotations

from collections.abc import Iterator
from time import perf_counter
from typing import Any

import httpx

from app.config import RuntimeSettings, load_settings
from app.runtime.exceptions import (
    InvalidGenerationRequestError,
    ModelNotFoundError,
    RuntimeConnectionError,
    RuntimeHTTPError,
    RuntimeResponseError,
    RuntimeStreamingError,
    RuntimeTimeoutError,
)
from app.schemas import GenerationRequest, GenerationResult, StreamEvent


class GroqRuntime:
    """HTTPX adapter for Groq's OpenAI-compatible chat completions API."""

    def __init__(self, settings: RuntimeSettings | None = None,
                 client: httpx.Client | None = None) -> None:
        self.settings = settings or load_settings()
        if not self.settings.groq_api_key:
            raise ValueError("GROQ_API_KEY is required when RUNTIME_PROVIDER=groq.")
        self._owns_client = client is None
        self._client = client or httpx.Client(timeout=self.settings.request_timeout_seconds)

    def close(self) -> None:
        if self._owns_client:
            self._client.close()

    def _request(self, method: str, path: str, **kwargs: Any) -> dict[str, Any]:
        try:
            response = self._client.request(
                method, f"{self.settings.groq_base_url.rstrip('/')}{path}",
                headers={"Authorization": f"Bearer {self.settings.groq_api_key}"},
                timeout=self.settings.request_timeout_seconds, **kwargs,
            )
            response.raise_for_status()
            result = response.json()
        except httpx.TimeoutException as exc:
            raise RuntimeTimeoutError("The hosted inference request timed out.") from exc
        except httpx.RequestError as exc:
            raise RuntimeConnectionError("The hosted inference service could not be reached.") from exc
        except httpx.HTTPStatusError as exc:
            if exc.response.status_code == 404:
                raise ModelNotFoundError("The configured hosted model was not found or is unavailable.") from exc
            raise RuntimeHTTPError("The hosted inference service returned an unsuccessful status.", status_code=exc.response.status_code) from exc
        except ValueError as exc:
            raise RuntimeResponseError("The hosted inference service returned invalid JSON.") from exc
        if not isinstance(result, dict):
            raise RuntimeResponseError("The hosted inference response must be a JSON object.")
        return result

    def health(self) -> bool:
        self.list_models()
        return True

    def list_models(self) -> list[str]:
        result = self._request("GET", "/models")
        data = result.get("data")
        if not isinstance(data, list):
            raise RuntimeResponseError("The hosted model inventory is invalid.")
        return [item["id"] for item in data if isinstance(item, dict) and isinstance(item.get("id"), str)]

    def generate(self, request: GenerationRequest) -> GenerationResult:
        if request.stream:
            raise InvalidGenerationRequestError("generate() requires stream=False.")
        model = request.model or self.settings.model_name
        payload: dict[str, Any] = {
            "model": model,
            "messages": [{"role": "user", "content": request.prompt}],
            "temperature": request.temperature if request.temperature is not None else self.settings.temperature,
            "max_completion_tokens": request.max_new_tokens or self.settings.max_new_tokens,
            "stream": False,
        }
        top_p = request.top_p if request.top_p is not None else self.settings.top_p
        if top_p is not None:
            payload["top_p"] = top_p
        if request.stop:
            payload["stop"] = request.stop
        if request.format == "json":
            payload["response_format"] = {"type": "json_object"}
        elif isinstance(request.format, dict):
            payload["response_format"] = {"type": "json_schema", "json_schema": {"name": "hadota_response", "schema": request.format, "strict": True}}

        started = perf_counter()
        raw = self._request("POST", "/chat/completions", json=payload)
        latency = (perf_counter() - started) * 1000
        choices = raw.get("choices")
        if not isinstance(choices, list) or not choices or not isinstance(choices[0], dict):
            raise RuntimeResponseError("The hosted response did not contain a completion choice.")
        choice = choices[0]
        message = choice.get("message")
        if not isinstance(message, dict) or not isinstance(message.get("content"), str):
            raise RuntimeResponseError("The hosted response did not contain text.")
        usage = raw.get("usage") if isinstance(raw.get("usage"), dict) else {}
        reason = choice.get("finish_reason")
        return GenerationResult(
            text=message["content"], model=raw.get("model", model), done=True,
            done_reason=reason,
            prompt_eval_count=usage.get("prompt_tokens"),
            eval_count=usage.get("completion_tokens"), client_latency_ms=latency,
        )

    def generate_stream(self, request: GenerationRequest) -> Iterator[StreamEvent]:
        raise RuntimeStreamingError("Groq streaming is not enabled in this adapter yet.")
