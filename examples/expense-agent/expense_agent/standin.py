"""A stand-in for Gemini that looks for keywords, so that the whole app runs with no key and no cost.

It speaks to ADK the way a real model does, so the same tool, policies and waiting for a person run behind it.
It is not a model: it reads only expenses like the samples. web/src/reader.ts is the same thing for the page
that runs without a server, and tests/test_page_rules.py holds the two together."""

import json
import re
from typing import AsyncGenerator

from google.adk.models import BaseLlm, LlmRequest, LlmResponse
from google.genai import types

# The first group with a word in the note or the receipt wins.
CATEGORIES = {
    "lodging": ("hotel", "nights at"),
    "training": ("ticket", "course", "workshop"),
    "travel": ("train", "taxi", "parking", "flight", "cab"),
    "software": ("yearly plan", "monthly plan", "license"),
    "equipment": ("desk", "monitor", "keyboard", "chair"),
    "meals": ("lunch", "dinner", "breakfast", "coffee"),
}
# Words that show a statement, for a statement that holds the word on the left.
SHOWS = {
    "alcohol": ("wine", "beer", "cocktail", "whisky", "champagne"),
    "client": ("client", "customer"),
    "gift card": ("gift card", "voucher"),
    "personal": ("spa", "massage", "gym", "clothing", "sneakers", "perfume"),
}
SKIP = {"with", "that", "this", "there", "shows", "show", "receipt", "note", "includes", "like", "from", "something", "someone", "have", "were", "than"}


def has(word: str, line: str) -> bool:
    return re.search(rf"\b{re.escape(word)}", line.lower()) is not None


def read_like_a_word_list(note: str, receipt: list[str], statements: list[dict]) -> dict:
    lines = [note, *receipt]
    category = next((c for c, ws in CATEGORIES.items() if any(has(w, line) for w in ws for line in lines)), "other")
    total = next((float(m[1].replace(",", "")) for line in reversed(receipt) if (m := re.search(r"^total\D*([\d,]+(?:\.\d+)?)", line.lower()))), None)
    answers = []
    for s in statements:
        words = [w for key, ws in SHOWS.items() if key in s["text"].lower() for w in ws]
        words = words or [w for w in re.findall(r"[a-z]{4,}", s["text"].lower()) if w not in SKIP]
        quote = next((line for line in lines if any(has(w, line) for w in words)), "")
        answers.append({"statement": s["id"], "holds": "yes" if quote else "no", "quote": quote})
    return {"category": category, "receipt_total": total, "answers": answers}


class StandIn(BaseLlm):
    model: str = "stand-in"

    async def generate_content_async(self, llm_request: LlmRequest, stream: bool = False) -> AsyncGenerator[LlmResponse, None]:
        text = next(p.text for c in llm_request.contents for p in c.parts or [] if p.text and "<expense>" in p.text)
        given = json.loads(text.split("<expense>")[1].split("</expense>")[0])
        statements = json.loads(text.split("<statements>")[1].split("</statements>")[0])
        call = types.FunctionCall(name="review", args=read_like_a_word_list(given["note"], given["receipt"] or [], statements))
        yield LlmResponse(
            content=types.Content(role="model", parts=[types.Part(function_call=call)]),
            usage_metadata=types.GenerateContentResponseUsageMetadata(prompt_token_count=0, candidates_token_count=0, total_token_count=0),
        )
