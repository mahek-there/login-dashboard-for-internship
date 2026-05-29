import sqlite3
import os
import time

DB_PATH = os.path.join(os.path.dirname(__file__), "database.db")

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # 1. users table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'user',
        status TEXT NOT NULL DEFAULT 'Active',
        last_login TEXT,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL
    )
    """)
    
    # 2. feedback table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS feedback (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        input_reference TEXT NOT NULL, -- intent/document type
        rating TEXT NOT NULL, -- 'positive' or 'negative'
        comment TEXT,
        timestamp TEXT NOT NULL,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL
    )
    """)
    
    # 3. activity_log table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS activity_log (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        action_type TEXT NOT NULL, -- 'upload', 'analysis', 'feedback', 'view', 'login'
        label TEXT NOT NULL,
        icon_type TEXT NOT NULL, -- 'upload', 'cpu', 'thumbs-up', 'eye', 'log-in'
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL
    )
    """)
    
    # 4. documents table (to store documents and their masking/redaction status)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS documents (
        id TEXT PRIMARY KEY, -- docId e.g. DOC-2847
        user_id INTEGER NOT NULL,
        filename TEXT NOT NULL,
        file_type TEXT NOT NULL,
        masked BOOLEAN NOT NULL DEFAULT 0,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL
    )
    """)
    
    # Seed default users if empty
    cursor.execute("SELECT COUNT(*) FROM users")
    if cursor.fetchone()[0] == 0:
        import hashlib
        admin_pwd_hash = hashlib.sha256("admin123".encode('utf-8')).hexdigest()
        user_pwd_hash = hashlib.sha256("user123".encode('utf-8')).hexdigest()
        
        now = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())
        
        cursor.execute("""
        INSERT INTO users (name, email, password_hash, role, status, createdAt, updatedAt)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        """, ("Admin User", "admin@company.com", admin_pwd_hash, "admin", "Active", now, now))
        
        cursor.execute("""
        INSERT INTO users (name, email, password_hash, role, status, createdAt, updatedAt)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        """, ("Standard User", "user@company.com", user_pwd_hash, "user", "Active", now, now))
        
    conn.commit()
    conn.close()

if __name__ == "__main__":
    init_db()
    print("Database initialized successfully.")
