# SAP FinTech AI — Platinum Refactor

> Enterprise chatbot for SAP TDS/TCS document processing with **Multi-Model Intelligence** and **Centralized Pattern Management**.

[![Python](https://img.shields.io/badge/Python-3.11+-blue)](https://python.org)
[![Flask](https://img.shields.io/badge/Flask-3.0-green)](https://flask.palletsprojects.com)
[![Modern UI](https://img.shields.io/badge/UI-Modern_Dark-blueviolet)](frontend/index.html)

---

## 🚀 Refactored Architecture Highlights

### 1. Centralized Model Router
The application now supports multiple AI providers (OpenAI, Anthropic, Ollama, HuggingFace) via a normalized **Model Router**. 
- **Configuration**: `backend/config/models.yaml`
- **Side-by-Side Comparison**: Evaluate different models on the same prompt.

### 2. Centralized Pattern Registry
All PII detection logic, regexes, and spaCy rules are externalized.
- **Location**: `backend/config/patterns.py`
- **Dynamic Loading**: Update patterns without touching the core `PIIEngine`.

### 3. Modernized UX
- **Prompt History Sidebar**: Persisted history grouped by date (Today, Yesterday, etc.).
- **Masked Document View**: Dedicated transparency view with colored entity highlights and download options.
- **Unified Pipeline**: Streamlined document processing with a premium loading state and direct results display.

---

## 🗂️ Project Structure

```
sap-fintech-chatbot/
├── backend/                    # Flask Python backend
│   ├── config/                 # 📂 CENTRALIZED CONFIG
│   │   ├── __init__.py         # Global settings & API keys
│   │   ├── models.yaml         # Model definitions (OpenAI, Ollama, etc.)
│   │   └── patterns.py         # Regex & spaCy pattern registry
│   ├── core/
│   │   └── model_router.py     # Multi-provider normalization layer
│   ├── app.py                  # API Endpoints
│   ├── requirements.txt        # pyyaml, spacy, flask, etc.
│   └── pipeline/               # ⚙️ Processing Logic
│       ├── pii_engine.py       # PII masking using Pattern Registry
│       ├── sap_parser.py       # ^ delimited TDS/TCS parser
│       ├── intent_classifier.py# TF-IDF ML classifier
│       └── ...
├── frontend/                   # 🎨 Modern Vanilla JS UI
│   ├── index.html              # Main App Interface
│   ├── css/style.css           # Premium Dark Theme
│   └── js/app.js               # History & Model Logic
├── sample_docs/                # Sample TDS/TCS documents
└── .env.example                # Template for API keys
```

---

## 🔑 Configuration

### Adding a New Model
Edit `backend/config/models.yaml`:
```yaml
- id: my-new-model
  name: My custom Model
  provider: openai  # or anthropic, ollama, huggingface
  model_name: gpt-4
```

### Adding a New PII Pattern
Edit `backend/config/patterns.py`:
```python
Pattern(
    name="VOUCHER_CODE",
    pattern=r"VOUCH-[A-Z0-9]{8}",
    label="VOUCHER",
    description="Corporate discount vouchers"
)
```

---

## 📋 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET`  | `/api/models` | List all available AI models |
| `POST` | `/api/chat` | Chat with specific `model_id` |
| `POST` | `/api/compare` | Compare multiple models |
| `POST` | `/api/process` | Full pipeline with chosen model |

---

## 🏗️ Execution

1. **Backend**:
   ```bash
   cd backend
   pip install -r requirements.txt
   python app.py
   ```
2. **Frontend**:
   Open `frontend/index.html` in any modern browser.

---

## 📜 License
MIT
