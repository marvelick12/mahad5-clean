"""
commands.py — semua operasi WRITE (INSERT / UPDATE / DELETE).

Tertulis terpisah dari queries.py. Setiap fungsi membuka koneksi sendiri,
menjalankan satu perubahan, lalu commit. Aturan berat (skor 0..4, bukti wajib,
posttest terkunci) tetap ditegakkan oleh database (schema.sql).
"""
from database import get_db


def tambah_parameter(modul_id, nama, cara_ukur="", skala_min=0, skala_max=4):
    conn = get_db()
    try:
        urutan = conn.execute(
            "SELECT COALESCE(MAX(urutan),0)+1 FROM parameter WHERE modul_id=?",
            (modul_id,),
        ).fetchone()[0]
        conn.execute(
            "INSERT INTO parameter (modul_id, urutan, nama, cara_ukur, skala_min, skala_max) "
            "VALUES (?,?,?,?,?,?)",
            (modul_id, urutan, nama, cara_ukur, skala_min, skala_max),
        )
        conn.commit()
        return urutan
    finally:
        conn.close()


def hapus_parameter(parameter_id):
    conn = get_db()
    try:
        conn.execute("DELETE FROM parameter WHERE id=?", (parameter_id,))
        conn.commit()
    finally:
        conn.close()


def tambah_santri(kode_santri, nama, kelas="", level_program="", level_imam=""):
    conn = get_db()
    try:
        conn.execute(
            "INSERT OR REPLACE INTO santri (kode_santri, nama, kelas, level_program, level_imam) "
            "VALUES (?,?,?,?,?)",
            (kode_santri, nama, kelas, level_program, level_imam),
        )
        conn.commit()
    finally:
        conn.close()


def buat_sesi(modul_id, kode_santri, jenis, tanggal):
    """Buat sesi ukur. Posttest otomatis terkunci bila hafalan belum penuh (trigger DB)."""
    conn = get_db()
    try:
        conn.execute(
            "INSERT OR IGNORE INTO sesi_ukur (modul_id, kode_santri, jenis, tanggal) "
            "VALUES (?,?,?,?)",
            (modul_id, kode_santri, jenis, tanggal),
        )
        conn.commit()
    finally:
        conn.close()


def simpan_skor(sesi_id, parameter_id, nilai, bukti):
    """Simpan satu skor. Nilai & bukti divalidasi oleh CHECK di database."""
    conn = get_db()
    try:
        conn.execute(
            "INSERT OR REPLACE INTO skor (sesi_id, parameter_id, nilai, bukti) "
            "VALUES (?,?,?,?)",
            (sesi_id, parameter_id, nilai, bukti),
        )
        conn.commit()
    finally:
        conn.close()


def set_hafalan(kode_santri, ayat_id, hafal, paham_makna, ditadaburi, dipraktikkan, tanggal=""):
    conn = get_db()
    try:
        conn.execute(
            "INSERT OR REPLACE INTO hafalan "
            "(kode_santri, ayat_id, hafal, paham_makna, ditadaburi, dipraktikkan, tanggal) "
            "VALUES (?,?,?,?,?,?,?)",
            (kode_santri, ayat_id, hafal, paham_makna, ditadaburi, dipraktikkan, tanggal),
        )
        conn.commit()
    finally:
        conn.close()


def ubah_status_modul(modul_id, status):
    conn = get_db()
    try:
        conn.execute("UPDATE modul SET status=? WHERE id=?", (status, modul_id))
        conn.commit()
    finally:
        conn.close()