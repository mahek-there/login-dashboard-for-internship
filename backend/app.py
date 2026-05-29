"""
SAP FinTech Chatbot — Flask Backend (Enhanced)
=====================================
Run:  python app.py
Port: 5000  (http://localhost:5000)
"""

import os
import json
import time
import hashlib
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS

import config
from database import get_db_connection, init_db
from auth import generate_jwt, verify_jwt, login_required, admin_required, get_current_user

from pipeline.input_handler    import InputHandler
from pipeline.pii_engine       import PIIEngine
from pipeline.sap_parser       import SAPParser
from pipeline.intent_classifier import IntentClassifier
from pipeline.data_structurer  import DataStructurer
from pipeline.pii_restorer     import PIIRestorer
from pipeline.validator        import Validator

from core.model_router import ModelRouter

# Initialize DB on start
init_db()

SETTINGS_FILE = os.path.join(os.path.dirname(__file__), "config", "settings.json")

# ── App init ───────────────────────────────────────────────────
# Primary static folder: built React app in frontend-react/dist. Fallback: frontend
FRONTEND_DIR = os.path.join(os.path.dirname(__file__), "..", "frontend-react", "dist")
if not os.path.exists(FRONTEND_DIR):
    FRONTEND_DIR = os.path.join(os.path.dirname(__file__), "..", "frontend")

app = Flask(__name__, static_folder=FRONTEND_DIR, static_url_path="")
CORS(app)

# ── Component singletons ──────────────────────────────────────
input_handler    = InputHandler()
pii_engine       = PIIEngine()
sap_parser       = SAPParser()
intent_clf       = IntentClassifier()
data_structurer  = DataStructurer()
pii_restorer     = PIIRestorer()
validator        = Validator()

# Initialize Model Router
MODELS_CONFIG = os.path.join(os.path.dirname(__file__), "config", "models.yaml")
model_router     = ModelRouter(MODELS_CONFIG)

print(f"\n{'='*55}")
print(f"  SAP FinTech Chatbot  |  Enhanced Backend Active")
print(f"  Serving Frontend: {FRONTEND_DIR}")
print(f"{'='*55}\n")


# ── JWT Authentication Routes ──────────────────────────────────

@app.route("/api/auth/login", methods=["POST"])
def auth_login():
    data = request.get_json(force=True)
    email = data.get("email", "").strip()
    password = data.get("password", "").strip()
    remember_me = data.get("remember_me", False)
    
    if not email or not password:
        return jsonify({"success": False, "error": "Email and password are required"}), 400
        
    pwd_hash = hashlib.sha256(password.encode('utf-8')).hexdigest()
    
    conn = get_db_connection()
    user = conn.execute(
        "SELECT id, name, email, role, status FROM users WHERE email = ? AND password_hash = ?",
        (email, pwd_hash)
    ).fetchone()
    
    if not user:
        conn.close()
        return jsonify({"success": False, "error": "Invalid email or password"}), 401
        
    if user["status"] != "Active":
        conn.close()
        return jsonify({"success": False, "error": "Your account has been deactivated"}), 403
        
    # Update last login
    now = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())
    conn.execute("UPDATE users SET last_login = ?, updatedAt = ? WHERE id = ?", (now, now, user["id"]))
    
    # Log activity
    conn.execute(
        "INSERT INTO activity_log (user_id, action_type, label, icon_type, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?)",
        (user["id"], "login", f"Logged in from {request.remote_addr}", "log-in", now, now)
    )
    conn.commit()
    conn.close()
    
    # Generate token (expires in 1 day or 30 days if remember_me is checked)
    expiry = time.time() + (30 * 86400 if remember_me else 86400)
    token = generate_jwt({
        "id": user["id"],
        "email": user["email"],
        "role": user["role"],
        "name": user["name"],
        "exp": expiry
    })
    
    return jsonify({
        "success": True,
        "token": token,
        "user": {
            "id": user["id"],
            "name": user["name"],
            "email": user["email"],
            "role": user["role"],
            "status": user["status"]
        }
    })

