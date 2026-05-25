# ==============================================================
#  API CONFIGURATION — SAP FinTech Chatbot
#  FILE LOCATION: backend/config.py
# ==============================================================
#
#  TO SWITCH FROM MOCK → REAL GEMINI API:
#    1. Set USE_MOCK_API = False
#    2. Paste your real key in GEMINI_API_KEY below
#    3. Restart the Flask server
#
#  Get a Gemini key: https://makersuite.google.com/app/apikey
#  Get a Grok key  : https://console.x.ai/
# ==============================================================

USE_MOCK_API = True          # <-- CHANGE TO False FOR LIVE API

# ── Gemini (Google) ────────────────────────────────────────────
GEMINI_API_KEY   = "MOCK_GEMINI_KEY_REPLACE_HERE"
GEMINI_MODEL     = "gemini-1.5-pro"
GEMINI_API_URL   = "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"

# ── Grok / xAI (future) ───────────────────────────────────────
GROK_API_KEY     = "MOCK_GROK_KEY_REPLACE_HERE"
GROK_API_URL     = "https://api.x.ai/v1/chat/completions"
GROK_MODEL       = "grok-2-latest"

# ── Flask Server ───────────────────────────────────────────────
FLASK_HOST       = "0.0.0.0"
FLASK_PORT       = 5000
FLASK_DEBUG      = True

# ── NLP ────────────────────────────────────────────────────────
SPACY_MODEL      = "en_core_web_sm"   # run: python -m spacy download en_core_web_sm
