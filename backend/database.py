"""
database.py — koneksi & inisialisasi DB (satu tanggung jawab).
"""
import os
import sqlite3

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.environ.get("SMARTMAHAD_DB", os.path.join(BASE_DIR, "smartmahad.db"))
SCHEMA_PATH = os.path.join(BASE_DIR, "schema.sql")


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def init_db():
    conn = get_db()
    try:
        ada = conn.execute(
            "SELECT name FROM sqlite_master WHERE type='table' AND name='santri'"
        ).fetchone()
        if ada:
            return
        with open(SCHEMA_PATH, "r", encoding="utf-8") as f:
            conn.executescript(f.read())
        conn.commit()
    finally:
        conn.close()


if __name__ == "__main__":
    init_db()
    print(f"Database siap: {DB_PATH}")