@app.route("/api/auth/me", methods=["GET"])
@login_required
def auth_me():
    user = request.current_user
    conn = get_db_connection()
    db_user = conn.execute("SELECT id, name, email, role, status FROM users WHERE id = ?", (user["id"],)).fetchone()
    conn.close()
    
    if not db_user or db_user["status"] != "Active":
        return jsonify({"success": False, "error": "User not active"}), 401
        
    return jsonify({
        "success": True,
        "user": {
            "id": db_user["id"],
            "name": db_user["name"],
            "email": db_user["email"],
            "role": db_user["role"],
            "status": db_user["status"]
        }
    })


# ── Standard API Routes ────────────────────────────────────────

@app.route("/api/health")
def health():
    return jsonify({
        "status": "healthy",
        "router": "active",
        "models_count": len(model_router.get_available_models())
    })

@app.route("/api/models")
def get_models():
    """Returns list of configured AI models."""
    return jsonify({
        "success": True,
        "models": model_router.get_available_models()
    })

@app.route("/api/settings", methods=["GET", "POST"])
def manage_settings():
    """Load or save user settings."""
    if request.method == "POST":
        settings = request.get_json(force=True)
        try:
            with open(SETTINGS_FILE, "w") as f:
                json.dump(settings, f, indent=4)
            return jsonify({"success": True})
        except Exception as e:
            return jsonify({"success": False, "error": str(e)}), 500
    
    # GET
    if os.path.exists(SETTINGS_FILE):
        try:
            with open(SETTINGS_FILE, "r") as f:
                return jsonify(json.load(f))
        except:
            pass
    return jsonify({
        "theme": "dark",
        "pii_level": "balanced",
        "temperature": 0.7,
        "collect_data": False
    })


# ── AI Chat Endpoint (Feedback Context Integrated) ─────────────

@app.route("/api/chat", methods=["POST"])
def chat():
    """Chat endpoint — supports model selection, PII masking, and feedback context."""
    data = request.get_json(force=True)
    user_msg = data.get("message", "").strip()
    model_id = data.get("model_id", "mock-sap-pro")
    
    if not user_msg:
        return jsonify({"success": False, "error": "Empty message"}), 400

    # 1. PII Masking
    anon_msg, pii_map = pii_engine.mask_pii(user_msg)
    pii_summary       = pii_engine.entity_summary(pii_map)

    # 2. Model Router Call
    try:
        sys_prompt = (
            "You are an enterprise SAP advisor. Answer concisely. "
            "PII has been masked in the input."
        )
        ai_resp = model_router.chat(model_id, anon_msg, sys_prompt)
        response_text = ai_resp["text"]
        metadata = ai_resp
    except Exception as e:
        return jsonify({"success": False, "error": f"Model error: {str(e)}"}), 500

    return jsonify({
        "success":           True,
        "original_message":  user_msg,
        "anonymised_message": anon_msg,
        "pii_detected":      len(pii_map) > 0,
        "pii_count":         len(pii_map),
        "pii_types":         pii_summary,
        "response":          response_text,
        "metadata":          metadata
    })


# ── Feedback Loop Integration ──────────────────────────────────

@app.route("/api/feedback", methods=["POST"])
@login_required
def submit_feedback():
    data = request.get_json(force=True)
    user_id = request.current_user["id"]
    input_ref = data.get("input_reference", "GENERAL_QUERY").strip()
    rating = data.get("rating", "").strip() # 'positive' or 'negative'
    comment = data.get("comment", "").strip()
    
    if rating not in ["positive", "negative"]:
        return jsonify({"success": False, "error": "Invalid rating. Must be 'positive' or 'negative'."}), 400
        
    now = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())
    
    conn = get_db_connection()
    conn.execute(
        "INSERT INTO feedback (user_id, input_reference, rating, comment, timestamp, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?)",
        (user_id, input_ref, rating, comment if comment else None, now, now, now)
    )
    # Log action
    conn.execute(
        "INSERT INTO activity_log (user_id, action_type, label, icon_type, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?)",
        (user_id, "feedback", f"Provided {rating} feedback on {input_ref}", "thumbs-up", now, now)
    )
    conn.commit()
    conn.close()
    
    return jsonify({"success": True, "message": "Feedback stored successfully."})

