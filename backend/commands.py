"""
commands.py — semua operasi WRITE (INSERT/UPDATE/DELETE) SmartMahad.
"""
from database import get_db


def _exec(sql, params=()):
    conn = get_db()
    try:
        cur = conn.execute(sql, params)
        conn.commit()
        return cur.lastrowid
    finally:
        conn.close()


def tambah_santri(nama, nis="", kelas="Kelas 12", kamar="Kamar 5", klaster="Kuning",
                  guru_id="", nama_guru="", no_wa_ortu="", kode_santri=None):
    return _exec(
        "INSERT INTO santri (nama,nis,kelas,kamar,klaster,guru_id,nama_guru,no_wa_ortu,kode_santri) "
        "VALUES (?,?,?,?,?,?,?,?,?)",
        (nama, nis, kelas, kamar, klaster, guru_id, nama_guru, no_wa_ortu, kode_santri))


def update_santri(santri_id, **kw):
    fields = {"nama": kw.get("nama"), "nis": kw.get("nis"), "kelas": kw.get("kelas"),
              "kamar": kw.get("kamar"), "klaster": kw.get("klaster")}
    setp = ", ".join(f"{k}=?" for k in fields if fields[k] is not None)
    _exec(f"UPDATE santri SET {setp} WHERE id=?", tuple(v for v in fields.values() if v is not None) + (santri_id,))


def hapus_santri(santri_id):
    _exec("DELETE FROM santri WHERE id=?", (santri_id,))


def set_klaster(santri_id, klaster):
    _exec("UPDATE santri SET klaster=? WHERE id=?", (klaster, santri_id))


def kategori_quran(santri_id, kategori):
    _exec("UPDATE santri SET kategori_quran=? WHERE id=?", (kategori, santri_id))


def tambah_prestasi(santri_id, jenis, judul, keterangan=""):
    return _exec("INSERT INTO prestasi (santri_id,jenis,judul,keterangan) VALUES (?,?,?,?)",
                 (santri_id, jenis, judul, keterangan))


def hapus_prestasi(pid):
    _exec("DELETE FROM prestasi WHERE id=?", (pid,))


def tambah_capaian(santri_id, **kw):
    # upsert sederhana
    conn = get_db()
    try:
        ada = conn.execute("SELECT id FROM capaian_quran WHERE santri_id=?", (santri_id,)).fetchone()
        if ada:
            conn.execute(
                "UPDATE capaian_quran SET tahsin=?,nilai_tahsin=?,mutqin_juz=?,total_juz=?,hafalan_terakhir=? WHERE santri_id=?",
                (kw.get("tahsin"), kw.get("nilai_tahsin"), kw.get("mutqin_juz"),
                 kw.get("total_juz"), kw.get("hafalan_terakhir"), santri_id))
        else:
            conn.execute(
                "INSERT INTO capaian_quran (santri_id,tahsin,nilai_tahsin,mutqin_juz,total_juz,hafalan_terakhir) "
                "VALUES (?,?,?,?,?,?)",
                (santri_id, kw.get("tahsin"), kw.get("nilai_tahsin"), kw.get("mutqin_juz"),
                 kw.get("total_juz"), kw.get("hafalan_terakhir")))
        conn.commit()
    finally:
        conn.close()


def catat_habituasi(santri_id, tanggal, **kw):
    conn = get_db()
    try:
        ada = conn.execute("SELECT id FROM habituasi WHERE santri_id=? AND tanggal=?",
                           (santri_id, tanggal)).fetchone()
        cols = ["shalat_subuh","shalat_maghrib","shalat_isya","shalat_tahajud","puasa_sunnah","tidur_malam"]
        vals = [kw.get(c, 0) for c in cols]
        if ada:
            conn.execute(f"UPDATE habituasi SET {','.join(c+'=?' for c in cols)} WHERE santri_id=? AND tanggal=?",
                         tuple(vals) + (santri_id, tanggal))
        else:
            conn.execute(
                f"INSERT INTO habituasi (santri_id,tanggal,{','.join(cols)}) VALUES (?,?,?,?,?,?,?,?)",
                (santri_id, tanggal) + tuple(vals))
        conn.commit()
    finally:
        conn.close()


def catat_audit(tabel, aksi, key_id, lama="", baru="", operator="Admin Insan Mandiri"):
    _exec("INSERT INTO audit_log (tabel,aksi,key_id,nilai_lama,nilai_baru,operator) VALUES (?,?,?,?,?,?)",
          (tabel, aksi, key_id, lama, baru, operator))