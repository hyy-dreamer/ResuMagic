import sqlite3
import os

DB_PATH = "app.db"

def get_db():
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
    finally:
        conn.close()

def init_db():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    # table: system_config
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS system_config (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        provider TEXT DEFAULT 'OpenAI',
        base_url TEXT DEFAULT '',
        api_key TEXT DEFAULT '',
        model_name TEXT DEFAULT 'gpt-4o-mini',
        user_custom_prompt TEXT DEFAULT ''
    )
    """)
    # table: user_data
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS user_data (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        master_markdown TEXT DEFAULT '',
        tailored_workspace TEXT DEFAULT '',
        last_updated DATETIME DEFAULT CURRENT_TIMESTAMP
    )
    """)
    
    try:
        cursor.execute("ALTER TABLE system_config ADD COLUMN user_skills TEXT DEFAULT ''")
    except sqlite3.OperationalError:
        pass # Column might already exist
        
    try:
        cursor.execute("ALTER TABLE system_config ADD COLUMN saved_prompts TEXT DEFAULT '[]'")
    except sqlite3.OperationalError:
        pass
    
    # insert default config if not exists
    cursor.execute("SELECT id FROM system_config LIMIT 1")
    if not cursor.fetchone():
        cursor.execute("INSERT INTO system_config (provider) VALUES ('OpenAI')")
        
    conn.commit()
    conn.close()

if __name__ == "__main__":
    init_db()
