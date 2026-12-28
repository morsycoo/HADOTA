import httpx
import pytest

from app.config import RuntimeSettings
from app.runtime.exceptions import RuntimeHTTPError
from app.runtime.groq_runtime import GroqRuntime
from app.schemas import GenerationRequest


def make_runtime(handler):
    client = httpx.Client(transport=httpx.MockTransport(handler))
    settings = RuntimeSettings(runtime_provider="groq", groq_api_key="test-secret",
                               model_name="qwen/qwen3.8-27b")
    return GroqRuntime(settings=settings, client=client), client


def test_groq_generate_maps_request_and_normalizes_result():
    seen = {}

    def handler(request):
        seen["authorization"] = request.headers["authorization"]
        seen["payload"] = __import__("json").loads(request.content)
        return httpx.Response(200, json={"model": "qwen/qwen3.8-27b", "choices": [
            {"message": {"content": '{"ok":true}'}, "finish_reason": "stop"}],
            "usage": {"prompt_tokens": 12, "completion_tokens": 4}})

    runtime, client = make_runtime(handler)
    try:
        result = runtime.generate(GenerationRequest(prompt="Return JSON", format="json"))
        assert result.text == '{"ok":true}'
        assert result.done and result.prompt_eval_count == 12
        assert seen["authorization"] == "Bearer test-secret"
        assert seen["payload"]["response_format"] == {"type": "json_object"}
        assert seen["payload"]["model"] == "qwen/qwen3.8-27b"
    finally:
        runtime.close()
        client.close()


def test_groq_http_failure_is_normalized():
    runtime, client = make_runtime(lambda request: httpx.Response(429, json={"error": "limited"}))
    try:
        with pytest.raises(RuntimeHTTPError) as error:
            runtime.generate(GenerationRequest(prompt="hello"))
        assert error.value.status_code == 429
    finally:
        runtime.close()
        client.close()
