"""
REAL AI CLIENT STUB
====================
FILE LOCATION : backend/pipeline/real_ai.py

HOW TO ACTIVATE
───────────────
1. Open  backend/config.py
2. Set   USE_MOCK_API  = False
3. Set   GEMINI_API_KEY = "<your-real-key-from-makersuite.google.com>"
4. Restart Flask

The app.py already wires this class in automatically when USE_MOCK_API=False.

Get a Gemini key  : https://makersuite.google.com/app/apikey
Gemini docs       : https://ai.google.dev/docs
"""

import requests
import config


class RealGeminiClient:
    SYSTEM_PROMPT = (
        "You are an enterprise-grade SAP AI assistant for a fintech firm. "
        "Answer questions about TDS/TCS processing, SAP FICO, ABAP, and Indian "
        "tax compliance. Be concise and actionable. All PII has already been "
        "removed from the input before it reaches you."
    )

    def __init__(self):
        self.api_key = config.GEMINI_API_KEY
        self.url = config.GEMINI_API_URL.format(model=config.GEMINI_MODEL)

    def chat(self, anonymised_message: str) -> str:
        payload = {
            "contents": [{"parts": [{"text": f"{self.SYSTEM_PROMPT}\n\n{anonymised_message}"}]}],
            "generationConfig": {"temperature": 0.2, "maxOutputTokens": 1024},
        }
        resp = requests.post(f"{self.url}?key={self.api_key}", json=payload, timeout=30)
        resp.raise_for_status()
        return resp.json()["candidates"][0]["content"]["parts"][0]["text"]

    def process_document(self, anonymised_text: str, intent: str) -> str:
        prompt = (
            f"Intent: {intent}\n\n"
            f"Document (PII removed):\n{anonymised_text}\n\n"
            "Provide SAP processing guidance for the above document."
        )
        return self.chat(prompt)
