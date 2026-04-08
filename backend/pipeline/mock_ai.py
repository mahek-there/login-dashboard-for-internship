"""
MOCK AI CLIENT
==============
FILE LOCATION : backend/pipeline/mock_ai.py

This file simulates Gemini/Grok responses so the app runs without
a real API key.

TO SWITCH TO LIVE API
─────────────────────
  1. Open  backend/config.py
  2. Set   USE_MOCK_API = False
  3. Set   GEMINI_API_KEY = "<your-real-key>"
  4. The real client stub is in  backend/pipeline/real_ai.py
"""

import time
import random


class MockAIClient:
    """Simulates Gemini with SAP domain knowledge."""

    _SAP_CHAT = [
        "Based on the document, this is a {ctx} scenario. In SAP, "
        "use transaction **WTMIG** for withholding-tax migration and verify "
        "TAN details under **S_PL0_09000447**.",

        "For {ctx}, the ABAP program should use **BAPI_ACC_DOCUMENT_POST** "
        "after populating ZTDS_HEADER / ZTDS_ITEM internal tables from the "
        "JSON payload your pipeline generates.",

        "Regarding {ctx}: check the SAP Extended Withholding Tax config at "
        "**SPRO → FA → AR/AP → WT → Extended WT → Calculation**. "
        "Section mapping drives the correct G/L account posting.",

        "The document structure looks valid for {ctx}. Ensure the TAN in the "
        "ZTDS_HEADER matches every ZTDS_ITEM row before posting via RFC.",
    ]

    _INTENT_FIXED = {
        "TDS_PROCESSING":
            "✅ TDS document detected. Map to **ZTDS_HEADER** (TAN, total) and "
            "**ZTDS_ITEM** (section, date, amount). Use T-code **S_PH0_48000513** "
            "to verify TDS certificates in SAP.",
        "TCS_PROCESSING":
            "✅ TCS document detected. Map to **ZTCS_HEADER** and **ZTCS_ITEM**. "
            "Section 206C compliance — verify at T-code **J1INQEFILE**.",
        "MIXED_FINANCIAL_STATEMENT":
            "✅ Combined TDS + TCS statement (Form 26AS). Process TDS first "
            "(ZTDS tables), then TCS (ZTCS tables). Maintain TAN linkage.",
        "GENERAL_QUERY":
            "I'm your SAP FinTech AI assistant. Upload a TDS/TCS document or "
            "type your SAP query — I'll guide you through the processing pipeline.",
    }

    def __init__(self):
        self.mode = "MOCK"

    def chat(self, anonymised_message: str) -> str:
        time.sleep(0.4)
        ctx = "TDS/TCS financial data"
        up = anonymised_message.upper()
        if "TDS" in up or "PART-I" in up or "194" in up:
            ctx = "TDS (Tax Deducted at Source) processing"
        elif "TCS" in up or "PART-VI" in up or "206C" in up:
            ctx = "TCS (Tax Collected at Source) processing"
        elif "INVOICE" in up:
            ctx = "SAP invoice processing"
        elif "ABAP" in up or "RFC" in up:
            ctx = "SAP ABAP / RFC integration"

        reply = random.choice(self._SAP_CHAT).format(ctx=ctx)
        reply += "\n\n> 🔵 *Mock AI response — set `USE_MOCK_API = False` in `backend/config.py` for live Gemini.*"
        return reply

    def process_document(self, anonymised_text: str, intent: str) -> str:
        time.sleep(0.3)
        base = self._INTENT_FIXED.get(intent, self._INTENT_FIXED["GENERAL_QUERY"])
        base += "\n\n> 🔵 *Mock AI response — switch to live API in `backend/config.py`.*"
        return base
