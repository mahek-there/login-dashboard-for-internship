# SAP FinTech AI — PII-Safe Document Processing Platform

> Enterprise chatbot for SAP TDS/TCS document processing with **built-in PII masking** before any Gemini API call.

[![Python](https://img.shields.io/badge/Python-3.11+-blue)](https://python.org)
[![Flask](https://img.shields.io/badge/Flask-3.0-green)](https://flask.palletsprojects.com)
[![React](https://img.shields.io/badge/React-18-61DAFB)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-6-purple)](https://vitejs.dev)
[![License](https://img.shields.io/badge/License-MIT-amber)](LICENSE)

---

## 🔒 Privacy-First Architecture

```
Document Input → Local PII Masking → Gemini API (tokens only) → Token Restoration → SAP ABAP JSON
```

**PAN, TAN, names, phone numbers, bank accounts** are replaced with typed placeholders  
(`[PAN_0001]`, `[TAN_0001]`, `[NAME_0001]`) **before** any external API call.

---

## 🗂️ Project Structure

```
sap-fintech-chatbot/
├── backend/                    # Flask Python backend
│   ├── app.py                  # Flask server (port 5000)
│   ├── config.py               # ← API KEYS HERE (USE_MOCK_API toggle)
│   ├── requirements.txt
│   └── pipeline/
│       ├── pii_engine.py       # Stage 2: spaCy NER + regex PII masking
│       ├── sap_parser.py       # Stage 3: ^ delimited TDS/TCS parser
│       ├── intent_classifier.py# Stage 4: TF-IDF ML classifier
│       ├── data_structurer.py  # Stage 5: ABAP-ready JSON builder
│       ├── pii_restorer.py     # Stage 6: placeholder → original
│       ├── validator.py        # Stage 7: TAN linkage validation
│       ├── mock_ai.py          # Mock Gemini (USE_MOCK_API=True)
│       └── real_ai.py          # Real Gemini stub
├── frontend-react/             # React + Vite + Tailwind frontend
│   ├── src/
│   │   ├── App.jsx             # Main layout: sidebar + 6 pages
│   │   ├── pages/              # Dashboard, Process, Results, JSON, Prompt, SAP
│   │   ├── components/         # ChatAssistant.jsx
│   │   └── data/mockData.js    # All mock data + ABAP code
│   └── package.json
├── sample_docs/sample_tds.txt  # Sample TDS/TCS document
├── setup.bat                   # One-click Windows install
└── run.bat                     # Start Flask backend
```

---

## 🚀 Quick Start

### 1. Backend (Flask)
```bash
cd backend
pip install -r requirements.txt
python -m spacy download en_core_web_sm   # optional, for NER
python app.py
# → http://localhost:5000
```

### 2. Frontend (React)
```bash
cd frontend-react
npm install
npm run dev
# → http://localhost:3000
```

---

## 🔑 Switching from Mock → Real Gemini API

Open `backend/config.py`:
```python
USE_MOCK_API   = False                    # Change this
GEMINI_API_KEY = "your-key-here"          # Paste your Gemini key
```
Get a key: https://makersuite.google.com/app/apikey

---

## 🔗 ABAP Integration Points

The generated JSON includes marked integration points:

| Marker | Description |
|--------|-------------|
| `<<AP1>>` | Populate `ZTDS_HEADER` from `tds_data.header[]` |
| `<<AP2>>` | Populate `ZTDS_ITEM` from `tds_data.items[]` |
| `<<AP3>>` | Call `BAPI_ACC_DOCUMENT_POST` after table population |
| `<<AP4>>` | Raise `Z_TDS_PROCESSED` event on commit |

RFC Function Module: **`Z_FINTECH_IMPORT_DOCUMENT`**

---

## 📋 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET`  | `/api/health` | Server health + API mode |
| `POST` | `/api/chat` | Chat (PII stripped before Gemini) |
| `POST` | `/api/process` | Full 7-stage pipeline |

---

## 🏗️ 7-Stage Processing Pipeline

1. **Input Handler** — text / PDF / OCR image
2. **PII Engine** — spaCy NER + regex (PAN, TAN, GSTIN, Aadhaar, names)
3. **SAP Parser** — `^` delimited TDS/TCS rule-based parser
4. **Intent Classifier** — TF-IDF + Logistic Regression
5. **Data Structurer** — ABAP-ready JSON with integration markers
6. **PII Restorer** — placeholder → original values
7. **Validator** — TAN linkage + totals consistency check

---

## 📜 License

MIT — see [LICENSE](LICENSE)
