"""
SAP FinTech Chatbot — Flask Backend
=====================================
Run:  python app.py
Port: 5000  (http://localhost:5000)

API Keys / Config → backend/config.py
Mock AI Client    → backend/pipeline/mock_ai.py
Real AI Client    → backend/pipeline/real_ai.py
"""

import os
import json
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS

import config
from pipeline.input_handler    import InputHandler
from pipeline.pii_engine       import PIIEngine
from pipeline.sap_parser       import SAPParser
from pipeline.intent_classifier import IntentClassifier
from pipeline.data_structurer  import DataStructurer
from pipeline.pii_restorer     import PIIRestorer
from pipeline.validator        import Validator

# ── AI Client selection ────────────────────────────────────────
if config.USE_MOCK_API:
    from pipeline.mock_ai import MockAIClient as AIClient
else:
    from pipeline.real_ai import RealGeminiClient as AIClient

# ── App init ───────────────────────────────────────────────────
FRONTEND_DIR = os.path.join(os.path.dirname(__file__), "..", "frontend")
app = Flask(__name__, static_folder=FRONTEND_DIR, static_url_path="")
CORS(app)

# ── Pipeline component singletons ─────────────────────────────
input_handler    = InputHandler()
pii_engine       = PIIEngine()
sap_parser       = SAPParser()
intent_clf       = IntentClassifier()
data_structurer  = DataStructurer()
pii_restorer     = PIIRestorer()
validator        = Validator()
ai_client        = AIClient()

print(f"\n{'='*55}")
print(f"  SAP FinTech Chatbot  |  API mode: {'MOCK' if config.USE_MOCK_API else 'LIVE'}")
print(f"  To change -> open  backend/config.py")
print(f"{'='*55}\n")


# ── Routes ─────────────────────────────────────────────────────

@app.route("/")
def index():
    return send_from_directory(FRONTEND_DIR, "index.html")


@app.route("/api/health")
def health():
    return jsonify({
        "status": "healthy",
        "api_mode": "MOCK" if config.USE_MOCK_API else "LIVE",
        "config_file": "backend/config.py",
        "mock_ai_file": "backend/pipeline/mock_ai.py",
        "real_ai_file": "backend/pipeline/real_ai.py",
    })


@app.route("/api/chat", methods=["POST"])
def chat():
    """Chat endpoint — PII is always stripped BEFORE the AI call."""
    data = request.get_json(force=True)
    user_msg = data.get("message", "").strip()
    if not user_msg:
        return jsonify({"success": False, "error": "Empty message"}), 400

    # ── Stage 2 before AI call ────────────────────────────────
    anon_msg, pii_map = pii_engine.mask_pii(user_msg)
    pii_summary       = pii_engine.entity_summary(pii_map)

    # ── AI call (with anonymised text only) ───────────────────
    try:
        ai_response = ai_client.chat(anon_msg)
    except Exception as e:
        ai_response = f"AI error: {e}"

    return jsonify({
        "success":           True,
        "original_message":  user_msg,
        "anonymised_message": anon_msg,
        "pii_detected":      len(pii_map) > 0,
        "pii_count":         len(pii_map),
        "pii_types":         pii_summary,
        "response":          ai_response,
        "api_mode":          "MOCK" if config.USE_MOCK_API else "LIVE",
    })


@app.route("/api/process", methods=["POST"])
def process_document():
    """Full 7-stage pipeline for document processing."""
    stages = []

    def stage(n, name):
        s = {"stage": n, "name": name, "status": "processing"}
        stages.append(s)
        return s

    try:
        # ── Read input ────────────────────────────────────────
        if request.content_type and "multipart/form-data" in request.content_type:
            file      = request.files.get("file")
            text_in   = request.form.get("text", "")
            file_type = request.form.get("file_type", "text")
        else:
            body      = request.get_json(force=True)
            text_in   = body.get("text", "")
            file_type = body.get("file_type", "text")
            file      = None

        # Stage 1 ─────────────────────────────────────────────
        s1 = stage(1, "Input Processing")
        raw_text = input_handler.process_file(file, file_type) if file else input_handler.process_text(text_in)
        s1.update({"status": "complete", "preview": raw_text[:300]})

        # Stage 2 ─────────────────────────────────────────────
        s2 = stage(2, "PII Detection & Masking")
        anon_text, pii_map = pii_engine.mask_pii(raw_text)
        s2.update({"status": "complete", "entities_found": len(pii_map),
                   "entity_types": pii_engine.entity_summary(pii_map),
                   "preview": anon_text[:300]})

        # Stage 3 ─────────────────────────────────────────────
        s3 = stage(3, "SAP Document Parsing")
        parsed = sap_parser.parse(anon_text)
        s3.update({"status": "complete",
                   "sections": [k for k, v in parsed.items() if v]})

        # Stage 4 ─────────────────────────────────────────────
        s4 = stage(4, "Intent Classification")
        intent     = intent_clf.classify(anon_text)
        confidence = intent_clf.confidence(anon_text)
        s4.update({"status": "complete", "intent": intent, "confidence": confidence})

        # Stage 5 ─────────────────────────────────────────────
        s5 = stage(5, "Data Structuring")
        structured = data_structurer.structure(parsed, intent)
        s5.update({"status": "complete"})

        # Stage 6 ─────────────────────────────────────────────
        s6 = stage(6, "PII Restoration")
        final_json = pii_restorer.restore(structured, pii_map)
        s6.update({"status": "complete"})

        # Stage 7 ─────────────────────────────────────────────
        s7 = stage(7, "Validation")
        validation = validator.validate(final_json)
        s7.update({"status": "complete" if validation["valid"] else "warning",
                   "result": validation})

        # AI document analysis (anonymised) ───────────────────
        ai_analysis = ai_client.process_document(anon_text, intent)

        return jsonify({
            "success":        True,
            "stages":         stages,
            "raw_text":       raw_text,
            "anonymised_text": anon_text,
            "pii_mapping":    pii_map,
            "parsed_data":    parsed,
            "intent":         intent,
            "final_json":     final_json,
            "validation":     validation,
            "ai_analysis":    ai_analysis,
        })

    except Exception as e:
        import traceback
        return jsonify({"success": False, "error": str(e),
                        "traceback": traceback.format_exc(),
                        "stages": stages}), 500


if __name__ == "__main__":
    app.run(host=config.FLASK_HOST, port=config.FLASK_PORT, debug=config.FLASK_DEBUG)
