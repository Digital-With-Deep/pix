"""A stand-in for Gemini that looks for keywords, so that the whole app runs with no key and no cost.

It speaks to ADK the way a real model does, so the same tools, rules and waiting for a person run behind it.
It is not a model: it reads only messages like the samples."""

from typing import AsyncGenerator

from google.adk.models import BaseLlm, LlmRequest, LlmResponse
from google.genai import types

KEYWORDS = {
    "charged_twice": ("twice", "two times", "double"),
    "late": ("days late", "next day delivery"),
    "never_arrived": ("never arrived", "still nothing"),
    "broken": ("pieces", "cracked", "leaks", "broken"),
    "changed_mind": ("wrong size", "return", "sent it back"),
}


class StandIn(BaseLlm):
    model: str = "stand-in"

    async def generate_content_async(self, llm_request: LlmRequest, stream: bool = False) -> AsyncGenerator[LlmResponse, None]:
        parts = [p for c in llm_request.contents for p in c.parts or []]
        if any(p.function_response for p in parts):
            says = next(p.text for p in parts if p.text and "<customer_message>" in p.text).lower()
            problem = next((k for k, words in KEYWORDS.items() if any(w in says for w in words)), "unclear")
            calls = [types.FunctionCall(name="settle", args={"problem": problem})]
        else:
            calls = [types.FunctionCall(name=n, args={}) for n in ("read_order", "read_courier", "read_earlier_refunds")]
        yield LlmResponse(
            content=types.Content(role="model", parts=[types.Part(function_call=c) for c in calls]),
            usage_metadata=types.GenerateContentResponseUsageMetadata(prompt_token_count=0, candidates_token_count=0, total_token_count=0),
        )
