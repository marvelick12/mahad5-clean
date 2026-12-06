"""
queries.py — semua operasi READ (SELECT).

Dipisah dari commands.py supaya jelas mana yang membaca dan mana yang
mengubah data. Semua query memakai prepared statement (?).
"""
from database import get_db


def list_modul():
    conn = get_db()
    try:
        rows = conn.execute(
            "SELECT id, studi_kasus, tujuan, ayat_pangkal, status, versi "
            "FROM modul WHERE status='aktif' ORDER BY id"
        ).fetchall()
        return [dict(r) for r in rows]
    finally:
        conn.close()


def get_parameter(modul_id):
    conn = get_db()
    try:
        rows = conn.execute(
            "SELECT id, modul_id, urutan, nama, cara_ukur, skala_min, skala_max "
            "FROM parameter WHERE modul_id=? ORDER BY urutan",
            (modul_id,),
        ).fetchall()
        return [dict(r) for r in rows]
    finally:
        conn.close()


def list_santri():
    conn = get_db()
    try:
        rows = conn.execute(
            "SELECT kode_santri, nama, kelas, level_program, level_imam FROM santri ORDER BY kode_santri"
        ).fetchall()
        return [dict(r) for r in rows]
    finally:
        conn.close()


def get_skor(modul_id, kode_santri, jenis):
    conn = get_db()
    try:
        rows = conn.execute(
            "SELECT p.nama, s.nilai, s.bukti "
            "FROM skor s "
            "JOIN sesi_ukur su ON s.sesi_id = su.id "
            "JOIN parameter p ON s.parameter_id = p.id "
            "WHERE su.modul_id=? AND su.kode_santri=? AND su.jenis=?",
            (modul_id, kode_santri, jenis),
        ).fetchall()
        return [dict(r) for r in rows]
    finally:
        conn.close()


def get_n_gain(modul_id):
    conn = get_db()
    try:
        rows = conn.execute(
            "SELECT parameter, skor_pre, skor_post, g FROM n_gain WHERE modul_id=?",
            (modul_id,),
        ).fetchall()
        return [dict(r) for r in rows]
    finally:
        conn.close()


def get_ayat(modul_id):
    conn = get_db()
    try:
        rows = conn.execute(
            "SELECT id, surah, ayat_ke, tema FROM ayat WHERE modul_id=? ORDER BY id",
            (modul_id,),
        ).fetchall()
        return [dict(r) for r in rows]
    finally:
        conn.close()


def get_hafalan(modul_id, kode_santri):
    conn = get_db()
    try:
        rows = conn.execute(
            "SELECT a.surah, a.ayat_ke, h.hafal, h.paham_makna, h.ditadaburi, h.dipraktikkan "
            "FROM hafalan h JOIN ayat a ON h.ayat_id = a.id "
            "WHERE a.modul_id=? AND h.kode_santri=?",
            (modul_id, kode_santri),
        ).fetchall()
        return [dict(r) for r in rows]
    finally:
        conn.close()


def ringkasan():
    """Beberapa hitungan ringkas untuk dashboard."""
    conn = get_db()
    try:
        return {
            "modul": conn.execute("SELECT COUNT(*) FROM modul WHERE status='aktif'").fetchone()[0],
            "santri": conn.execute("SELECT COUNT(*) FROM santri").fetchone()[0],
            "parameter": conn.execute("SELECT COUNT(*) FROM parameter").fetchone()[0],
            "skor": conn.execute("SELECT COUNT(*) FROM skor").fetchone()[0],
        }
    finally:
        conn.close()