@app.route("/api/feedback/summary", methods=["GET"])
@admin_required
def feedback_summary():
    conn = get_db_connection()
    total_ratings = conn.execute("SELECT COUNT(*) FROM feedback").fetchone()[0]
    positive_ratings = conn.execute("SELECT COUNT(*) FROM feedback WHERE rating = 'positive'").fetchone()[0]
    
    positive_ratio = (positive_ratings / total_ratings) if total_ratings > 0 else 1.0
    
    # Top performing document types (by positive feedback percentage)
    type_stats = conn.execute("""
        SELECT input_reference, 
               COUNT(*) as total,
               SUM(CASE WHEN rating = 'positive' THEN 1 ELSE 0 END) as pos
        FROM feedback
        GROUP BY input_reference
    """).fetchall()
    
    top_types = []
    for row in type_stats:
        ratio = (row["pos"] / row["total"]) if row["total"] > 0 else 0.0
        top_types.append({
            "type": row["input_reference"],
            "total": row["total"],
            "positive_ratio": round(ratio, 2)
        })
    # Sort descending
    top_types = sorted(top_types, key=lambda x: x["positive_ratio"], reverse=True)
    
    # Flagged low-quality outputs (negative comments)
    flagged = conn.execute("""
        SELECT f.comment, f.timestamp, f.input_reference, u.name as user_name
        FROM feedback f
        JOIN users u ON f.user_id = u.id
        WHERE f.rating = 'negative' AND f.comment IS NOT NULL
        ORDER BY f.timestamp DESC
        LIMIT 10
    """).fetchall()
    
    flagged_list = [{
        "comment": r["comment"],
        "timestamp": r["timestamp"],
        "type": r["input_reference"],
        "user": r["user_name"]
    } for r in flagged]
    
    conn.close()
    
    return jsonify({
        "success": True,
        "total_ratings": total_ratings,
        "positive_ratio": round(positive_ratio, 2),
        "top_performing": top_types,
        "flagged_outputs": flagged_list
    })


# ── Document Parsing & Ingestion (Feedback loop prompt context) 

