"""
database.py — koneksi & inisialisasi database (satu tanggung jawab).

Hanya mengurus: buka koneksi, aktifkan foreign key, jalankan schema.sql.
Modul lain (queries, commands) memakai get_db() dari sini.
"""
import os
import sqlite3

# Lokasi file database (diabaikan bila DB_PATH di-set dari luar).
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.environ.get("MAHAD5_DB", os.path.join(BASE_DIR, "mahad5.db"))
SCHEMA_PATH = os.path.join(BASE_DIR, "schema.sql")


def get_db():
    """Buka koneksi baru dengan foreign key aktif dan baris bisa diakses by nama kolom."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def init_db():
    """Buat skema bila database belum ada (idempoten — aman dijalankan berulang)."""
    conn = get_db()
    try:
        # sudah ada tabel modul -> lewati (hindari 'table already exists')
        ada = conn.execute(
            "SELECT name FROM sqlite_master WHERE type='table' AND name='modul'"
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