@app.route("/api/process", methods=["POST"])
def process_document():
    """Full 7-stage pipeline for document processing with dynamic DB logger and learning feedback loop."""
    stages = []

    def stage(n, name):
        s = {"stage": n, "name": name, "status": "processing"}
        stages.append(s)
        return s

    try:
        user = get_current_user() or {"id": 2, "role": "user", "name": "Standard User"}
        
        # ── Read input ────────────────────────────────────────
        filename = "pasted_text.txt"
        file_type = "text"
        
        if request.content_type and "multipart/form-data" in request.content_type:
            file      = request.files.get("file")
            text_in   = request.form.get("text", "")
            file_type = request.form.get("file_type", "text")
            if file:
                filename = file.filename
                if not file_type:
                    file_type = filename.split('.')[-1].lower()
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
        original_json = pii_restorer.restore(structured, pii_map)
        s6.update({"status": "complete"})

        # Stage 7 ─────────────────────────────────────────────
        s7 = stage(7, "Validation")
        validation = validator.validate(original_json)
        s7.update({"status": "complete" if validation["valid"] else "warning",
                   "result": validation})

        # --- Self-Learning / Feedback Loop Integration ---
        # Retrieve past feedback for this intent/type and inject it into the AI prompt
        conn = get_db_connection()
        feedback_rows = conn.execute(
            "SELECT rating, comment FROM feedback WHERE input_reference = ? AND rating = 'negative'", 
            (intent,)
        ).fetchall()
        
        feedback_notes = []
        for f in feedback_rows:
            if f["comment"]:
                feedback_notes.append(f["comment"])
        
        feedback_context = ""
        if feedback_notes:
            feedback_context = f"\nPast user feedback on similar documents: {'; '.join(feedback_notes[:5])}."
        
        # AI document analysis (anonymised) ───────────────────
        model_id = request.form.get("model_id") if file else (body.get("model_id") if 'body' in locals() else "mock-sap-pro")
        if not model_id:
            model_id = "mock-sap-pro"
            
        sys_prompt = f"Intent: {intent}. Analyze this SAP document.{feedback_context}"
        ai_analysis_resp = model_router.chat(model_id, anon_text, sys_prompt)
        ai_analysis = ai_analysis_resp["text"]

        # Generate custom document ID
        doc_count = conn.execute("SELECT COUNT(*) FROM documents").fetchone()[0]
        doc_id = f"DOC-{2848 + doc_count}"
        
        pii_detected = len(pii_map) > 0
        now = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())
        
        # Save document
        conn.execute("""
            INSERT INTO documents (id, user_id, filename, file_type, masked, createdAt, updatedAt)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (doc_id, user["id"], filename, file_type, 1 if pii_detected else 0, now, now))
        
        # Log activities
        conn.execute("""
            INSERT INTO activity_log (user_id, action_type, label, icon_type, createdAt, updatedAt)
            VALUES (?, ?, ?, ?, ?, ?)
        """, (user["id"], "upload", f"Uploaded {filename}", "upload", now, now))
        
        conn.execute("""
            INSERT INTO activity_log (user_id, action_type, label, icon_type, createdAt, updatedAt)
            VALUES (?, ?, ?, ?, ?, ?)
        """, (user["id"], "analysis", f"Analyzed {filename}", "cpu", now, now))
        
        conn.commit()
        conn.close()

        return jsonify({
            "success":        True,
            "document_id":    doc_id,
            "stages":         stages,
            "raw_text":       raw_text,
            "anonymised_text": anon_text,
            "pii_detected":   pii_detected,
            "pii_mapping":    pii_map,
            "parsed_data":    parsed,
            "intent":         intent,
            "original_json":  original_json,
            "masked_json":    structured,
            "validation":     validation,
            "ai_analysis":    ai_analysis,
        })

    except Exception as e:
        import traceback
        return jsonify({"success": False, "error": str(e),
                        "traceback": traceback.format_exc(),
                        "stages": stages}), 500


# ── Dynamic Activity Log Endpoint ─────────────────────────────

@app.route("/api/history", methods=["GET"])
def get_history():
    user_id = request.args.get("userId")
    limit = int(request.args.get("limit", 10))
    
    conn = get_db_connection()
    if user_id:
        rows = conn.execute("""
            SELECT a.id, a.action_type, a.label, a.icon_type, a.createdAt, d.masked
            FROM activity_log a
            LEFT JOIN documents d ON (
                d.filename = REPLACE(a.label, 'Uploaded ', '') OR 
                d.filename = REPLACE(a.label, 'Analyzed ', '')
            )
            WHERE a.user_id = ?
            ORDER BY a.createdAt DESC
            LIMIT ?
        """, (user_id, limit)).fetchall()
    else:
        rows = conn.execute("""
            SELECT a.id, a.action_type, a.label, a.icon_type, a.createdAt, d.masked
            FROM activity_log a
            LEFT JOIN documents d ON (
                d.filename = REPLACE(a.label, 'Uploaded ', '') OR 
                d.filename = REPLACE(a.label, 'Analyzed ', '')
            )
            ORDER BY a.createdAt DESC
            LIMIT ?
        """, (limit,)).fetchall()
    conn.close()
    
    history_list = []
    for r in rows:
        history_list.append({
            "id": r["id"],
            "type": r["action_type"],
            "label": r["label"],
            "icon": r["icon_type"],
            "createdAt": r["createdAt"],
            "masked": bool(r["masked"]) if r["masked"] is not None else False
        })
        
    return jsonify({
        "success": True,
        "history": history_list
    })


# ── Admin Panel Endpoints ──────────────────────────────────────

@app.route("/api/admin/users", methods=["GET"])
@admin_required
def admin_get_users():
    conn = get_db_connection()
    rows = conn.execute("SELECT id, name, email, role, status, last_login, createdAt FROM users").fetchall()
    conn.close()
    
    users = [{
        "id": r["id"],
        "name": r["name"],
        "email": r["email"],
        "role": r["role"],
        "status": r["status"],
        "last_login": r["last_login"],
        "createdAt": r["createdAt"]
    } for r in rows]
    
    return jsonify({
        "success": True,
        "users": users
    })

@app.route("/api/admin/users/<int:uid>/role", methods=["POST"])
@admin_required
def admin_update_role(uid):
    data = request.get_json(force=True)
    role = data.get("role", "user").strip()
    
    if role not in ["admin", "user"]:
        return jsonify({"success": False, "error": "Invalid role"}), 400
        
    now = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())
    
    conn = get_db_connection()
    conn.execute("UPDATE users SET role = ?, updatedAt = ? WHERE id = ?", (role, now, uid))
    
    # Log audit action
    admin_id = request.current_user["id"]
    user_email = conn.execute("SELECT email FROM users WHERE id = ?", (uid,)).fetchone()["email"]
    conn.execute("""
        INSERT INTO activity_log (user_id, action_type, label, icon_type, createdAt, updatedAt)
        VALUES (?, ?, ?, ?, ?, ?)
    """, (admin_id, "admin", f"Updated user {user_email} role to {role}", "settings", now, now))
    
    conn.commit()
    conn.close()
    
    return jsonify({"success": True})

@app.route("/api/admin/users/<int:uid>/status", methods=["POST"])
@admin_required
def admin_update_status(uid):
    data = request.get_json(force=True)
    status = data.get("status", "Active").strip()
    
    if status not in ["Active", "Inactive"]:
        return jsonify({"success": False, "error": "Invalid status"}), 400
        
    now = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())
    
    conn = get_db_connection()
    conn.execute("UPDATE users SET status = ?, updatedAt = ? WHERE id = ?", (status, now, uid))
    
    # Log audit action
    admin_id = request.current_user["id"]
    user_email = conn.execute("SELECT email FROM users WHERE id = ?", (uid,)).fetchone()["email"]
    conn.execute("""
        INSERT INTO activity_log (user_id, action_type, label, icon_type, createdAt, updatedAt)
        VALUES (?, ?, ?, ?, ?, ?)
    """, (admin_id, "admin", f"Toggled user {user_email} status to {status}", "settings", now, now))
    
    conn.commit()
    conn.close()
    
    return jsonify({"success": True})

@app.route("/api/admin/users/<int:uid>", methods=["DELETE"])
@admin_required
def admin_delete_user(uid):
    if uid == request.current_user["id"]:
        return jsonify({"success": False, "error": "Cannot delete your own admin account"}), 400
        
    now = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())
    
    conn = get_db_connection()
    user_email = conn.execute("SELECT email FROM users WHERE id = ?", (uid,)).fetchone()["email"]
    
    conn.execute("DELETE FROM users WHERE id = ?", (uid,))
    
    # Log audit action
    admin_id = request.current_user["id"]
    conn.execute("""
        INSERT INTO activity_log (user_id, action_type, label, icon_type, createdAt, updatedAt)
        VALUES (?, ?, ?, ?, ?, ?)
    """, (admin_id, "admin", f"Deleted user {user_email}", "settings", now, now))
    
    conn.commit()
    conn.close()
    
    return jsonify({"success": True})

@app.route("/api/admin/users/<int:uid>/activity", methods=["GET"])
@admin_required
def admin_user_activity(uid):
    conn = get_db_connection()
    rows = conn.execute("""
        SELECT id, action_type, label, icon_type, createdAt
        FROM activity_log
        WHERE user_id = ?
        ORDER BY createdAt DESC
    """, (uid,)).fetchall()
    
    profile = conn.execute("SELECT id, name, email, role, status, last_login, createdAt FROM users WHERE id = ?", (uid,)).fetchone()
    conn.close()
    
    if not profile:
        return jsonify({"success": False, "error": "User not found"}), 404
        
    activity = [{
        "id": r["id"],
        "type": r["action_type"],
        "label": r["label"],
        "icon": r["icon_type"],
        "createdAt": r["createdAt"]
    } for r in rows]
    
    return jsonify({
        "success": True,
        "user": {
            "id": profile["id"],
            "name": profile["name"],
            "email": profile["email"],
            "role": profile["role"],
            "status": profile["status"],
            "last_login": profile["last_login"],
            "createdAt": profile["createdAt"]
        },
        "activity": activity
    })


# ── Centralized Control Panel Endpoints ────────────────────────

@app.route("/api/admin/metrics", methods=["GET"])
@admin_required
def admin_get_metrics():
    conn = get_db_connection()
    
    # Document volume
    total_docs = conn.execute("SELECT COUNT(*) FROM documents").fetchone()[0]
    
    # AI Query volume (chat actions + analysis actions)
    ai_queries = conn.execute("""
        SELECT COUNT(*) FROM activity_log 
        WHERE action_type IN ('analysis', 'feedback')
    """).fetchone()[0]
    
    # Top active users
    active_users_rows = conn.execute("""
        SELECT u.name, COUNT(*) as count 
        FROM activity_log a
        JOIN users u ON a.user_id = u.id
        GROUP BY a.user_id
        ORDER BY count DESC
        LIMIT 5
    """).fetchall()
    
    top_users = [{"name": r["name"], "count": r["count"]} for r in active_users_rows]
    
    conn.close()
    
    return jsonify({
        "success": True,
        "total_documents": total_docs,
        "ai_query_volume": ai_queries,
        "top_active_users": top_users
    })

@app.route("/api/admin/audit-log", methods=["GET"])
@admin_required
def admin_audit_log():
    uid = request.args.get("userId")
    action_type = request.args.get("actionType")
    
    conn = get_db_connection()
    query = """
        SELECT a.id, a.action_type, a.label, a.icon_type, a.createdAt, u.name as user_name, u.email as user_email
        FROM activity_log a
        JOIN users u ON a.user_id = u.id
    """
    params = []
    conditions = []
    
    if uid:
        conditions.append("a.user_id = ?")
        params.append(uid)
    if action_type:
        conditions.append("a.action_type = ?")
        params.append(action_type)
        
    if conditions:
        query += " WHERE " + " AND ".join(conditions)
        
    query += " ORDER BY a.createdAt DESC LIMIT 100"
    
    rows = conn.execute(query, params).fetchall()
    
    # Online/active sessions (users active in the last 15 minutes)
    fifteen_mins_ago = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime(time.time() - 900))
    active_sessions_rows = conn.execute("""
        SELECT DISTINCT u.id, u.name, u.email, MAX(a.createdAt) as last_action
        FROM activity_log a
        JOIN users u ON a.user_id = u.id
        WHERE a.createdAt >= ?
        GROUP BY u.id
    """, (fifteen_mins_ago,)).fetchall()
    
    active_sessions = [{
        "id": r["id"],
        "name": r["name"],
        "email": r["email"],
        "last_action": r["last_action"]
    } for r in active_sessions_rows]
    
    conn.close()
    
    audit_list = [{
        "id": r["id"],
        "type": r["action_type"],
        "label": r["label"],
        "icon": r["icon_type"],
        "createdAt": r["createdAt"],
        "userName": r["user_name"],
        "userEmail": r["user_email"]
    } for r in rows]
    
    return jsonify({
        "success": True,
        "audit_log": audit_list,
        "active_sessions": active_sessions
    })


# ── SPA Catch-All Route ────────────────────────────────────────

@app.route("/", defaults={"path": ""})
@app.route("/<path:path>")
def catch_all(path):
    if path.startswith("api/"):
        return jsonify({"success": False, "error": "Not Found"}), 404
    # Try serving the static file first (like CSS, JS, etc.)
    if path and os.path.exists(os.path.join(FRONTEND_DIR, path)):
        return send_from_directory(FRONTEND_DIR, path)
    # Default to index.html for SPA routing
    return send_from_directory(FRONTEND_DIR, "index.html")


if __name__ == "__main__":
    app.run(host=config.FLASK_HOST, port=config.FLASK_PORT, debug=config.FLASK_DEBUG)
